<!--
PURPOSE: Describes the local firm logo files and their source manifest.
INPUTS/OUTPUTS: Documents the sources and usage of the bundled logos.
DEPENDS ON: The local SVG and PNG files and sources.json.
USED BY: Maintainers and AI agents verifying firm logo provenance.
NOTES: Logos are served locally. The Topstep icon comes from its official press page.
-->

# Firm logo file reference

### \`sources.json\`

- PURPOSE: Records where the local firm logos came from.
- INPUTS/OUTPUTS: Maps the logo keys used in the filenames to source URLs and records the capture date.
- DEPENDS ON: The sibling logo files and their source URLs.
- USED BY: Maintainers verifying the provenance of firm logos.
- NOTES: The The5ers entry points to the official logo archive.

### the5ers.png

- PURPOSE: Identifies The5ers using its standard white mark.
- INPUTS/OUTPUTS: Serves a transparent PNG at /images/firms/the5ers.png.
- DEPENDS ON: `the5ers-logos/png/white-png.png` from the [official media kit](https://the5ers.com/press-kit/).
- USED BY: The The5ers profile, related firm cards, and site search.
- NOTES: The PNG is copied unchanged for use on dark backgrounds.

### topstep.png

- PURPOSE: Identifies Topstep with its official site icon.
- INPUTS/OUTPUTS: Serves a 192px PNG from the local firm image folder.
- DEPENDS ON: The favicon linked from the [Topstep press page](https://www.topstep.com/press).
- USED BY: The program catalog, homepage comparison, profile, and site search.
- NOTES: Captured on 25 November 2026.
