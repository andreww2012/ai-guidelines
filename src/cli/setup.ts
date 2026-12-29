import * as prompts from '@clack/prompts';
import {BUILT_IN_SECTIONS, EXTRA_SECTIONS, SECTION_TITLES, getDocumentPath} from '../documents.ts';
import {AGENTS_FILE, detectExtraSections, setupGuidelines} from '../setup.ts';
import {arrayIncludes, pathExistsSync} from '../utils.ts';
import {AbortError, confirmProjectRoot, handleCancel} from './utils.ts';

const confirmPrepending = async () => {
  const shouldPrepend = handleCancel(
    await prompts.confirm({
      message: `${AGENTS_FILE} already exists. Add the instructions to its beginning? Otherwise, abort the setup`,
    }),
  );
  if (!shouldPrepend) {
    throw new AbortError();
  }
};

const DEFAULT_GUIDELINES_PATH = getDocumentPath('guidelines');

const chooseSections = async () => {
  const detectedExtraSections = await detectExtraSections();
  const sections = handleCancel(
    await prompts.multiselect({
      message: 'Which optional sections to include in the guidelines?',
      options: [...BUILT_IN_SECTIONS, ...EXTRA_SECTIONS].map((section) => ({
        value: section,
        label: SECTION_TITLES[section],
        ...(arrayIncludes(detectedExtraSections, section) && {hint: 'found in package.json'}),
      })),
      initialValues: [...BUILT_IN_SECTIONS, ...detectedExtraSections],
      required: false,
    }),
  );

  return {
    extraSections: EXTRA_SECTIONS.filter((section) => sections.includes(section)),
    excludedSections: BUILT_IN_SECTIONS.filter((section) => !sections.includes(section)),
  };
};

export const setup = async () => {
  prompts.intro('Set up the AI guidelines');
  await confirmProjectRoot();

  const link = handleCancel(
    await prompts.select<'local' | 'remote'>({
      message: `How should ${AGENTS_FILE} link the guidelines?`,
      options: [
        {value: 'local', label: 'Local', hint: 'copy the guidelines into the project'},
        {value: 'remote', label: 'Remote', hint: 'link the file on GitHub'},
      ],
      initialValue: 'local',
    }),
  );

  const hadAgentsFile = pathExistsSync(AGENTS_FILE);
  if (hadAgentsFile) {
    await confirmPrepending();
  }

  const guidelinesPath =
    link === 'local'
      ? handleCancel(
          await prompts.text({
            message: 'Where to save the guidelines?',
            placeholder: DEFAULT_GUIDELINES_PATH,
            defaultValue: DEFAULT_GUIDELINES_PATH,
            validate: (enteredPath) =>
              pathExistsSync(enteredPath || DEFAULT_GUIDELINES_PATH)
                ? 'The file already exists. To update it, use the `update` command'
                : undefined,
          }),
        )
      : undefined;

  // The linked file always has all sections
  const sections = link === 'local' ? await chooseSections() : undefined;

  // The files could have been created while the user was answering
  if (!hadAgentsFile && pathExistsSync(AGENTS_FILE)) {
    await confirmPrepending();
  }

  if (guidelinesPath && pathExistsSync(guidelinesPath)) {
    throw new AbortError(`${guidelinesPath} already exists`);
  }

  await setupGuidelines({link, path: guidelinesPath, ...sections});

  prompts.outro(
    guidelinesPath ? `Saved ${guidelinesPath} and linked it from ${AGENTS_FILE}` : 'Done',
  );
};
