import fs from 'node:fs/promises';
import path from 'node:path';
import {
  SECTION_TITLES,
  findExcludedSections,
  findExtraSections,
  getDocumentPath,
  readFullDocument,
} from '../src/documents.ts';
import {BUILT_IN_SECTIONS, EXTRA_SECTIONS, getInstruction, readDocument} from '../src/index.ts';

const readProjectFile = (fileName: string) =>
  fs.readFile(path.join(import.meta.dirname, '..', fileName), 'utf8');

const LEADING_SPACES_REGEX = /^ +/gm;

describe('getInstruction', () => {
  it('matches the instruction in AGENTS.md', async () => {
    await expect(readProjectFile('AGENTS.md')).resolves.toContain(
      getInstruction('./.agents/guidelines.md').trimEnd(),
    );
  });

  it('matches the examples in README.md', async () => {
    // Some examples are indented inside list items
    const readme = (await readProjectFile('README.md')).replaceAll(LEADING_SPACES_REGEX, '');

    expect(readme).toContain(getInstruction('./.agents/guidelines.md'));
    expect(readme).toContain(
      getInstruction(
        'https://raw.githubusercontent.com/andreww2012/ai-guidelines/@andreww2012/ai-guidelines@VERSION/.agents/guidelines.md',
      ),
    );
  });
});

const HEADING_REGEX = /^#+ .+$/gm;

const SEVERAL_BLANK_LINES_REGEX = /\n{3}/;

const SOURCE_MARK_REGEX = /<!-- ai-guidelines section(?: start| end)?:/;

const builtInSectionHeadings = BUILT_IN_SECTIONS.map((section) => `### ${SECTION_TITLES[section]}`);

describe('readDocument', () => {
  it('puts the extra sections into the places marked for them, at the levels from the marks', async () => {
    const headings = Array.from(
      (await readDocument('guidelines', {extraSections: EXTRA_SECTIONS})).matchAll(HEADING_REGEX),
      ([heading]) => heading,
    );
    const frontendHeadingIndex = headings.indexOf('### Frontend');

    expect(headings.slice(frontendHeadingIndex - 1, frontendHeadingIndex + 3)).toStrictEqual([
      '### Documentation',
      '### Frontend',
      '### Vue',
      '## Workflow',
    ]);
    expect(headings.slice(-2)).toStrictEqual(['## Other', '### Changesets']);
  });

  it('keeps the built-in sections by default', async () => {
    const headings = (await readDocument('guidelines')).match(HEADING_REGEX);

    expect(headings).toStrictEqual(expect.arrayContaining(builtInSectionHeadings));
  });

  it('replaces the excluded built-in sections with marks', async () => {
    const content = await readDocument('guidelines', {excludedSections: ['hosting-platform']});
    const headings = content.match(HEADING_REGEX);

    expect(headings).toStrictEqual(
      expect.arrayContaining(['### TypeScript', '### Updating dependencies']),
    );
    expect(headings).not.toContain('### Writing on the hosting platform');
    expect(headings).not.toContain('#### AI disclosure');
    expect(content).toContain(
      '\n\n<!-- ai-guidelines section excluded: hosting-platform -->\n\n### Updating dependencies\n',
    );
  });

  it('removes the marks from the source without leaving extra blank lines', async () => {
    const guidelines = await Promise.all([
      readDocument('guidelines'),
      readDocument('guidelines', {extraSections: EXTRA_SECTIONS}),
      readDocument('guidelines', {excludedSections: BUILT_IN_SECTIONS}),
    ]);

    guidelines.forEach((content) => {
      expect(content).not.toMatch(SOURCE_MARK_REGEX);
      expect(content).not.toMatch(SEVERAL_BLANK_LINES_REGEX);
    });
  });
});

describe('readFullDocument', () => {
  it('has all optional sections, no marks and no source link', async () => {
    const content = await readFullDocument('guidelines');

    expect(content.match(HEADING_REGEX)).toStrictEqual(
      expect.arrayContaining(builtInSectionHeadings),
    );
    expect(findExtraSections(content)).toStrictEqual(EXTRA_SECTIONS);
    expect(content).not.toContain('<!-- ai-guidelines');
    expect(content).not.toContain('Source: <');
    expect(content).not.toMatch(SEVERAL_BLANK_LINES_REGEX);
  });

  it('matches the generated guidelines in the repository', async () => {
    await expect(
      readProjectFile(getDocumentPath('guidelines')),
      'The generated guidelines are outdated, run the `guidelines:gen` script',
    ).resolves.toBe(await readFullDocument('guidelines'));
  });
});

describe('findExtraSections', () => {
  it('finds the extra sections added to the guidelines', async () => {
    await expect(readDocument('guidelines').then(findExtraSections)).resolves.toStrictEqual([]);
    await expect(
      readDocument('guidelines', {extraSections: EXTRA_SECTIONS}).then(findExtraSections),
    ).resolves.toStrictEqual(EXTRA_SECTIONS);
  });
});

describe('findExcludedSections', () => {
  it('finds the built-in sections left out of the guidelines', async () => {
    await expect(readDocument('guidelines').then(findExcludedSections)).resolves.toStrictEqual([]);
    await expect(
      readDocument('guidelines', {excludedSections: BUILT_IN_SECTIONS}).then(findExcludedSections),
    ).resolves.toStrictEqual(BUILT_IN_SECTIONS);
  });

  it('does not treat a section without a heading as left out', () => {
    expect(findExcludedSections('# Guidelines\n\nOld guidelines\n')).toStrictEqual([]);
  });
});
