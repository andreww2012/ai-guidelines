import fs from 'node:fs/promises';
import path from 'node:path';
import packageJson from '../package.json' with {type: 'json'};
import {setup} from '../src/cli/setup.ts';
import {BUILT_IN_SECTIONS, getInstruction, readDocument} from '../src/documents.ts';
import {setupGuidelines} from '../src/setup.ts';
import {pathExistsSync, readFileSafe, writeJsonFile} from '../src/utils.ts';
import {enterTemporaryDirectory, leaveTemporaryDirectory, runWithAnswers} from './helpers.ts';

// eslint-disable-next-line vitest/prefer-import-in-mock -- The mock doesn't follow the module types
vi.mock('@clack/prompts', async () => (await import('./helpers.ts')).promptsMock);

const EXISTING_AGENTS_FILE_CONTENT = '# Project\n';

const ONLY_BUILT_IN_SECTIONS = ['optional sections', BUILT_IN_SECTIONS] as const;

const writeVuePackageJson = (directory = '.') =>
  writeJsonFile(path.join(directory, 'package.json'), {devDependencies: {vue: '3.5.0'}});

const tag = `${packageJson.name}@${packageJson.version}`;

describe('setup', () => {
  beforeEach(async () => {
    await enterTemporaryDirectory();
    await fs.mkdir('.git');
  });

  afterEach(leaveTemporaryDirectory);

  it('asks to confirm when run outside of the project root', async () => {
    await fs.rm('.git', {recursive: true});

    await runWithAnswers(setup, [
      ['not the project root', true],
      ['link the guidelines', 'remote'],
    ]);

    expect(pathExistsSync('AGENTS.md')).toBe(true);
  });

  it('aborts outside of the project root if the user does not confirm', async () => {
    await fs.rm('.git', {recursive: true});

    await expect(runWithAnswers(setup, [['not the project root', false]])).rejects.toThrow(
      'Aborted',
    );

    expect(pathExistsSync('AGENTS.md')).toBe(false);
  });

  it('copies the guidelines and links them from a new AGENTS.md', async () => {
    await runWithAnswers(setup, [
      ['link the guidelines', 'local'],
      ['Where to save', '.agents/guidelines.md'],
      ONLY_BUILT_IN_SECTIONS,
    ]);

    await expect(readFileSafe('AGENTS.md')).resolves.toBe(
      getInstruction('./.agents/guidelines.md'),
    );

    const guidelines = await readFileSafe('.agents/guidelines.md');

    expect(guidelines).toBe(await readDocument('guidelines'));
    expect(guidelines?.split('\n').slice(0, 4)).toStrictEqual([
      '# Guidelines',
      '',
      `Source: <https://github.com/andreww2012/ai-guidelines/blob/${tag}/.agents/guidelines.md>`,
      '',
    ]);
  });

  it('copies the guidelines to a custom path', async () => {
    await runWithAnswers(setup, [
      ['link the guidelines', 'local'],
      ['Where to save', 'docs/ai.md'],
      ONLY_BUILT_IN_SECTIONS,
    ]);

    await expect(readFileSafe('AGENTS.md')).resolves.toBe(getInstruction('./docs/ai.md'));
    await expect(readFileSafe('docs/ai.md')).resolves.toBe(await readDocument('guidelines'));
  });

  it('links the remote guidelines without asking about sections', async () => {
    await writeVuePackageJson();

    await runWithAnswers(setup, [['link the guidelines', 'remote']]);

    await expect(readFileSafe('AGENTS.md')).resolves.toBe(
      getInstruction(
        `https://raw.githubusercontent.com/andreww2012/ai-guidelines/${tag}/.agents/guidelines.md`,
      ),
    );
    expect(pathExistsSync('.agents')).toBe(false);
  });

  it('adds the instructions to the beginning of the existing AGENTS.md', async () => {
    await fs.writeFile('AGENTS.md', EXISTING_AGENTS_FILE_CONTENT);

    await runWithAnswers(setup, [
      ['link the guidelines', 'local'],
      ['AGENTS.md already exists', true],
      ['Where to save', '.agents/guidelines.md'],
      ONLY_BUILT_IN_SECTIONS,
    ]);

    await expect(readFileSafe('AGENTS.md')).resolves.toBe(
      `${getInstruction('./.agents/guidelines.md')}\n${EXISTING_AGENTS_FILE_CONTENT}`,
    );
    expect(pathExistsSync('.agents/guidelines.md')).toBe(true);
  });

  it('aborts if the user does not want to change the existing AGENTS.md', async () => {
    await fs.writeFile('AGENTS.md', EXISTING_AGENTS_FILE_CONTENT);

    await expect(
      runWithAnswers(setup, [
        ['link the guidelines', 'local'],
        ['AGENTS.md already exists', false],
      ]),
    ).rejects.toThrow('Aborted');

    await expect(readFileSafe('AGENTS.md')).resolves.toBe(EXISTING_AGENTS_FILE_CONTENT);
    expect(pathExistsSync('.agents')).toBe(false);
  });

  it('asks about AGENTS.md again if it was created during the setup', async () => {
    await runWithAnswers(setup, [
      ['link the guidelines', 'local'],
      [
        'Where to save',
        async () => {
          await fs.writeFile('AGENTS.md', EXISTING_AGENTS_FILE_CONTENT);
          return '.agents/guidelines.md';
        },
      ],
      ONLY_BUILT_IN_SECTIONS,
      ['AGENTS.md already exists', true],
    ]);

    await expect(readFileSafe('AGENTS.md')).resolves.toBe(
      `${getInstruction('./.agents/guidelines.md')}\n${EXISTING_AGENTS_FILE_CONTENT}`,
    );
  });

  it('aborts if AGENTS.md was created during the setup and the user does not want to change it', async () => {
    await expect(
      runWithAnswers(setup, [
        ['link the guidelines', 'local'],
        [
          'Where to save',
          async () => {
            await fs.writeFile('AGENTS.md', EXISTING_AGENTS_FILE_CONTENT);
            return '.agents/guidelines.md';
          },
        ],
        ONLY_BUILT_IN_SECTIONS,
        ['AGENTS.md already exists', false],
      ]),
    ).rejects.toThrow('Aborted');

    await expect(readFileSafe('AGENTS.md')).resolves.toBe(EXISTING_AGENTS_FILE_CONTENT);
    expect(pathExistsSync('.agents')).toBe(false);
  });

  it('adds the chosen extra sections to the copy', async () => {
    await runWithAnswers(setup, [
      ['link the guidelines', 'local'],
      ['Where to save', '.agents/guidelines.md'],
      ['optional sections', [...BUILT_IN_SECTIONS, 'vue']],
    ]);

    await expect(readFileSafe('.agents/guidelines.md')).resolves.toBe(
      await readDocument('guidelines', {extraSections: ['vue']}),
    );
  });

  it('leaves the built-in sections that were not chosen out of the copy', async () => {
    await runWithAnswers(setup, [
      ['link the guidelines', 'local'],
      ['Where to save', '.agents/guidelines.md'],
      ['optional sections', ['typescript']],
    ]);

    await expect(readFileSafe('.agents/guidelines.md')).resolves.toBe(
      await readDocument('guidelines', {
        excludedSections: ['hosting-platform', 'updating-dependencies'],
      }),
    );
  });

  it('preselects the built-in sections and the extra sections for the dependencies in package.json', async () => {
    await writeVuePackageJson();

    await runWithAnswers(setup, [
      ['link the guidelines', 'local'],
      ['Where to save', '.agents/guidelines.md'],
      ['optional sections', ({initialValues = []}) => initialValues],
    ]);

    await expect(readFileSafe('.agents/guidelines.md')).resolves.toBe(
      await readDocument('guidelines', {extraSections: ['frontend', 'vue']}),
    );
  });

  it('does not accept a path to an existing file', async () => {
    await fs.mkdir('.agents');
    await fs.writeFile('.agents/guidelines.md', 'My guidelines');

    await expect(
      runWithAnswers(setup, [
        ['link the guidelines', 'local'],
        ['Where to save', '.agents/guidelines.md'],
      ]),
    ).rejects.toThrow('The file already exists');
  });

  it('aborts if the guidelines file was created during the setup', async () => {
    await expect(
      runWithAnswers(setup, [
        ['link the guidelines', 'local'],
        [
          'Where to save',
          async () => {
            await fs.writeFile('AGENTS.md', EXISTING_AGENTS_FILE_CONTENT);
            return 'guidelines.md';
          },
        ],
        ONLY_BUILT_IN_SECTIONS,
        [
          'AGENTS.md already exists',
          async () => {
            await fs.writeFile('guidelines.md', 'My guidelines');
            return true;
          },
        ],
      ]),
    ).rejects.toThrow('guidelines.md already exists');

    await expect(readFileSafe('guidelines.md')).resolves.toBe('My guidelines');
    await expect(readFileSafe('AGENTS.md')).resolves.toBe(EXISTING_AGENTS_FILE_CONTENT);
  });
});

