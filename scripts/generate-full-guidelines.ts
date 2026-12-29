import fs from 'node:fs/promises';
import path from 'node:path';
import {cli} from 'cleye';
import {consola} from 'consola';
import {DOCUMENTS, getDocumentPath, readFullDocument} from '../src/documents.ts';
import {allKeyed, hasUncommittedChanges, readFileSafe} from '../src/utils.ts';

const {flags} = cli({
  name: 'generate-full-guidelines',
  flags: {
    failOnHandEdits: {
      type: Boolean,
      description:
        'Fail instead of overwriting a document with uncommitted changes that the generator would not make',
    },
  },
  strictFlags: true,
});

await Promise.all(
  DOCUMENTS.map(async (document) => {
    const documentPath = getDocumentPath(document);
    const absoluteDocumentPath = path.join(import.meta.dirname, '..', documentPath);
    const {newContent, currentContent} = await allKeyed({
      newContent: readFullDocument(document),
      currentContent: readFileSafe(absoluteDocumentPath),
    });
    if (currentContent === newContent) {
      return;
    }

    // A document that is only outdated has no uncommitted changes. If it has them, they were made
    // by hand, or by the generator before the sources changed again
    if (flags.failOnHandEdits && (await hasUncommittedChanges(absoluteDocumentPath))) {
      consola.error(
        `${documentPath} is generated, but it has changes that the generator would not make. Move them to its template or the extra sections, then run the \`guidelines:gen\` script`,
      );
      process.exitCode = 1;
      return;
    }

    await fs.writeFile(absoluteDocumentPath, newContent);
  }),
);
