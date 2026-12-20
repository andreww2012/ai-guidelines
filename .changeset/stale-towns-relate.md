---
"@andreww2012/ai-guidelines": patch
---

Guidelines:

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
