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
  define: {
    MAPS: JSON.stringify(
      Object.fromEntries(
        fs
          .readdirSync("textures")
          .filter((f) => f.endsWith(".webp"))
          .map((f) => [
            f.slice(0, -5),
            "data:image/webp;base64," +
              fs.readFileSync("textures/" + f).toString("base64"),
          ]),
      ),
    ),
    TREE: JSON.stringify(img("tree")),
  },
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
