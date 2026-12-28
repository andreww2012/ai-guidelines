import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {type MaybeFn, type MaybePromise, maybeCall} from '../src/utils.ts';

type AnswerValue = string | boolean | readonly string[];

interface PromptOptions {
  message: string;
  initialValues?: readonly string[];
  validate?: (value: string) => string | Error | undefined;
}

/**
 * Part of the expected prompt message and the answer.
 * The answer can be a function that runs while the prompt is shown and gets the prompt options
 */
type Answer = readonly [
  message: string,
  answer: MaybeFn<MaybePromise<AnswerValue>, [options: PromptOptions]>,
];

const pendingAnswers: Answer[] = [];

const ask = async (options: PromptOptions) => {
  const [expectedMessage, answerOrGetAnswer] = pendingAnswers.shift() || [];
  if (expectedMessage == null) {
    throw new Error(`Unexpected prompt: ${options.message}`);
  }

  expect(options.message).toContain(expectedMessage);

  const answer = await maybeCall(answerOrGetAnswer, options);
  const validationError = typeof answer === 'string' && options.validate?.(answer);
  if (validationError) {
    throw new Error(`Invalid answer: ${String(validationError)}`);
  }

  return answer;
};

export const promptsMock = {
  intro: vi.fn(),
  outro: vi.fn(),
  cancel: vi.fn(),
  isCancel: () => false,
  select: ask,
  confirm: ask,
  text: ask,
  multiselect: ask,
};

export const runWithAnswers = async (command: () => Promise<void>, answers: Answer[]) => {
  pendingAnswers.splice(0, pendingAnswers.length, ...answers);
  await command();
  expect(pendingAnswers, 'Some expected prompts were not shown').toStrictEqual([]);
};

export const enterTemporaryDirectory = async () => {
  process.chdir(await fs.mkdtemp(path.join(os.tmpdir(), 'ai-guidelines-')));
};

const initialDirectory = process.cwd();

export const leaveTemporaryDirectory = async () => {
  const temporaryDirectory = process.cwd();
  process.chdir(initialDirectory);
  await fs.rm(temporaryDirectory, {recursive: true, force: true});
};
