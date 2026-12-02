<!--
PURPOSE: Preserve the owner's file-header rule for future work in customplus.
INPUTS/OUTPUTS: File additions and edits produce documented source and configuration.
DEPENDS ON: Each file's format and its actual callers and dependencies.
USED BY: Agents working anywhere in this project.
NOTES: Strict JSON files use their sibling README for the five required fields.
-->
# File headers

Read a file's header before editing it. For strict JSON, read its entry in the sibling README first.

Start every new or edited file with a native comment for AI agents, under 10 lines. Include all five fields in plain language.

- **PURPOSE** describes what the file does in one or two sentences.
- **INPUTS/OUTPUTS** describes what it accepts and what it returns, exports or writes.
- **DEPENDS ON** identifies the key modules, files or services it needs.
- **USED BY** identifies its callers or consumers when known.
- **NOTES** records constraints, surprising behavior or any uncertainty.

Update the header in the same edit whenever behavior changes. For a format without comments, document the five fields in a sibling README.md or use a `_comment` key if its schema allows one.
