# Character portrait studies: light / lie, dark / truth

Three original interpretations: Annie Wilkes, Danny Torrance and Roland Deschain. Built-in image_gen created the light portraits and edited each one into its dark counterpart, preserving face, pose and crop. Exact prompt set: data/character-portrait-prompts.json.

Annie’s dark portrait uses an invented booking-photo composition. It is not evidence of an arrest or an authentic police document. Danny’s face stays ordinary; the uncanny change is in the background. Roland remains human while the landscape changes. No actor likeness or film continuity is intended; no character biography or source claim is inferred from these illustrations.

The studies appear on `/characters#portrait-studies`. Annie’s existing character record and catalogue card also use the paired artwork. Danny and Roland currently have no individual records in the inherited character dataset, so the studies do not invent profile routes or biographies for them.

## Delivery

- `public/art/character-studies/`: 24 files, six pictures × two sizes × AVIF/WebP.
- Large 768×1024; small 384×512. AVIF primary, WebP alternative, using the same CSS image-set method as the principal heroes.
- Total **805,427 bytes (0.81 MB)**; source PNG masters **14,398,503 bytes (14.40 MB)** remain outside the project.
- Large AVIF files: 40,767–54,886 bytes. Small AVIF: 11,414–15,241 bytes.
- As with the heroes, delivery uses lossy compression; no claim of mathematically lossless delivery.
- No source PNG, JPEG copy, EXIF or embedded text in the delivered pictures. Archive tags are HTML/CSS, not baked into images.
- File limits: large 120,000 bytes, small 45,000 bytes; total collection below 2 MB. `tests/character-portraits.test.mjs` enforces completeness, budgets and valid record destinations.

`data/character-portrait-audit.json` records individual files. `scripts/optimize-character-portraits.py` reuses the hero encoder and takes an external source map with `slug`, `theme` and master `path`. Run it in the temporary Pillow AVIF/WebP environment; no new runtime dependency is required.
