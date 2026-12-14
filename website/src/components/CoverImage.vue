<template>
  <img v-if="src && !failed" :src="current" :alt="alt" decoding="async" :loading="eager ? 'eager' : 'lazy'" @error="fallback" />
  <span v-else class="cover-placeholder material-symbols-rounded" aria-hidden="true">article</span>
</template>
<script setup>
import { computed, ref, watch } from "vue";
import { previewImage } from "../utils/presentation";
const props = defineProps({ src: String, alt: { type: String, default: "" }, eager: Boolean, large: Boolean });
const original = ref(false);
const failed = ref(false);
const current = computed(() => (props.large && !original.value ? previewImage(props.src) : props.src));
watch(
  () => props.src,
  () => {
    original.value = false;
    failed.value = false;
  },
);
function fallback() {
  if (current.value !== props.src) original.value = true;
  else failed.value = true;
}
</script>
<style scoped>
img,
.cover-placeholder {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cover-placeholder {
  display: grid;
  place-items: center;
  background: var(--accent-weak);
  color: var(--accent);
  font-size: 28px;
}
</style>
