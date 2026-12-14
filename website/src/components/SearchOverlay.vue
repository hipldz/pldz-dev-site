<template>
  <div v-if="modelValue" ref="overlay" class="command-overlay" tabindex="-1" @keydown="onPanelKeydown">
    <div class="command-backdrop" @click="close"></div>
    <div class="command-panel" role="dialog" aria-modal="true" aria-label="站内搜索">
      <div class="command-search">
        <label class="command-field">
          <span class="material-symbols-rounded command-field__icon" aria-hidden="true">search</span>
          <input
            ref="inputRef"
            v-model="q"
            type="search"
            class="command-input"
            aria-label="搜文章或页面"
            placeholder="搜文章、专栏或页面…"
            autocomplete="off"
            @input="onInput"
          />
        </label>
        <button class="command-esc" type="button" @click="close" aria-label="关闭搜索"><kbd>Esc</kbd><span>取消</span></button>
      </div>

      <div ref="bodyRef" class="command-body">
        <section v-if="!q.trim()" class="command-section" aria-label="快速前往">
          <div class="command-section__heading">
            <span>快速前往</span>
          </div>
          <div class="command-grid">
            <a
              v-for="(command, index) in quickCommands"
              :key="command.href"
              v-cursor="'GO'"
              :class="['command-card', { 'is-selected': selectedIndex === index }]"
              :href="command.href"
              :target="command.external ? '_blank' : undefined"
              :rel="command.external ? 'noopener noreferrer' : undefined"
              :data-command-index="index"
              @mouseenter="selectedIndex = index"
              @click="close"
            >
              <span class="command-card__icon material-symbols-rounded" aria-hidden="true">{{ command.icon }}</span>
              <span class="command-card__copy">
                <strong>{{ command.label }}</strong>
                <small v-if="command.external">hipldz</small>
              </span>
              <span class="command-card__arrow material-symbols-rounded" aria-hidden="true">{{ command.external ? "north_east" : "arrow_forward" }}</span>
            </a>
          </div>
        </section>

        <section v-else class="command-section" aria-label="搜索结果">
          <div class="command-section__heading">
            <span>搜索结果</span>
            <small v-if="loading">正在加载…</small>
            <small v-else>{{ combinedResults.length }} 条</small>
          </div>

          <div v-if="error" class="command-empty">加载文章失败：{{ error }}</div>
          <div v-else-if="!loading && combinedResults.length === 0" class="command-empty">
            <strong>没找到</strong>
            <small>换个词试试。</small>
          </div>

          <div v-else class="command-results">
            <a
              v-for="(result, index) in combinedResults"
              :key="`${result.type}-${result.key}`"
              v-cursor="'OPEN'"
              :class="['command-result', { 'is-selected': selectedIndex === index }]"
              :href="result.href"
              :target="result.external ? '_blank' : undefined"
              :rel="result.external ? 'noopener noreferrer' : undefined"
              :data-command-index="index"
              @mouseenter="selectedIndex = index"
              @click="close"
            >
              <span class="command-result__icon material-symbols-rounded" aria-hidden="true">{{ result.icon }}</span>
              <span class="command-result__copy">
                <span class="command-result__topline">
                  <strong v-if="result.type === 'command'">{{ result.title }}</strong>
                  <strong v-else v-html="result.title"></strong>
                  <em>{{ result.badge }}</em>
                </span>
                <span v-if="result.type === 'command'" class="command-result__desc">{{ result.description }}</span>
                <span v-else class="command-result__desc" v-html="result.summary"></span>
              </span>
              <span class="command-result__arrow material-symbols-rounded" aria-hidden="true">north_east</span>
            </a>
          </div>
        </section>
      </div>

      <footer class="command-footer" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
        <span><kbd>↵</kbd> 打开</span>

        <span class="command-footer__brand"
          ><kbd>{{ shortcutLabel }}</kbd> 搜索</span
        >
      </footer>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { columnName } from "../utils/presentation";
import SimpleSearch from "../utils/search-engine.js";
import { getAllArticles } from "../utils/apis";

