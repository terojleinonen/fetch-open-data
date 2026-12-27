# Work detail refresh

All `/works/[slug]` records now render the shared Explore/search navigation, with the legacy sidebar omitted. The record has a responsive cover/title opening, a jump to connections, existing facts, source links and editions. Work-specific metadata replaces the generic page title.

The relationship view is a small HTML/SVG network without additional dependencies, image assets or a database migration. Root links distinguish characters, places, adaptations and other works. Related works state the shared characters; dashed cross-links connect those characters when visible. Selecting a node highlights its edge and explains the relationship with a link to the existing record. Type filters and an unrestricted list view keep all records accessible; the graph shows at most four per category. Mobile offers a keyboard-focusable horizontal map and the list alternative.

Only relationships already present in the collection are used. These records are incomplete: for example, some familiar characters have no recorded link to their novels. Improving the underlying appearance and place data is the next editorial priority, rather than implying completeness in the visual network.

Validation: production build, TypeScript, focused lint, existing 13 checks; browser review of detail navigation, node selection, filters/list, mobile overflow and both themes.
