import fs from 'node:fs/promises';
import path from 'node:path';
import packageJson from '../package.json' with {type: 'json'};
import {allKeyed, allUnionMembers, arrayIncludes} from './utils.ts';

/** Names of the documents shipped with the package */
export const DOCUMENTS = ['guidelines'] as const;

export type DocumentName = (typeof DOCUMENTS)[number];

/** Name of an optional section that is a part of the guidelines and can be left out of a copy */
export type BuiltInSectionName = 'hosting-platform' | 'typescript' | 'updating-dependencies';

/** Name of an optional section that is kept in its own file and can be added to the guidelines */
export type ExtraSectionName = 'changesets' | 'frontend' | 'vue';

/** Names of all built-in sections */
export const BUILT_IN_SECTIONS = allUnionMembers<BuiltInSectionName, {readonly: true}>()([
  'typescript',
  'hosting-platform',
  'updating-dependencies',
]);

/** Names of all extra sections */
export const EXTRA_SECTIONS = allUnionMembers<ExtraSectionName, {readonly: true}>()([
  'frontend',
  'vue',
  'changesets',
]);

/** Titles of the optional sections, which must match their headings */
export const SECTION_TITLES: Readonly<Record<BuiltInSectionName | ExtraSectionName, string>> = {
  changesets: 'Changesets',
  frontend: 'Frontend',
  'hosting-platform': 'Writing on the hosting platform',
  typescript: 'TypeScript',
  'updating-dependencies': 'Updating dependencies',
  vue: 'Vue',
};

/**
 * Path in this repository to the document with all its optional sections,
 * and the default path to the copy of the document in a project
 */
export const getDocumentPath = (document: DocumentName) => `.agents/${document}.md`;

// The document in this repository is generated from the template and the extra sections
const getTemplatePath = (document: DocumentName) => `.agents/${document}.template.md`;

// `<owner>/<repo>`
const repository = new URL(packageJson.repository.url).pathname.slice(1).replace(/\.git$/, '');

// Changesets creates it on publish
const tag = `${packageJson.name}@${packageJson.version}`;

const getFileUrl = (filePath: string, {raw = false} = {}) =>
  raw
    ? `https://raw.githubusercontent.com/${repository}/${tag}/${filePath}`
    : `https://github.com/${repository}/blob/${tag}/${filePath}`;

/**
 * Link to the document with all its optional sections on GitHub, at the git tag of this version
 * of the package
 */
export const getDocumentUrl = (document: DocumentName, options?: {raw?: boolean}) =>
  getFileUrl(getDocumentPath(document), options);

/** Text for `AGENTS.md` that links the guidelines, by default the raw file on GitHub */
export const getInstruction = (
  guidelinesLink = getDocumentUrl('guidelines', {raw: true}),
) => `Before your first response, you MUST read [the project guidelines](${guidelinesLink}) in full.
Follow them in everything you do, even when you are only answering a question.
`;

const readPackageFile = (filePath: string) =>
  fs.readFile(path.join(import.meta.dirname, '..', filePath), 'utf8');

const HEADING_REGEX = /^# .+/;

// Both regexes match the blank line before the mark, so that removing the mark leaves no extra
// blank line
const BUILT_IN_SECTION_REGEX =
  /\n{2}<!-- ai-guidelines section start: ([\w-]+) -->\n{2}(.+?)\n{2}<!-- ai-guidelines section end: \1 -->$/gms;

const EXTRA_SECTION_MARK_REGEX = /\n{2}<!-- ai-guidelines section: ([\w-]+) level: (\d) -->$/gm;

const HEADING_LEVEL_REGEX = /^#+(?= )/gm;

const getExcludedSectionMark = (section: string) =>
  `<!-- ai-guidelines section excluded: ${section} -->`;

const getExtraSectionPath = (section: ExtraSectionName) => `.agents/guidelines/${section}.md`;

interface SectionOptions {
  extraSections?: readonly ExtraSectionName[];

  /** Built-in sections to leave out */
  excludedSections?: readonly BuiltInSectionName[];
}

const readDocumentWithoutSourceLink = async (
  document: DocumentName,
  {extraSections = [], excludedSections = []}: SectionOptions = {},
) => {
  const {documentContent, extraSectionEntries} = await allKeyed({
    documentContent: readPackageFile(getTemplatePath(document)),
    extraSectionEntries: Promise.all(
      extraSections.map(
        async (section) => [section, await readPackageFile(getExtraSectionPath(section))] as const,
      ),
    ),
  });
  const contentByExtraSection = new Map<string, string>(extraSectionEntries);

  return documentContent
    .replaceAll(
      BUILT_IN_SECTION_REGEX,
      (_section, section: string, sectionContent: string) =>
        `\n\n${arrayIncludes(excludedSections, section) ? getExcludedSectionMark(section) : sectionContent}`,
    )
    .replaceAll(EXTRA_SECTION_MARK_REGEX, (_mark, section: string, level: string) => {
      const extraSectionContent = contentByExtraSection.get(section);
      if (extraSectionContent == null) {
        return '';
      }

      const parentHeadingLevel = '#'.repeat(Number(level) - 1);
      return `\n\n${extraSectionContent
        .trim()
        .replaceAll(
          HEADING_LEVEL_REGEX,
          (headingLevel) => `${parentHeadingLevel}${headingLevel}`,
        )}`;
    });
};

/**
 * Reads the document shipped with the package and adds the source link below its heading.
 * Replaces the excluded built-in sections with marks and removes the marks around the others.
 * Puts the passed extra sections into the places marked for them, with the headings lowered
 * to the level from the mark, and removes the marks of the others
 */
export const readDocument = async (document: DocumentName, options?: SectionOptions) =>
  (await readDocumentWithoutSourceLink(document, options)).replace(
    HEADING_REGEX,
    (heading) => `${heading}\n\nSource: <${getDocumentUrl(document)}>`,
  );

/** Content of the document with all its optional sections and no marks */
export const readFullDocument = (document: DocumentName) =>
  readDocumentWithoutSourceLink(document, {extraSections: EXTRA_SECTIONS});

const HEADING_TEXT_REGEX = /^#+ (.+)$/gm;

/** Names of the extra sections that the content of a document has */
export const findExtraSections = (documentContent: string) => {
  const headings = new Set(
    Array.from(documentContent.matchAll(HEADING_TEXT_REGEX), ([, heading]) => heading),
  );
  return EXTRA_SECTIONS.filter((section) => headings.has(SECTION_TITLES[section]));
};

/** Names of the built-in sections that were left out of the content of a document */
export const findExcludedSections = (documentContent: string) =>
  // A missing heading doesn't show whether the section was left out or the content is older
  // than the section, so only the marks count
  BUILT_IN_SECTIONS.filter((section) => documentContent.includes(getExcludedSectionMark(section)));
