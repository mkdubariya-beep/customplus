// PURPOSE: Show and edit the verified member's real profile.
// INPUTS/OUTPUTS: The verified session supplies the member's display name, photo and sign-in address.
// DEPENDS ON: The verified-session guard and the profile editor.
// USED BY: The account navigation and the overview's Edit profile action.
// NOTES: The sign-in email is read-only. Profile changes are persisted to the current user's record.
import type { Metadata } from "next";
import { requireUser } from "@/lib/access";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = {
  title: "Profile",
  description: "Edit your account profile.",
};

export default async function ProfilePage() {
  const { name, email, image } = await requireUser();
  return <ProfileForm name={name} email={email} image={image} />;
}
