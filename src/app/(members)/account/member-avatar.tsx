// PURPOSE: Render the real member photo or initials in an account view.
// INPUTS/OUTPUTS: The member name, optional image and size produce a compact or full avatar.
// DEPENDS ON: Next.js Image and theme tokens.
// USED BY: The member navigation rail and profile page.
// NOTES: Remote photos load directly in the member's browser. Unsupported image URLs fall back to initials.
import Image from "next/image";

export function MemberAvatar({ name, image, size }: { name: string; image?: string | null; size: 40 | 80 }) {
  const photo = image && (/^https:\/\//i.test(image) || /^data:image\/(webp|png);base64,/.test(image)) ? image : undefined;
  const dimensions = size === 80 ? "size-20 text-2xl" : "size-10";
  if (photo) {
    return <Image src={photo} alt="" width={size} height={size} unoptimized referrerPolicy="no-referrer"
      className={`${dimensions} shrink-0 rounded-ui border border-line object-cover`} />;
  }

  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase() || "M";
  return (
    <span aria-hidden="true"
      className={`${dimensions} grid shrink-0 place-items-center rounded-ui border border-accent-start/20 bg-accent-start/10 font-semibold text-accent`}>
      {initials}
    </span>
  );
}
