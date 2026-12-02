// PURPOSE: Point Prisma 7 tools at the application schema and migration history.
// INPUTS/OUTPUTS: DATABASE_URL supplies the database for migration commands.
// DEPENDS ON: prisma/config and prisma/schema.prisma.
// USED BY: Docker generation and the Compose migrate service.
// NOTES: Generating a client during the image build does not require a database connection.
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL },
});
