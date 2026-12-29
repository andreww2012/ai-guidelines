# Changesets

- If you're asked to create a changeset, always use its underlying name generator, `human-id`, for file names.
- Don't use the imperative mood in changesets, i.e. the "Add `foo`" form should never be used.
  Prefer writing them in the past tense.
- Keep changesets short: go straight to the main point and skip details most readers don't need.
  Assume no one has time to read changelogs closely and figure out what each change is about.
- Don't sacrifice clarity for that.
  Assume readers haven't seen the diff and don't know the project's context and terms well.
  Say what has changed, not only where.
- Don't start a changeset with a list item, because changelogs put its first line right after the entry's own bullet, which leaves an extra dash in the text.
