<template>
  <div class="catalog-card">
    <div class="catalog-card-header">
      <strong>文章目录</strong>
      <span class="progress">{{ progress }}%</span>
    </div>

    <div class="meter" aria-hidden="true"><span :style="{ width: progress + '%' }"></span></div>
    <div ref="catalog" class="catalog-content">
      <div v-if="props.headings.length" class="catalog-list">
        <button
          v-for="item in props.headings"
          :key="item.id"
          type="button"
          :class="['catalog-link', `catalog-link--depth-${item.depth}`, { 'is-active': activeId === item.id }]"
          :aria-current="activeId === item.id ? 'location' : undefined"
          @click="scrollToHeading(item.id)"
        >
          {{ item.text }}
        </button>
      </div>
      <div v-else class="catalog-empty">还没有目录</div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
const catalog = ref(null);
const props = defineProps({ headings: { type: Array, default: () => [] }, progress: Number, activeId: String });
const emit = defineEmits(["navigate"]);
watch(
  () => props.activeId,
  () => {
    const list = catalog.value;
    const active = list?.querySelector(".is-active");
    if (!active || !list.clientHeight || list.scrollHeight <= list.clientHeight) return;
    const delta = active.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (delta < 0 || delta + active.offsetHeight > list.clientHeight) list.scrollTop += delta - list.clientHeight / 3;
  },
  { flush: "post" },
);
function scrollToHeading(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const target = el.getClientRects().length ? el : document.querySelector(".article-title");
  emit("navigate");
  window.scrollTo({
    top: target ? target.getBoundingClientRect().top + window.scrollY - 96 : 0,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}
</script>
<style scoped>
.catalog-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  color: var(--site-ink);
}
.progress {
  font: 600 13px var(--font-mono);
  color: var(--site-blue);
}
.meter {
  height: 3px;
  margin: 14px 0 18px;
  border-radius: 3px;
  background: var(--app-border);
}
.meter span {
  display: block;
  background: var(--site-blue);
  height: 100%;
}
.catalog-content {
  max-height: calc(100dvh - 204px);
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--app-border-strong) transparent;
}
.catalog-list {
  border-left: 1px solid var(--app-border-strong);
  margin-left: 1px;
}
.catalog-link {
  border: none;
  background: none;
  display: block;
  width: 100%;
  padding: 7px 8px 7px 14px;
  text-align: left;
  font-size: 14px;
  line-height: 1.55;
  font-weight: 580;
  color: var(--site-ink);
  cursor: pointer;
  overflow-wrap: anywhere;
}
.catalog-link--depth-3,
.catalog-link--depth-4,
.catalog-link--depth-5,
.catalog-link--depth-6 {
  font-weight: 440;
  color: var(--app-text-muted);
  padding-left: 25px;
  font-size: 13px;
}
.catalog-link--depth-4,
.catalog-link--depth-5,
.catalog-link--depth-6 {
  padding-left: 34px;
}
.catalog-link.is-active,
.catalog-link:hover {
  background: var(--accent-weak);
  color: var(--site-blue);
  border-radius: 0 9px 9px 0;
}
.catalog-link.is-active {
  box-shadow: inset 3px 0 var(--site-blue);
  font-weight: 650;
}
.catalog-link:focus-visible {
  outline-offset: -2px;
}
.catalog-empty {
  color: var(--app-text-muted);
  font-size: 14px;
}
@media (max-width: 700px), (max-width: 840px) and (pointer: coarse) {
  .catalog-content {
    max-height: none;
  }
  .catalog-link {
    min-height: 44px;
  }
}
</style>
