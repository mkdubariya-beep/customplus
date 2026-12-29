<!--
PURPOSE: Documents the bundled editorial photographs, Google sign-in mark, and UK flag.
INPUTS/OUTPUTS: Provides a description, serving path, attribution dependency, and known caller for each image.
DEPENDS ON: The local images, credits.json, Google’s published brand assets, and Flagpedia.
USED BY: Maintainers and AI agents updating the bundled images.
NOTES: Photographs are available to editorial pages. The Google mark is dedicated to Google account actions.
-->

# Editorial image file reference

### \`architecture.jpg\`

- PURPOSE: Stores a demonstration photo showing sunlit architectural concrete and geometric shadows.
- INPUTS/OUTPUTS: Serves a JPEG at /images/architecture.jpg.
- DEPENDS ON: credits.json for the attribution to Alex Quezada and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`atelier.jpg\`

- PURPOSE: Stores a demonstration photo showing quiet interior with natural materials and textured walls.
- INPUTS/OUTPUTS: Serves a JPEG at /images/atelier.jpg.
- DEPENDS ON: credits.json for the attribution to Pavel Morillo and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`collaboration.jpg\`

- PURPOSE: Stores a demonstration photo showing creative team reviewing plans together.
- INPUTS/OUTPUTS: Serves a JPEG at /images/collaboration.jpg.
- DEPENDS ON: credits.json for the attribution to Gustavo Fring and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`craft.jpg\`

- PURPOSE: Stores a demonstration photo showing potter's hands shaping a clay vessel on a wheel.
- INPUTS/OUTPUTS: Serves a JPEG at /images/craft.jpg.
- DEPENDS ON: credits.json for the attribution to Deniz ŞENGÜL and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`credits.json\`

- PURPOSE: Records provenance for the bundled editorial photographs.
- INPUTS/OUTPUTS: Lists filenames, photo IDs, alt descriptions, photographers, source URLs, and license details.
- DEPENDS ON: The bundled JPEGs and their Pexels records.
- USED BY: Maintainers verifying or updating the site's image attribution.
- NOTES: Keep filename entries in sync when archival images are replaced.

### \`gallery.jpg\`

- PURPOSE: Stores a demonstration photo showing visitor walking through a minimalist art gallery.
- INPUTS/OUTPUTS: Serves a JPEG at /images/gallery.jpg.
- DEPENDS ON: credits.json for the attribution to Weijia MA and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`interior.jpg\`

- PURPOSE: Stores a demonstration photo showing warm minimalist seating with a beige sofa.
- INPUTS/OUTPUTS: Serves a JPEG at /images/interior.jpg.
- DEPENDS ON: credits.json for the attribution to Cemrecan Yurtman and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`objects.jpg\`

- PURPOSE: Stores a demonstration photo showing ceramic vessel and dried branch in a neutral still life.
- INPUTS/OUTPUTS: Serves a JPEG at /images/objects.jpg.
- DEPENDS ON: credits.json for the attribution to Marina M and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`portrait.jpg\`

- PURPOSE: Stores a demonstration photo showing black and white portrait of a potter at work.
- INPUTS/OUTPUTS: Serves a JPEG at /images/portrait.jpg.
- DEPENDS ON: credits.json for the attribution to Jansel Ferma and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`sculpture.jpg\`

- PURPOSE: Stores a demonstration photo showing geometric sculptural forms on a pale background.
- INPUTS/OUTPUTS: Serves a JPEG at /images/sculpture.jpg.
- DEPENDS ON: credits.json for the attribution to KATRIN BOLOVTSOVA and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`studio.jpg\`

- PURPOSE: Stores a demonstration photo showing sunlit creative interior with hanging linen and plants.
- INPUTS/OUTPUTS: Serves a JPEG at /images/studio.jpg.
- DEPENDS ON: credits.json for the attribution to Nugroho Wahyu and source.
- USED BY: Available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`team.jpg\`

- PURPOSE: Stores a demonstration photo showing women collaborating at a studio table.
- INPUTS/OUTPUTS: Serves a JPEG at /images/team.jpg.
- DEPENDS ON: credits.json for the attribution to Yan Krukau and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### \`workspace.jpg\`

- PURPOSE: Stores a demonstration photo showing designer working in a warmly lit creative studio.
- INPUTS/OUTPUTS: Serves a JPEG at /images/workspace.jpg.
- DEPENDS ON: credits.json for the attribution to Alexander Mass and source.
- USED BY: Current in-app callers are unknown. The file is available as a bundled editorial asset.
- NOTES: Keep the local filename and attribution record in sync.

### `google-sign-in-mark.png`

- PURPOSE: Displays Google's standard color mark next to the Google sign-in and sign-up actions.
- INPUTS/OUTPUTS: Serves the bundled PNG at `/images/google-sign-in-mark.png`.
- DEPENDS ON: The published Google mark. [Google Identity branding guidelines](https://developers.google.com/identity/branding-guidelines)
- USED BY: `src/components/auth-controls.tsx`.
- NOTES: Preserve the source artwork and aspect ratio.

### `flag-gb.png`

- PURPOSE: Displays the UK flag next to the country on the The5ers firm profile.
- INPUTS/OUTPUTS: Serves the bundled 80 × 40 PNG at `/images/flag-gb.png`.
- DEPENDS ON: The public-domain [UK flag from Flagpedia](https://flagpedia.net/the-united-kingdom/download/images).
- USED BY: `src/app/(public)/prop-firms/programs.ts` and `firm-details.tsx`.
- NOTES: Keep the 2:1 aspect ratio. The app serves the image from this project.
