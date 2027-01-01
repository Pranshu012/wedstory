import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { catalogue } from "../lib/catalogue";
const src = (path: string, mime = "image/webp") =>
  "data:" + mime + ";base64," + readFileSync(path).toString("base64");
async function build() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
    });
    mkdirSync("public/share", { recursive: true });
    for (const d of [undefined, ...catalogue]) {
      if (
        process.argv.length > 2 &&
        (!d || !process.argv.slice(2).includes(d.slug))
      )
        continue;
      const image = src(
        "public" +
          (d?.listing?.image ?? d?.thumbnail ?? "/art/baraat-portrait.webp"),
      );
      const font = src(
        "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2",
        "font/woff2",
      );
      const italic = src(
        "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2",
        "font/woff2",
      );
      const logo = src("public/beyondfolio.webp");
      await page.setContent(`<style>
@font-face{font-family:g;src:url(${font})}
@font-face{font-family:g;font-style:italic;src:url(${italic})}
body{margin:0;background:#190e1b;color:#fff6df}
aside{position:absolute;inset:0 0 0 33%;background:center 44% /cover url(${image})}
main{position:absolute;inset:0;background:linear-gradient(90deg,#271326 0%,#271326 33%,#271326d4 42%,transparent 71%);display:flex;justify-content:center;flex-direction:column;padding-left:85px}
main:after{content:"";position:absolute;inset:23px;border:1.5px solid #edc7869c}
small{font:600 20px Arial;letter-spacing:5px;text-transform:uppercase;color:#f4d299}
section{font:102px/.88 g;letter-spacing:-3px;margin:39px 0 35px}
i{color:#f6d6ad}
footer{font:italic 40px g}
b{display:block;letter-spacing:0;color:#d9b16c;font:27px g;margin-bottom:18px}
b:after{content:"";display:inline-block;width:122px;margin:0 0 8px 13px;border-top:1px solid}
.home main{background:linear-gradient(90deg,#faf4e9 34%,#faf4e9e6 43%,transparent 68%);color:#641429}
.home aside{left:38%;background-position:center 38%}
.home section{font-size:84px;line-height:.94;margin:34px 0}
.home i{color:#834d2b}
.home small{color:#784921;font-size:17px;letter-spacing:3.7px}
header{width:285px;height:82px;display:flex;gap:12px;align-items:center;mix-blend-mode:multiply}
header span{width:86px;height:66px;background:url(${logo}) 50% 16%/140px no-repeat}
header em{width:187px;height:46px;background:url(${logo}) 50% 93%/204px no-repeat}
</style>
<body class="${d ? "" : "home"}"><aside></aside><main>${
        d
          ? "<small>Wedding invitation</small><section>You’re<br><i>invited</i></section><b>✦</b><footer></footer>"
          : "<header><span></span><em></em></header><section>Wedding<br>invitations<br><i>that move you.</i></section><small>Design it  ·  Personalise it  ·  Share it</small>"
      }</main></body>`);
      await page.evaluate(async (title) => {
        const f = document.querySelector("footer");
        if (f) f.textContent = title;
        await document.fonts.ready;
      }, d?.name ?? "");
      await page.screenshot({
        path: "public/share/" + (d?.slug ?? "beyondfolio") + ".jpg",
        quality: 88,
      });
    }
  } finally {
    await browser.close();
  }
}
void build();
