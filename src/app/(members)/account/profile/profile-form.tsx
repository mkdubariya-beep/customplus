// PURPOSE: Edit the member's display name and photograph using the themed profile controls.
// INPUTS/OUTPUTS: Session details initialize the form. A bounded browser-prepared photo and name go to the profile action.
// DEPENDS ON: React, browser image decoding and canvas, themed Button and TextField, and the member avatar.
// USED BY: /account/profile.
// NOTES: The original photo file stays in the browser. The sign-in address is displayed from the session.
"use client";

import { useActionState, useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/core/button";
import { TextField } from "@/components/ui/core/text";
import { MemberAvatar } from "../member-avatar";
import { updateProfile } from "./profile-actions";

const photoTypes = ["image/jpeg", "image/png", "image/webp"];
const maximumPhotoBytes = 5 * 1024 * 1024;

async function preparePhoto(file: File) {
  const image = await createImageBitmap(file);
  try {
    const size = Math.min(image.width, image.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("A canvas is required to prepare the photo.");
    context.drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 256, 256);
    return canvas.toDataURL("image/webp", 0.85);
  } finally {
    image.close();
  }
}

export function ProfileForm({ name, email, image }: { name: string; email: string; image?: string | null }) {
  const [result, action, pending] = useActionState(updateProfile, {});
  const [displayName, setDisplayName] = useState(name);
  const [photo, setPhoto] = useState<string>();
  const [photoError, setPhotoError] = useState("");
  const [preparingPhoto, setPreparingPhoto] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const activePhoto = photo ?? image;
  const changedPhoto = photo !== undefined && (photo || null) !== (image ?? null);
  const busy = preparingPhoto || pending;

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setPhotoError("");
    if (!photoTypes.includes(file.type) || file.size > maximumPhotoBytes) {
      setPhotoError("Choose a JPG, PNG, or WebP image up to 5 MB.");
      return;
    }

    setPreparingPhoto(true);
    try {
      setPhoto(await preparePhoto(file));
    } catch {
      setPhotoError("This image couldn’t be opened. Choose a different photo.");
    } finally {
      setPreparingPhoto(false);
    }
  }

  return (
    <form action={action} className="grid items-start gap-x-8 gap-y-7 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)]">
      <section aria-labelledby="member-photo-title" className="flex min-w-0 flex-wrap items-start gap-4 md:flex-col">
        <MemberAvatar name={displayName} image={activePhoto} size={80} />
        <div className="min-w-0">
          <h2 id="member-photo-title" className="text-[length:var(--text-h3)] leading-tight">Profile photo</h2>
          <p id="member-photo-requirements" className="mt-1 text-sm text-muted">JPG, PNG, or WebP. Up to 5 MB.</p>
          {changedPhoto && <input type="hidden" name="photo" value={photo} />}
          <input ref={fileInput} type="file" accept={photoTypes.join(",")} aria-label="Select a profile photo"
            hidden disabled={busy} onChange={choosePhoto} />
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
            <Button type="button" variant="outline" disabled={busy} data-profile-photo-picker
              className="border-line [&:hover]:[background:var(--color-surface-raised)] [&:hover]:text-cream"
              aria-describedby="member-photo-requirements" onClick={() => fileInput.current?.click()}>
              {preparingPhoto ? "Preparing photo…" : activePhoto ? "Change photo" : "Choose photo"}
            </Button>
            {activePhoto && (
              <Button type="button" variant="text" className="text-muted" disabled={busy} onClick={(event) => {
                setPhoto("");
                setPhotoError("");
                event.currentTarget.parentElement?.querySelector<HTMLButtonElement>("[data-profile-photo-picker]")?.focus();
              }}>
                Remove photo
              </Button>
            )}
          </div>
          {photoError && <p role="alert" className="mt-2 text-sm text-error">{photoError}</p>}
        </div>
      </section>

      <section aria-labelledby="member-profile-title" className="min-w-0 border-t border-line pt-5 md:border-t-0 md:pt-0">
        <h2 id="member-profile-title" className="text-[length:var(--text-h3)] leading-tight">Profile details</h2>
        <div className="mt-4 grid min-w-0 gap-4 border-t border-line pt-4 [--text-field-background:var(--color-surface)] [--text-field-border:var(--color-line)]">
          <label className="grid gap-1.5">
            <span className="font-medium">Display name</span>
            <TextField name="name" autoComplete="nickname" maxLength={100} value={displayName} required
              onChange={(event) => setDisplayName(event.target.value)} />
          </label>
          <label className="grid gap-1.5">
            <span className="font-medium">Sign-in email</span>
            <TextField type="email" autoComplete="email" value={email} readOnly />
          </label>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button type="submit" disabled={busy}>{pending ? "Saving…" : "Save profile"}</Button>
            {result.message && <p role="status" className="text-sm text-accent">{result.message}</p>}
            {result.error && <p role="alert" className="text-sm text-error">{result.error}</p>}
          </div>
        </div>
      </section>
    </form>
  );
}
