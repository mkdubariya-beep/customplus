// PURPOSE: Create private local credentials for a new customplus Compose project.
// INPUTS/OUTPUTS: Cryptographic randomness produces a mode-0600 .env in the current directory.
// DEPENDS ON: Node's crypto and filesystem modules.
// USED BY: Developers before the first docker compose up.
// NOTES: Exclusive creation preserves an existing installation and never prints secret values.
import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";

const contents = [
  "# PURPOSE: Supply local credentials and the HTTP port for customplus.",
  "# INPUTS/OUTPUTS: Compose reads these values into the database and app services.",
  "# DEPENDS ON: compose.yaml and scripts/init-env.mjs.",
  "# USED BY: Docker Compose on this machine.",
  "# NOTES: Private local file. Keep the database password paired with its existing volume.",
  "APP_PORT=3100",
  `POSTGRES_PASSWORD=${randomBytes(32).toString("hex")}`,
  `BETTER_AUTH_SECRET=${randomBytes(48).toString("base64url")}`,
  "",
].join("\n");

try {
  await writeFile(".env", contents, { flag: "wx", mode: 0o600 });
  console.log("Created .env with fresh local credentials.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log("Using the existing .env.");
}
