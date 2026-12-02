// PURPOSE: Enable compilation of the supplied Tailwind CSS v4 theme.
// INPUTS/OUTPUTS: PostCSS passes the application stylesheet through the Tailwind plugin.
// DEPENDS ON: @tailwindcss/postcss.
// USED BY: Next.js development and build.
// NOTES: The theme declares its tokens and utilities in src/app/globals.css.
export default { plugins: { "@tailwindcss/postcss": {} } };