const props = defineProps({
  shortcutLabel: { type: String, default: "Ctrl K" },
  modelValue: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

const q = ref("");
const loading = ref(false);
const loaded = ref(false);
const error = ref("");
const data = ref([]);
const articleResults = ref([]);
const engine = ref(null);
const selectedIndex = ref(0);
const inputRef = ref(null);
const bodyRef = ref(null);

const quickCommands = [
  { label: "首页", description: "回到项目与最近内容", href: "/", icon: "home", keywords: "首页 home 项目" },
  { label: "文章 / 教程", description: "浏览专栏、教程与笔记", href: "/articles", icon: "auto_stories", keywords: "文章 教程 专栏 library" },
  { label: "临时白板", description: "暂存文本、图片与截图", href: "/whiteboard", icon: "note_stack", keywords: "白板 临时 缓存 文本 图片" },
  { label: "Live Demos", description: "直接体验可运行项目", href: "/livedemo", icon: "play_circle", keywords: "demo demos live 演示 项目" },
  { label: "GitHub", description: "查看开源项目与代码", href: "https://github.com/hipldz", icon: "code", keywords: "github 开源 代码", external: true },
];

const normalizedQuery = computed(() => q.value.trim().toLowerCase());
const matchingCommands = computed(() => {
  const text = normalizedQuery.value;
  if (!text) return [];
  return quickCommands
    .filter((item) => `${item.label} ${item.description} ${item.keywords}`.toLowerCase().includes(text))
    .map((item) => ({
      type: "command",
      key: item.href,
      href: item.href,
      external: item.external,
      icon: item.icon,
      title: item.label,
      description: item.description,
      badge: item.external ? "外链" : "页面",
    }));
});

const combinedResults = computed(() => {
  const articles = articleResults.value.slice(0, 7).map(({ item }) => ({
    type: "article",
    key: item.id,
    href: `/article/${item.id}`,
    icon: "article",
    title: highlight(item).title,
    summary: highlight(item).summary,
    badge: columnName(item.category) || "文章",
  }));
  return [...matchingCommands.value, ...articles].slice(0, 9);
});

const selectableCount = computed(() => (normalizedQuery.value ? combinedResults.value.length : quickCommands.length));

function focusInput() {
  nextTick(() => inputRef.value?.focus?.());
}

function close() {
  emit("update:modelValue", false);
}

async function ensureData() {
  if (loaded.value || loading.value) return;
  try {
    loading.value = true;
    error.value = "";
    const res = await getAllArticles();
    data.value = Array.isArray(res) ? res : [];
    engine.value = new SimpleSearch({
      fields: ["title", "summary", "tags", "category"],
      threshold: 0.2,
    }).load(data.value);
    loaded.value = true;
    onInput();
  } catch (e) {
    error.value = e?.message || String(e);
  } finally {
    loading.value = false;
  }
}

function onInput() {
  selectedIndex.value = 0;
  const text = q.value.trim();
  articleResults.value = text && engine.value ? engine.value.search(text) : [];
}

function highlight(item) {
  if (!engine.value) return { title: item.title || "", summary: item.summary || "" };
  return engine.value.highlight(item, q.value || "");
}

function openSelected() {
  const selector = `[data-command-index="${selectedIndex.value}"]`;
  bodyRef.value?.querySelector(selector)?.click();
}

function moveSelection(delta) {
  const count = selectableCount.value;
  if (!count) return;
  selectedIndex.value = (selectedIndex.value + delta + count) % count;
  nextTick(() => {
    bodyRef.value?.querySelector(`[data-command-index="${selectedIndex.value}"]`)?.scrollIntoView?.({ block: "nearest" });
  });
}

function onPanelKeydown(event) {
  if (event.isComposing) return;
  if (event.key === "Escape") {
    event.preventDefault();
    close();
    return;
  }
  if (event.key === "ArrowDown") {
    event.preventDefault();
    moveSelection(1);
    return;
  }
  if (event.key === "ArrowUp") {
    event.preventDefault();
    moveSelection(-1);
    return;
  }
  if (event.key === "Enter" && event.target === inputRef.value) {
    event.preventDefault();
    openSelected();
  }
}

onBeforeUnmount(() => {
  document.documentElement.classList.remove("command-palette-open");
});

watch(
  () => props.modelValue,
  (open) => {
    document.documentElement.classList.toggle("command-palette-open", open);
    if (!open) return;
    q.value = "";
    articleResults.value = [];
    selectedIndex.value = 0;
    focusInput();
    ensureData();
  },
  { immediate: true },
);
</script>

<style scoped>
.command-overlay,
.command-backdrop {
  position: fixed;
  inset: 0;
}
.command-overlay {
  z-index: 10010;
  display: flex;
  justify-content: center;
  align-items: start;
  padding: 14vh 16px 12px;
  color: var(--site-ink);
}
.command-backdrop {
  background: #11224052;
  backdrop-filter: blur(9px);
}
.command-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(640px, 100%);
  min-width: 0;
  max-height: 74dvh;
  overflow: hidden;
  background: var(--app-surface);
  border-radius: 22px;
  border: 1px solid var(--app-border);
  box-shadow:
    0 28px 86px #0b1c3e38,
    0 6px 16px #0b1c3e12;
}
.command-search,
.command-field,
.command-card,
.command-result,
.command-section__heading,
.command-result__topline,
.command-footer,
.command-footer span {
  display: flex;
  align-items: center;
  gap: 14px;
}
.command-search {
  padding: 20px 24px;
  border-bottom: 1px solid var(--app-border);
}
.command-field,
.command-input,
.command-result__copy,
.command-card__copy {
  flex: 1;
  min-width: 0;
}
.command-field__icon {
  font-size: 26px;
  color: var(--site-blue);
}
.command-input,
.command-esc {
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  padding: 0;
}
.command-input {
  font-size: 19px;
  outline: none;
  line-height: 1.6;
}
.command-field .command-input:focus-visible {
  outline: none;
}
.command-search:focus-within {
  border-color: var(--accent-line);
  box-shadow: 0 1px var(--accent-weak);
}
.command-input::placeholder {
  color: var(--app-text-soft);
}
.command-esc {
  cursor: pointer;
  color: var(--app-text-muted);
}
.command-esc span {
  display: none;
}
kbd {
  display: inline-grid;
  place-items: center;
  font: 12px var(--font-mono);
  min-width: 21px;
  height: 22px;
  padding: 0 5px;
  border: 1px solid var(--app-border);
  border-radius: 5px;
  background: var(--app-surface-sunken);
}
.command-body {
  overflow: auto;
  overscroll-behavior: contain;
  padding: 12px;
  scroll-padding: 10px;
}
.command-section__heading {
  padding: 6px 14px 10px;
  font-size: 13px;
  color: var(--app-text-muted);
  justify-content: space-between;
}
.command-card,
.command-result {
  color: inherit;
  padding: 13px 14px;
  text-decoration: none;
  border-radius: 11px;
  min-height: 52px;
}
.command-card__icon,
.command-result__icon {
  font-size: 21px;
  color: var(--app-text-muted);
}
.command-card__arrow,
.command-result__arrow {
  visibility: hidden;
  font-size: 18px;
}
.is-selected,
.command-body a:focus-visible {
  background: var(--accent-weak);
  color: var(--site-blue);
}
.is-selected .material-symbols-rounded {
  color: inherit;
  visibility: visible;
}
strong {
  font-size: 16px;
  font-weight: 550;
}
small,
em {
  font-size: 12px;
  font-style: normal;
  color: var(--app-text-muted);
}
.command-card small {
  margin-left: 10px;
}
.command-result__topline {
  justify-content: space-between;
}
.command-result__topline strong,
em,
.command-result__desc {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
em {
  max-width: 32%;
  flex-shrink: 0;
}
.command-result__desc {
  display: block;
  color: var(--app-text-muted);
  font-size: 13px;
  margin-top: 5px;
}
:deep(mark) {
  color: var(--site-blue);
  background: var(--accent-weak);
  font-weight: 650;
}
.command-empty {
  display: grid;
  text-align: center;
  gap: 8px;
  padding: 55px 12px;
  overflow-wrap: anywhere;
}
.command-footer {
  border-top: 1px solid var(--app-border);
  padding: 13px 25px;
  gap: 22px;
  color: var(--app-text-muted);
  font-size: 12px;
}
.command-footer span {
  gap: 6px;
}
.command-footer__brand {
  margin-left: auto;
}
@media (max-width: 650px), (max-height: 520px) {
  .command-overlay {
    padding: max(12px, env(safe-area-inset-top)) 10px 10px;
  }
  .command-panel {
    max-height: calc(100dvh - 30px - env(safe-area-inset-top));
    border-radius: 17px;
  }
  .command-search {
    padding: 13px 14px;
    gap: 6px;
  }
  .command-field,
  .command-card,
  .command-result {
    gap: 9px;
  }
  .command-input {
    font-size: 16px;
  }
  .command-esc kbd,
  .command-footer,
  .command-result__arrow {
    display: none;
  }
  .command-esc span {
    display: block;
    font-size: 14px;
    color: var(--site-blue);
  }
  .command-body {
    padding: 8px;
  }
  .command-result {
    padding: 12px 8px;
  }
}
</style>
