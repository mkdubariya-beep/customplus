// PURPOSE: Mount Better Auth at its standard Next.js API path.
// INPUTS/OUTPUTS: GET and POST requests produce Better Auth responses and session cookies.
// DEPENDS ON: better-auth/next-js and the lazy server auth instance.
// USED BY: Account screens, verification emails and Google's OAuth callback.
// NOTES: Auth initializes at request time so the Docker build needs no secrets.
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

export const { GET, POST } = toNextJsHandler((request: Request) => getAuth().handler(request));
