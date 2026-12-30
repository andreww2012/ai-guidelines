# @andreww2012/ai-guidelines

## 0.4.0

### Minor Changes

- [`590f3ce`](https://github.com/andreww2012/ai-guidelines/commit/590f3ce617693617d2de3e569670f41a527eef93) - Added all optional sections, including the extra ones, to `.agents/guidelines.md`, so a single link gives all the rules. With the remote link, `setup` and `setupGuidelines` no longer link the extra sections one by one, and `getInstruction` no longer takes them

- [`590f3ce`](https://github.com/andreww2012/ai-guidelines/commit/590f3ce617693617d2de3e569670f41a527eef93) - Made some sections of the guidelines optional. TypeScript, Writing on the hosting platform and Dependencies can be left out of a copy (the `excludedSections` option in code), and the Frontend and Changesets rules became extra sections like Vue. The `setup` command now asks which sections to include

### Patch Changes

- [`7d31546`](https://github.com/andreww2012/ai-guidelines/commit/7d3154623d49aaa9a95c6f5d399fe5b947c13612) - Guidelines:
  
  - Clarified that commit messages must also make sense without the context of the agent's session

- [`d4c3d45`](https://github.com/andreww2012/ai-guidelines/commit/d4c3d452e79bea7b95e0ed255160a7d5d7be8fa2) - Guidelines:
  
  - Added a rule to follow the guidelines for the whole session, even after context compaction
  - Added a rule against type predicates that TypeScript infers automatically
  - Added a rule not to assume that commands run in the `bash` shell
  - Clarified that the AI disclosure preamble is required even in projects that allow unmarked AI content
  - The AI disclosure preamble is now a plain line instead of a note block and can say on whose behalf the content was written
  - The Vue runtime props rule now also requires a `default` for non-required props

- [`1e92d67`](https://github.com/andreww2012/ai-guidelines/commit/1e92d6767a6c845b8eb2341dc5d28779cc3e306e) - Guidelines:
  
  - Added rules on how to allow build scripts of dependencies
  - Allowed exceptions to the minimum release age of dependencies after a closer security check
  - Renamed the "Updating dependencies" section to "Dependencies"

## 0.3.1

### Patch Changes

- [`00bc06e`](https://github.com/andreww2012/ai-guidelines/commit/00bc06e26b35817c6f078602e1437809322d4b53) - Guidelines:
  
  - Added a rule against vague names like `data` or `path` where they can mean several things
  - Added rules to place symbols close to their first use (at the top level, only the ones that are not exported), to put blank lines between logical parts of code and to use `regex` instead of `regexp` in names
  - Clarified that the hoisting rule is about the scope of a symbol, not about its place in the file
  - Added a rule to take the needed exports from a dynamically imported module right away instead of passing the whole module on
  - Added a rule to look for hand-written code to replace with a utility where the gain is worth the cost
  - Added a rule to prefer `Promise.all(Settled)Keyed` or a utility that does the same, if available, over `Promise.all(Settled)` with array destructuring
  - Added rules to make it clear what a comment explains, to keep it close to its code and to start comments about temporary bugs with `TODO`
  - Added a rule against overusing *ask* outside of real questions and requests
  - Added a rule against the `www.` subdomain and trailing slashes in URLs
  - Added rules to keep the cause analysis apart from the problem description in issues and to prefer `pnpm` in commands shown on the hosting platform
  - Added a rule that suggested changes to the guidelines must follow the rules for writing them
  - The issue draft rule now requires the report link to come before the issue text
  - The AI disclosure rule now forbids only publishing content in projects that don't accept AI-generated contributions, not writing it

## 0.3.0

### Minor Changes

- [`d57baa1`](https://github.com/andreww2012/ai-guidelines/commit/d57baa17bc36f2728a2f0d57ced88400c704c1ab) - Introduced extra sections, which are rules for specific tools that are kept in separate files and can be added to the guidelines. The `setup` command asks which ones to add, and `setupGuidelines` takes them in the new `extraSections` option. The ones for the dependencies in `package.json` are added by default. A copy of the guidelines gets them in the places marked for them, while a link to the guidelines on GitHub gets links to them next to it.
  
  Added the Vue extra section and moved the Vue rules there from the guidelines

### Patch Changes

- [`e2ca544`](https://github.com/andreww2012/ai-guidelines/commit/e2ca54448b6adc87f2e307aeca3c40105e510759) - Guidelines:
  
  - Added a rule that the user's permission to break the guidelines is one-time, unless it clearly lasts longer
  - Added a rule against overusing a colon between a statement and its explanation, like in "The check failed: the cache was stale"
  - Added a rule to keep reasons and implementation details out of JSDoc
  - Added a rule to write changesets for readers who haven't seen the diff and don't know the project well
  - Added a rule against starting a changeset with a list item, which the changelog would show right after the entry's own bullet
  - Added exceptions to the hoisting rule for types, values with state and costly values that are rarely needed
  - Allowed the `repo` shorthand and excluded compare function parameters like `a`/`b` from the full-word rule
  - The issue draft rule now also asks for the report link as a plain URL and for one code block per issue template field
  - Made the rules against useless comments, symbol names in comments and docs, verbosity and unneeded exports stricter
  - Clarified the rule against staging and committing without permission

## 0.2.11

### Patch Changes

- [`680d5e5`](https://github.com/andreww2012/ai-guidelines/commit/680d5e58158b38ead9a295c45850f0cf894318ed) - Guidelines:
  
  - The exception to the "one sentence per line" rule now covers any text shown with real line breaks, like issue/PR templates
  - Added a rule against treating linter rules as a source of truth
  - Notes saved to `AGENTS.md` must now be generic and short
  - The whole `.agents` and `.claude` directories are now checked for instructions, not only the skills in them
  - During mass dependency updates, clarified that only the updates may now be committed without being asked

## 0.2.10

### Patch Changes

- [`aa17dd1`](https://github.com/andreww2012/ai-guidelines/commit/aa17dd1f0f4d8de89ff6adea63d795ed9d9b1c47) - Guidelines: clarified several rules and merged repeated ones

- [`97eb552`](https://github.com/andreww2012/ai-guidelines/commit/97eb5523cca472c58bf822077582a6f015708493) - Guidelines:
  
  - Added a rule for explaining guideline violations
  - Added a rule for leaving sensitive environment details out of issues
  - Added a rule against a full stop at the end of commit bodies
  - Suggested commit messages with a body now come in two code blocks: the header only and the full message
  - The machine's free resources are now checked before any non-trivial command
  - Types are now preferred over `Object.freeze` for read-only values
  - Moving code into a variable just to narrow a tool comment is now discouraged

## 0.2.9

### Patch Changes

- [`82d7b1e`](https://github.com/andreww2012/ai-guidelines/commit/82d7b1ed87be2488e642c47acbbdb5d63397219d) - Guidelines: added rules for checking the machine's free resources before running QA tools, starting the reason in tool comments with an uppercase letter and not disabling overly strict lint rules globally; `w/` and `w/o` are now allowed shorthands

## 0.2.8

### Patch Changes

- [`1675ee5`](https://github.com/andreww2012/ai-guidelines/commit/1675ee59adffda0e9b72604afc9f8ce047f4e07a) - Guidelines: made more clear that tool-specific comments must cover only the code that causes the report

- [`48f528b`](https://github.com/andreww2012/ai-guidelines/commit/48f528b6fd56d979dab5301b13c5fffa7013793d) - Guidelines: added rules for backticks around technical names, mutating array methods like `.sort()`, `as const`, type parameter names, type guards and the delimiter before the reason in tool comments; removed the test data rule

## 0.2.7

### Patch Changes

- [`00496e7`](https://github.com/andreww2012/ai-guidelines/commit/00496e7aca7d1385a2f8e5963f24dbf6b3620547) - Guidelines: added rules for tool-specific comments, test data, full-word names, suggested commit messages, the past tense in changesets and the writing style on the hosting platform

## 0.2.6

### Patch Changes

- [`4f93cde`](https://github.com/andreww2012/ai-guidelines/commit/4f93cde09a96024764e3cb0dafb017b414a9631c) - Guidelines: `char` and `impl` are now allowed shorthands

- [`d94bfc0`](https://github.com/andreww2012/ai-guidelines/commit/d94bfc0ad1e709a1869a83439d91abe180d2baa1) - Guidelines: added rules for updating dependencies, big files, regression tests, `.json` imports, curly quotes and text that only makes sense with the session context; issue drafts now follow the hosting platform rules and include a link for reporting

## 0.2.5

### Patch Changes

- [`a116125`](https://github.com/andreww2012/ai-guidelines/commit/a11612579bd5457af03355cd85b89accac1a6ae8) - Guidelines: wrapped block comments like `<!-- ... -->` now keep their markers on the text lines, and comments for tools, like `eslint-disable-next-line` or `cspell:ignore`, no longer have to fit the max line length

- [`2d55fa5`](https://github.com/andreww2012/ai-guidelines/commit/2d55fa502237f6345ee7f1be3e1330ad58151285) - Guidelines: added a rule against the ellipsis character, and the rule against staging changes now also covers side effects, like those of `git mv` and `git rm`

- [`042220b`](https://github.com/andreww2012/ai-guidelines/commit/042220bd59a57d7c1dd75284fccbdb470160eac7) - Guidelines: added rules for empty string checks, units in names, utility packages, agent memory, CI-only tools, Tailwind classes, `undefined` inline snapshots, comments at the root of Vue templates and wrapping dynamic text

## 0.2.4

### Patch Changes

- [`2fd74b1`](https://github.com/andreww2012/ai-guidelines/commit/2fd74b16145fb2e9cde2c252c56faf3e224dd4fa) - Guidelines: added rules for concurrent `await`s, the mood of commit headers, full stops in changesets, `required` in Vue runtime props and found upstream bugs, plus tips on using `: Readonly<T>` instead of `as const satisfies T` and on CONSTANT_CASE in plain JS files

## 0.2.3

### Patch Changes

- [`70f129d`](https://github.com/andreww2012/ai-guidelines/commit/70f129dfdc9907cca3878156e678e554bab1a66f) - Guidelines: CONSTANT_CASE is now also allowed for `RegExp`s and for `Set`s and `Map`s typed as `ReadonlySet` and `ReadonlyMap`

## 0.2.2

### Patch Changes

- [`a97e3d0`](https://github.com/andreww2012/ai-guidelines/commit/a97e3d0d4666fd87fee8b4381f72d425d14b2b43) - Guidelines: commit messages are now checked with the project's commit linter, one-off binaries are run through the project's package manager, and checks are limited to changed files

- [`d5bbd58`](https://github.com/andreww2012/ai-guidelines/commit/d5bbd582d02d1c70342e921b6f2641a368a53a98) - Guidelines: added a rule against whitespace at the start and end of element text in Vue templates

- [`b54cba1`](https://github.com/andreww2012/ai-guidelines/commit/b54cba168490cbdc3624cf3af7111efa37f4a833) - Guidelines: added rules for type annotations, `forEach`, conditional spreads and query parameter names; reworked the CONSTANT_CASE rule

## 0.2.1

### Patch Changes

- [`9b21d84`](https://github.com/andreww2012/ai-guidelines/commit/9b21d845df42de25af39def79787ff0705399668) - Guidelines: added new rules for frontend URLs, npm links, package patches, changesets and more

## 0.2.0

### Minor Changes

- [`40d6463`](https://github.com/andreww2012/ai-guidelines/commit/40d646335849279d3f9c471618a661853c16a1e8) - The package now has a programmatic API. `setupGuidelines` and `updateDocument` do the same as the CLI commands, but don't ask questions. Helpers like `readDocument` and `getDocumentUrl` are exported too, as well as `documentsCommitHash`, the hash of the last commit that changed the documents. Links to the documents now point to the git tag of the package version instead of a commit

- [`c0a3341`](https://github.com/andreww2012/ai-guidelines/commit/c0a3341b0688d1c75d5252b7df01a2caf12762ca) - `getInstruction` is now exported. It returns the text that links the guidelines from `AGENTS.md`: to the file on GitHub by default, or to your own link

### Patch Changes

- [`e4fcf62`](https://github.com/andreww2012/ai-guidelines/commit/e4fcf62a8517d86caedaef873b15dad628785bd7) - Guidelines: changesets should not use the imperative mood

## 0.1.0

### Minor Changes

- [`ee755d4`](https://github.com/andreww2012/ai-guidelines/commit/ee755d48ec4b1f4bf1ca197498c2eab48cc757d7) - First release: a CLI to set up the guidelines in your project. Run `pnpm dlx @andreww2012/ai-guidelines setup` in the project root to link them from `AGENTS.md`, and `pnpm dlx @andreww2012/ai-guidelines update guidelines` to update your copy
