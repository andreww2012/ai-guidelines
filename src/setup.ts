// cspell:ignore hotwired qwik
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  type BuiltInSectionName,
  EXTRA_SECTIONS,
  type ExtraSectionName,
  getDocumentPath,
  getInstruction,
  readDocument,
} from './documents.ts';
import {readFileSafe, readJsonFileSafe, toRelativeLink} from './utils.ts';

export const AGENTS_FILE = 'AGENTS.md';

const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
] as const;

/** Packages that show that a project needs the extra section */
const EXTRA_SECTION_PACKAGES: Readonly<Record<ExtraSectionName, readonly string[]>> = {
  changesets: ['@changesets/cli'],
  // Component libraries made for a single framework are left out to keep the list short,
  // as a project that uses one usually lists the framework too
  frontend: [
    '@11ty/eleventy',
    '@angular/core',
    '@builder.io/qwik',
    '@docusaurus/core',
    '@hotwired/stimulus',
    '@hotwired/turbo',
    '@ionic/core',
    '@pandacss/dev', // cspell:disable-line
    '@qwik.dev/core',
    '@remix-run/react',
    '@solidjs/start', // cspell:disable-line
    '@stencil/core',
    '@sveltejs/kit',
    '@tanstack/react-start',
    '@tauri-apps/api',
    '@vanilla-extract/css',
    'alpinejs', // cspell:disable-line
    'astro',
    'bootstrap',
    'bulma',
    'electron',
    'ember-source',
    'gatsby',
    'htmx.org', // cspell:disable-line
    'jquery',
    'less',
    'lightningcss', // cspell:disable-line
    'lit',
    'next',
    'nuxt',
    'postcss',
    'preact',
    'react',
    'react-dom',
    'sass',
    'sass-embedded',
    'solid-js',
    'storybook',
    'stylelint',
    'stylus',
    'svelte',
    'tailwindcss',
    'unocss',
    'vitepress',
    'vue',
    'vuepress',
  ],
  vue: ['nuxt', 'vue'],
};

/** Names of the extra sections for the packages that `package.json` in `cwd` depends on */
export const detectExtraSections = async (cwd = process.cwd()) => {
  const packageJson = await readJsonFileSafe<
    Partial<Record<(typeof DEPENDENCY_FIELDS)[number], Record<string, unknown>>>
  >(path.join(cwd, 'package.json'));
  return EXTRA_SECTIONS.filter((section) =>
    EXTRA_SECTION_PACKAGES[section].some((packageName) =>
      DEPENDENCY_FIELDS.some((field) => packageJson?.[field]?.[packageName] != null),
    ),
  );
};

/**
 * Adds the instruction that links the guidelines to the beginning of `AGENTS.md`, or creates it.
 * With the local link, also copies the guidelines into the project and fails if the copy exists
 */
export const setupGuidelines = async ({
  link = 'local',
  path: guidelinesPath = getDocumentPath('guidelines'),
  extraSections: extraSectionsFromOptions,
  excludedSections,
  cwd = process.cwd(),
}: {
  /** `local` copies the guidelines into the project, `remote` links the file on GitHub */
  link?: 'local' | 'remote';

  /**
   * Where to copy the guidelines, relative to `cwd`.
   * Only used with the local link
   */
  path?: string;

  /**
   * Extra sections to add to the copy, by default the ones for the project's dependencies.
   * Only used with the local link
   */
  extraSections?: readonly ExtraSectionName[];

  /**
   * Built-in sections to leave out of the copy.
   * Only used with the local link
   */
  excludedSections?: readonly BuiltInSectionName[];
  cwd?: string;
} = {}) => {
  const absoluteGuidelinesPath = path.resolve(cwd, guidelinesPath);
  if (link === 'local') {
    const extraSections = extraSectionsFromOptions || (await detectExtraSections(cwd));
    const [guidelinesContent] = await Promise.all([
      readDocument('guidelines', {extraSections, excludedSections}),
      fs.mkdir(path.dirname(absoluteGuidelinesPath), {recursive: true}),
    ]);
    await fs.writeFile(absoluteGuidelinesPath, guidelinesContent, {flag: 'wx'});
  }

  const agentsFilePath = path.join(cwd, AGENTS_FILE);
  const agentsFileContent = await readFileSafe(agentsFilePath);
  const instruction = getInstruction(
    link === 'local' ? toRelativeLink(cwd, absoluteGuidelinesPath) : undefined,
  );
  await fs.writeFile(
    agentsFilePath,
    agentsFileContent == null ? instruction : `${instruction}\n${agentsFileContent}`,
  );
};
