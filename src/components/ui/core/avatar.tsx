// PURPOSE: Render a shared avatar using a member photo or initials.
// INPUTS/OUTPUTS: A name, optional image, and supported size produce an avatar for the header or account.
// DEPENDS ON: Next.js Image and theme tokens.
// USED BY: The header account menu, member navigation rail, and profile page.
// NOTES: Remote photos load directly in the member's browser. Unsupported image URLs fall back to initials.
import Image from "next/image";

const dimensions = {
  32: "size-8 rounded-full",
  40: "size-10 rounded-ui",
  80: "size-20 rounded-ui text-2xl",
} as const;

export function Avatar({ name, image, size }: { name: string; image?: string | null; size: keyof typeof dimensions }) {
  const photo = image && (/^https:\/\//i.test(image) || /^data:image\/(webp|png);base64,/.test(image)) ? image : undefined;
  if (photo) {
    return <Image src={photo} alt="" width={size} height={size} unoptimized referrerPolicy="no-referrer"
      className={`${dimensions[size]} shrink-0 border border-line object-cover`} />;
  }

  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase() || "M";
  return (
    <span aria-hidden="true"
      className={`${dimensions[size]} grid shrink-0 place-items-center border border-accent-start/20 bg-accent-start/10 font-semibold text-accent`}>
      {initials}
    </span>
  );
}
