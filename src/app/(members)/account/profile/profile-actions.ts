// PURPOSE: Persist valid profile details for the verified member submitting the form.
// INPUTS/OUTPUTS: A display name and optional prepared image produce form feedback and a refreshed profile.
// DEPENDS ON: The verified-session guard, Prisma and Next.js cache invalidation.
// USED BY: The member profile form.
// NOTES: A missing image leaves the stored photo intact. An empty image removes it.
"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/access";
import { db } from "@/lib/db";

export type ProfileState = { message?: string; error?: string };

export async function updateProfile(_previous: ProfileState, form: FormData): Promise<ProfileState> {
  const { id } = await requireUser();
  const nameField = form.get("name");
  const name = typeof nameField === "string" ? nameField.trim() : "";
  if (!name || name.length > 100) return { error: "Enter a display name of up to 100 characters." };

  const photo = form.get("photo");
  if (photo !== null && photo !== "" && (
    typeof photo !== "string" || photo.length > 400_000 || !/^data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(photo)
  )) return { error: "Choose a valid profile photo." };

  try {
    await db().user.update({
      where: { id },
      data: { name, ...(typeof photo === "string" && { image: photo || null }) },
    });
  } catch {
    return { error: "Your profile could not be saved. Try again." };
  }

  revalidatePath("/account", "layout");
  return { message: "Profile saved." };
}
