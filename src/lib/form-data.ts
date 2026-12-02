// PURPOSE: Read admin form text inputs and identify expected Prisma write errors.
// INPUTS/OUTPUTS: A FormData entry becomes trimmed text and a known database error yields its code.
// DEPENDS ON: FormData and the generated Prisma client.
// USED BY: Admin post, role and user Server Actions.
// NOTES: Callers validate field-specific limits and rethrow unexpected errors.
import "server-only";
import { Prisma } from "../../generated/prisma/client";

export function field(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function prismaErrorCode(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError ? error.code : undefined;
}
