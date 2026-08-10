<template>
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">
		<use v-if="ready" :xlink:href="'#' + id" />
	</svg>
</template>

<script setup lang="ts">
import { inject, ref, watch } from "vue";
import { SITE_ASSETS_URL } from "@/common/Constant";
import { ensureEmojiVector } from "@/composable/useEmoji";

const props = defineProps<{
	id: string;
}>();

const assetsBase = inject(SITE_ASSETS_URL, "");
const ready = ref(false);

watch(
	() => props.id,
	(id) => {
		ready.value = false;
		ensureEmojiVector(id, assetsBase).then(() => {
			if (props.id === id) ready.value = true;
		});
	},
	{ immediate: true },
);
</script>
