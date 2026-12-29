# Frontend

Web UIs must adhere to the [Web Content Accessibility Guidelines (WCAG) 2.2](https://w3.org/TR/WCAG22) standard, level AA.

On catalog and search pages, sync filter values and the search query with URL query parameters.
Prefer `q` as the name of the search query parameter.
Prefer `snake_case` for query parameter names.
If a modal, sidebar, etc. is worth sharing by link, give it its own URL.

For containers with dynamic text, use `overflow-wrap: anywhere` unless you genuinely need something else, and test them with very long words and links.

Keep Tailwind classes in markup, not in script strings: tools usually can't lint, sort or check them there.
