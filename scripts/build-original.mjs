import { build } from "esbuild";
import { cp, mkdir, readFile, rm, writeFile, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

// Use a distinct document so fixed curtains, window scroll and Tailwind's
// typography behave exactly as they do in the standalone invitation.
const dest = "public/folio";
await rm(dest, { recursive: true, force: true });
await mkdir(dest + "/fonts", { recursive: true });
await cp("original/art", dest + "/art", { recursive: true });
const fonts = {
  Cinzel: [500, 600, 700],
  "Cormorant Garamond": [500, 600, 700, "500-italic"],
  Lato: [400, 700],
  Lora: [400, 500, "400-italic"],
  Montserrat: [400, 500, 600],
  "Noto Serif Devanagari": [500, 600],
  "Great Vibes": [400],
};
let faces = "";
for (const [family, styles] of Object.entries(fonts)) {
  const slug = family.toLowerCase().replaceAll(" ", "-");
  const subset = slug === "noto-serif-devanagari" ? "devanagari" : "latin";
  const folder = "node_modules/@fontsource/" + slug;
  await copyFile(folder + "/LICENSE", dest + "/fonts/" + slug + "-LICENSE.txt");
  for (const spec of styles) {
    const [weight, style = "normal"] = String(spec).split("-");
    const file = [slug, subset, weight, style].join("-") + ".woff2";
    await copyFile(folder + "/files/" + file, dest + "/fonts/" + file);
    faces +=
      '@font-face{font-family:"' +
      family +
      '";font-style:' +
      style +
      ";font-weight:" +
      weight +
      ';font-display:swap;src:url("./fonts/' +
      file +
      '") format("woff2")}\n';
  }
}
const from = resolve("original/original.css");
const result = await postcss([
  tailwind({ base: resolve("original"), optimize: true }),
]).process(await readFile(from, "utf8"), { from });
await writeFile(dest + "/guest.css", faces + result.css);
await build({
  entryPoints: { guest: "original/entry.tsx" },
  bundle: true,
  splitting: true,
  format: "esm",
  outdir: dest,
  chunkNames: "[name]-[hash]",
  jsx: "automatic",
  minify: true,
  target: "es2020",
  define: { "process.env.NODE_ENV": '"production"' },
});
await copyFile("original/guest.html", dest + "/guest.html");
