import { build } from "esbuild";
import fs from "node:fs";
const img = (name) =>
  "data:image/png;base64," + fs.readFileSync(name + ".png").toString("base64");
const js = await build({
  entryPoints: ["game.js"],
  bundle: true,
  tsconfigRaw: { compilerOptions: { alwaysStrict: true } },
  minify: true,
  write: false,
  define: { TREE: JSON.stringify(img("tree")) },
});
fs.writeFileSync(
  "index.html",
  fs
    .readFileSync("template.html", "utf8")
    .replace("cover.png", img("cover"))
    .replace(
      '<script type="module" src="game.js"></script>',
      () =>
        "<script>/*" +
        fs.readFileSync("THREE-LICENSE.txt", "utf8") +
        "*/" +
        js.outputFiles[0].text +
        "</script>",
    ),
);
