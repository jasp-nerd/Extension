// Generates public/assets/emoji/emoji-map.json — an array of 11 arrays,
// where entry N lists the emoji vector IDs contained in emojisN.svg.
// Used by the site app to lazily inject only the spritesheet blocks
// that are actually needed, instead of all ~6MB of SVG at once.
import { readFileSync, readdirSync, writeFileSync } from "fs";
import { join } from "path";

const dir = join(import.meta.dirname, "..", "public", "assets", "emoji");
const blocks = [];

const files = readdirSync(dir)
	.filter((f) => /^emojis\d+\.svg$/.test(f))
	.sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));

for (const file of files) {
	const index = parseInt(file.match(/\d+/)[0]);
	const svg = readFileSync(join(dir, file), "utf8");
	blocks[index] = [...svg.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
}

writeFileSync(join(dir, "emoji-map.json"), JSON.stringify(blocks));
console.log(
	`emoji-map.json written: ${blocks.length} blocks, ${blocks.reduce((n, b) => n + b.length, 0)} ids`,
);
