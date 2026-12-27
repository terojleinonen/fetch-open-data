# Character art — batch 02

Created 9 November 2026 with built-in image_gen: six subjects and twelve original images. Every dark image edits the corresponding light image to preserve identity, pose and composition.

- Margaret White: an imagined household portrait; the same hallway becomes enclosing.
- Henry Bowers: an imagined school portrait; pressure and anger are suggested through shadow.
- Charlie McGee: a quiet childhood kitchen portrait; reflected warmth suggests power without injury.
- George Stark: an imagined author photograph; a disturbed reflection suggests a double.
- Kurt Barlow: a human-looking antique dealer; the same face reveals a restrained vampire interpretation.
- Blaine the Mono: an invented technical plate; the machine gains a watchful nocturnal presence.

These are deliberately free artistic interpretations. Faces, clothes, settings, technical details and visual effects are not asserted as canonical or authentic archival records. Existing reference leads are separately labelled on the site; no evidence confidence has been promoted because of the images.

## Delivery

48 AVIF/WebP files in `public/art/character-studies`, two sizes (768 × 1024 and 384 × 512) for both themes. AVIF is primary, WebP fallback; both are lossy. New renditions total **2,169,518 bytes**, versus **31,643,610 bytes** for the twelve PNG originals (about 93% smaller). PNG masters remain outside the project in the image tool’s generated_images directory. Previous assets are retained.

- Prompts and original source paths: `data/character-art-batch-02-prompts.json`.
- Per-file byte/dimension/quality audit: `data/character-art-batch-02-audit.json`.
- Combined asset audit: `data/character-portrait-audit.json`.
- Re-encode using `scripts/optimize-character-art-batch.py` with an external source map and batch id `02`.
- Preview sheets: `artifacts/character-art-batch-02-pairs.jpg` and `artifacts/character-art-batch-02-dark.jpg`.

The six current character profiles and collection entries use the new pairs. The personnel archive defaults to this latest batch and offers all fifteen files. Blaine is labelled an imagined engineering plate, not a human portrait or sourced blueprint.
