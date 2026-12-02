// PURPOSE: Give an existing, operator-selected account the ADMIN role from the Docker CLI.
// INPUTS/OUTPUTS: An exact account ID and DATABASE_URL update one user and print its ID.
// DEPENDS ON: pg, PostgreSQL, and the migrated User and Role tables.
// USED BY: The operator using the migrate service's npm run admin command.
// NOTES: Find the account ID on the signed-in /account page. Repeating this command is safe.
import pg from "pg";

const [id, ...extra] = process.argv.slice(2);
if (!id || extra.length || !process.env.DATABASE_URL) {
  throw new Error("Supply DATABASE_URL and exactly one account ID.");
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const result = await client.query(
    'UPDATE "User" SET "role" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE "id" = $2 RETURNING "id"',
    ["ADMIN", id],
  );
  if (result.rowCount !== 1) throw new Error("No account has that ID.");
  console.log(`Administrator role assigned to ${result.rows[0].id}.`);
} finally {
  await client.end();
}
