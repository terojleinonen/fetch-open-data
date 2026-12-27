# Character art — experiment 01

Three subjects, six original images generated with the built-in image_gen tool on 9 November 2026. Each dark image edits its light original, preserving the subject/composition. Artistic freedom is deliberate; none is presented as a canonical likeness, an authentic artifact or a source document.

- **Leland Gaunt — portrait:** a courteous dealer in daylight; an intimate red-lit counterpart with elongated finger shadows. Face, hair, clothes, setting and shadow are invented choices.
- **Wendigo — manuscript:** a fictional librarian’s forest drawing; the same branches reveal an immense presence after dark. Not an Indigenous artwork or historical manuscript. No generic deer-skull design is used.
- **Mother of the Null — abstraction:** an enclosing paper-and-wax form becomes a hollow. Entirely symbolic; no complete anatomy or literal story scene is asserted.

## Delivery

Assets: `public/art/character-studies/{slug}-{light|dark}-{large|small}.{avif|webp}`. Large 768 × 1024; small 384 × 512. AVIF is primary, WebP fallback. Both use lossy compression. The six PNG masters remain outside the repository under the image tool’s generated_images directory.

The 24 new delivered renditions total **1,209,032 bytes**, compared with **17,233,704 bytes** of PNG masters (about 93% smaller). Large AVIFs range from 47,108 to 107,617 bytes; small AVIFs 13,083 to 25,661 bytes. No large masters are copied into the project.

- Full prompt set and light-edit references: `data/character-art-batch-01-prompts.json`.
- Per-file dimensions, quality and byte counts: `data/character-art-batch-01-audit.json`.
- Combined six-subject asset audit: `data/character-portrait-audit.json`.
- Reproduction encoder: `scripts/optimize-character-art-batch.py`; pass an external JSON source map with slug, theme and absolute path for each original.

## Integration

The three current character profiles and collection cards use the new paired art. The archive wall defaults to the three new interpretations; “All open files” returns all nine archive subjects. Artistic choices are separate from official descriptions and community reference leads. Theme switching changes the artwork, not evidence confidence. Existing illustrations remain intact for other uses.
