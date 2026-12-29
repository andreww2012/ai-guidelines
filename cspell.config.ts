import {cspellConfig} from '@andreww2012/cspell-config';

export default cspellConfig({
  cwd: import.meta.dirname,
  ignorePaths: [
    '.agents/guidelines',
    '.agents/guidelines.md',
    '.agents/guidelines.template.md',
    '.all-contributorsrc',
  ],
  words: {
    names: ['andreww', 'cleye', 'utilery', 'worktrees'],
    misc: ['knipignore', 'vulns'],
  },
});
