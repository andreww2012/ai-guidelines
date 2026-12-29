# AI guidelines [![npm](https://img.shields.io/npm/v/@andreww2012/ai-guidelines)](https://npmx.dev/@andreww2012/ai-guidelines)

Generic [guidelines](./.agents/guidelines.md) for AI coding agents: communication, code, workflow and tooling.
Rules that not every project needs are in optional sections of two kinds, and a copy of the guidelines can go without them:

- **Built-in sections** are for most projects:
  - TypeScript
  - Writing on the hosting platform
  - Updating dependencies
- **Extra sections** are for some projects:
  - Frontend
  - Vue
  - Changesets

## Usage

There are two ways to use the guidelines in your project:

- **Copy the file** into your project and link it from `AGENTS.md`.
  You can choose its optional sections and change your copy as you like.
- **Link the file on GitHub** from `AGENTS.md`.
  It has all optional sections.
  The agent downloads the file itself, so it needs network access.
  The link has the package version, so its content stays the same.

### With the CLI

Run this in the root of your project (Node.js 24 or later is required):

```sh
pnpm dlx @andreww2012/ai-guidelines setup
```

With other package managers, use `npx`, `yarn dlx` or `bunx` instead of `pnpm dlx`. <!-- cspell:disable-line -->

It asks how to link the guidelines, then adds the instructions to the beginning of `AGENTS.md` (or creates it).
If `AGENTS.md` already exists, it asks before changing it.
For a copy, it also asks where to save it and which optional sections to include.
The built-in sections and the extra sections for the dependencies in `package.json` are selected by default.

To update your copy to the latest version:

```sh
pnpm dlx @andreww2012/ai-guidelines update guidelines
```

It keeps the extra sections that the copy has and doesn't bring back the built-in sections that were left out of it.
If the file has uncommitted changes, it asks before overwriting them.
Pass `--path` if you saved the file outside of `.agents`.
Run the CLI with `--help` to see all commands and flags.

### In code

The package can do the same as the CLI, but it doesn't ask questions:

```ts
import {setupGuidelines, updateDocument} from '@andreww2012/ai-guidelines';

// Copies the guidelines into `.agents` and links them from `AGENTS.md`
await setupGuidelines();
// Links the file on GitHub instead
await setupGuidelines({link: 'remote'});
// Adds only the passed extra sections instead of the ones for the dependencies
await setupGuidelines({extraSections: ['vue']});
// Leaves the passed built-in sections out of the copy
await setupGuidelines({excludedSections: ['typescript']});
// Resolves to `false` if the copy is already up to date
await updateDocument('guidelines');
```

Unlike the CLI, `setupGuidelines` changes an existing `AGENTS.md` without asking, and `updateDocument` overwrites uncommitted changes.
Both take the `cwd` option, which is the current directory by default.

To build your own setup, use `getInstruction` (the text for `AGENTS.md`), `readDocument`, `getDocumentUrl` and other helpers.
`documentsCommitHash` is the hash of the last commit that changed the documents in this version of the package.

### Without the CLI

Replace `VERSION` below with the package version you want to use (for example, the latest one on npm).

#### Copy the file

1. Copy [`.agents/guidelines.md`](./.agents/guidelines.md) into your project, for example into the `.agents` directory.
2. Give credit by adding the source link right below the heading:

   ```md
   Source: <https://github.com/andreww2012/ai-guidelines/blob/@andreww2012/ai-guidelines@VERSION/.agents/guidelines.md>
   ```

3. Link the file from `AGENTS.md`:

   ```md
   Before your first response, you MUST read [the project guidelines](./.agents/guidelines.md) in full.
   Follow them in everything you do, even when you are only answering a question.
   ```

To leave out an optional section, delete it from your copy.
If you plan to use the `update` command, put a comment like `<!-- ai-guidelines section excluded: typescript -->` in place of a built-in section, so that the command doesn't bring it back.

To get updates, compare your copy with the newer version and update the version in the source link.

#### Link to the file

Link the raw file from `AGENTS.md`:

```md
Before your first response, you MUST read [the project guidelines](https://raw.githubusercontent.com/andreww2012/ai-guidelines/@andreww2012/ai-guidelines@VERSION/.agents/guidelines.md) in full.
Follow them in everything you do, even when you are only answering a question.
```

To get updates, change the version.

## Development

- `nr build` builds the CLI and the library into `dist`, `node dist/cli.mjs` runs the CLI
- `nr t` runs the tests
- `nr test` runs all checks and the tests
- `nr guidelines:gen` regenerates the guidelines from their sources (the pre-commit hook does it too)
- `nr ch` adds a [changeset](https://github.com/changesets/changesets) for the next release
- `nr contrib:add <GitHub login> <contribution types>` adds a contributor to the list below and commits the change

The guidelines are generated from [`.agents/guidelines.template.md`](./.agents/guidelines.template.md) and the extra sections in [`.agents/guidelines`](./.agents/guidelines), so change these files and not the guidelines themselves.
Links to the documents use the git tag that changesets creates on publish, like `@andreww2012/ai-guidelines@1.0.0`.
The hash of the last commit that changed `.agents` is saved at build time.
CI publishes the package to npm when a release pull request created by changesets is merged.

## Contributors

<!-- eslint-disable markdown/require-alt-text, markdown-preferences/padding-line-between-blocks -- This section is generated by all-contributors -->
<!-- cspell:disable -->

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/andreww2012"><img src="https://avatars.githubusercontent.com/u/6554045?v=4&size=70" width="70px" height="70px" alt="Andrew Kazakov"/><br /><sub><b>Andrew Kazakov</b></sub></a><br /><a href="https://github.com/andreww2012/ai-guidelines/commits?author=andreww2012" title="Code">💻</a> <a href="https://github.com/andreww2012/ai-guidelines/commits?author=andreww2012" title="Documentation">📖</a> <a href="#maintenance-andreww2012" title="Maintenance">🚧</a></td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td align="center" size="13px" colspan="7">
        <img src="https://raw.githubusercontent.com/all-contributors/cli/1b8533af435da9854653492b1327a23a4dbd0a10/assets/logo-small.svg">
          <a href="https://all-contributors.js.org/docs/en/bot/usage">Add your contributions</a>
        </img>
      </td>
    </tr>
  </tfoot>
</table>

<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

<!-- eslint-enable markdown/require-alt-text, markdown-preferences/padding-line-between-blocks -- End of the generated section -->

<!-- cspell:enable -->