describe('setupGuidelines', () => {
  beforeEach(async () => {
    await enterTemporaryDirectory();
    await fs.mkdir('project');
  });

  afterEach(leaveTemporaryDirectory);

  it('sets up the guidelines in the passed directory without asking', async () => {
    await fs.writeFile('project/AGENTS.md', EXISTING_AGENTS_FILE_CONTENT);

    await setupGuidelines({path: 'docs/ai.md', cwd: 'project'});

    await expect(readFileSafe('project/AGENTS.md')).resolves.toBe(
      `${getInstruction('./docs/ai.md')}\n${EXISTING_AGENTS_FILE_CONTENT}`,
    );
    await expect(readFileSafe('project/docs/ai.md')).resolves.toBe(
      await readDocument('guidelines'),
    );
  });

  it('links the remote guidelines', async () => {
    await setupGuidelines({link: 'remote', cwd: 'project'});

    await expect(readFileSafe('project/AGENTS.md')).resolves.toBe(getInstruction());
    expect(pathExistsSync('project/.agents')).toBe(false);
  });

  it.each([
    ['vue', ['frontend', 'vue']],
    ['nuxt', ['frontend', 'vue']],
    ['react', ['frontend']],
    ['sass', ['frontend']],
    ['@changesets/cli', ['changesets']],
  ] as const)(
    'adds the extra sections for %s in package.json by default',
    async (packageName, extraSections) => {
      await writeJsonFile('project/package.json', {devDependencies: {[packageName]: '1.0.0'}});

      await setupGuidelines({cwd: 'project'});

      await expect(readFileSafe('project/.agents/guidelines.md')).resolves.toBe(
        await readDocument('guidelines', {extraSections}),
      );
    },
  );

  it('adds only the passed extra sections', async () => {
    await writeVuePackageJson('project');

    await setupGuidelines({extraSections: [], cwd: 'project'});

    await expect(readFileSafe('project/.agents/guidelines.md')).resolves.toBe(
      await readDocument('guidelines'),
    );
  });

  it('leaves the passed built-in sections out of the copy', async () => {
    await setupGuidelines({excludedSections: ['typescript'], cwd: 'project'});

    await expect(readFileSafe('project/.agents/guidelines.md')).resolves.toBe(
      await readDocument('guidelines', {excludedSections: ['typescript']}),
    );
  });

  it('fails if the copy of the guidelines already exists', async () => {
    await fs.mkdir('project/.agents');
    await fs.writeFile('project/.agents/guidelines.md', 'My guidelines');

    await expect(setupGuidelines({cwd: 'project'})).rejects.toThrow('EEXIST');

    await expect(readFileSafe('project/.agents/guidelines.md')).resolves.toBe('My guidelines');
    expect(pathExistsSync('project/AGENTS.md')).toBe(false);
  });
});
