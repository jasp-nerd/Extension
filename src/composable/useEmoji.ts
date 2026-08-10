import { inject, reactive } from "vue";
import { SITE_ASSETS_URL } from "@/common/Constant";

export interface Emoji {
	codes: string;
	char: string;
	name: string;
	category: string;
	group: string;
	subgroup: string;
	emote: SevenTV.ActiveEmote;
}

const emojiByName = new Map<string, Emoji>();
const emojiByCode = new Map<string, Emoji>();

const cached = [] as Emoji[];
export async function loadEmojiList() {
	if (cached.length) return cached;

	const assetsBase = inject(SITE_ASSETS_URL, "");
	const data = (await (await fetch(assetsBase + "/emoji/emoji.json")).json().catch(() => void 0)) as Emoji[];

	for (const e of data) {
		const emoji = e as Emoji;

		emoji.emote = {
			id: emoji.codes,
			name: emoji.name,
			unicode: emoji.char,
			provider: "EMOJI",
			flags: 0,
		} as SevenTV.ActiveEmote;

		emojiByName.set(emoji.name, emoji);
		emojiByCode.set(emoji.char, emoji);
	}

	cached.push(...data);
}

export function useEmoji() {
	return reactive({
		emojiList: cached,
		emojiByCode,
		emojiByName,
	});
}

// Lazy emoji vector injection: spritesheet blocks are only fetched and
// inserted into the DOM once an emoji from that block actually renders,
// instead of injecting all ~9MB of SVG into every page up front.
let blockMap: Promise<Map<string, number>> | null = null;
const blockPromises = new Map<number, Promise<void>>();

function getEmojiContainer(): HTMLElement {
	let container = document.getElementById("seventv-emoji-container");
	if (!container) {
		container = document.createElement("div");
		container.id = "seventv-emoji-container";
		container.style.display = "none";
		container.style.position = "fixed";
		container.style.top = "-1px";
		container.style.left = "-1px";
		document.head.appendChild(container);
	}
	return container;
}

export function ensureEmojiVector(id: string, assetsBase: string): Promise<void> {
	if (!blockMap) {
		blockMap = fetch(assetsBase + "/emoji/emoji-map.json")
			.then((res) => res.json())
			.then((blocks: string[][]) => {
				const m = new Map<string, number>();
				blocks.forEach((ids, i) => ids.forEach((x) => m.set(x, i)));
				return m;
			});
	}

	return blockMap.then((m) => {
		const block = m.get(id);
		if (block === undefined) return;

		let p = blockPromises.get(block);
		if (!p) {
			p = fetch(`${assetsBase}/emoji/emojis${block}.svg`)
				.then((res) => res.text())
				.then((data) => {
					const element = document.createElement("div");
					element.id = "emojis" + block;
					element.innerHTML = data;
					getEmojiContainer().appendChild(element);
				});
			blockPromises.set(block, p);
		}
		return p;
	});
}
