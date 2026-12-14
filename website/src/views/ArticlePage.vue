<template>
  <MobileDrawer v-model="isMobileMenuOpen" subtitle="文章目录" :show-nav-placeholder="false">
    <ChapterBlock :headings="headings" :progress="progress" :active-id="activeId" @navigate="closeMobileMenu" />
  </MobileDrawer>

  <!-- 顶部导航栏 -->
  <HeaderBar :scroll="true" @toggle-mobile-menu="toggleMobileMenu"></HeaderBar>

  <div class="publication">
    <div class="reading-line" aria-hidden="true" :style="{ transform: 'scaleX(' + progress / 100 + ')' }"></div>
    <div :class="['article-layout', { 'is-catalog-hidden': !isCatalogVisible }]" id="article-main-container">
      <main class="content article-shell">
        <div v-if="readError" class="article-header card-surface" role="alert">
          <h1 class="article-title">{{ readError }}</h1>
          <p>{{ isShared ? "请联系文章作者获取新的分享链接。" : "请稍后重试。" }}</p>
        </div>
        <header v-else class="article-header card-surface">
          <div class="article-topline">
            <a v-if="!isDraft && article.meta.category" class="article-kicker" :href="'/articles/' + encodeURIComponent(article.meta.category)">
              <span class="material-symbols-rounded" aria-hidden="true">arrow_back</span>{{ columnName(article.meta.category) }}</a
            >
            <span v-else class="article-kicker">{{ columnName(article.meta.category) }}</span>
          </div>
          <div v-if="isDraft" class="draft-preview-notice">
            <span>{{ isShared ? "草稿 · 临时分享" : "草稿 · 仅管理员可见" }}</span>
            <span v-if="isShared && expiresAt">有效至 {{ new Date(expiresAt).toLocaleString() }}</span>
            <a v-if="!isShared || store.state.authState.isadmin" href="/admin/drafts">返回草稿列表</a>
          </div>
          <h1 class="article-title">{{ article.meta.title }}</h1>
          <div class="article-meta">
            <time class="article-meta-item" :datetime="article.meta.date">{{ article.meta.date }}</time>
            <span v-if="!isDraft">{{ article.views }} 次阅读</span>
            <span v-if="headings.length">{{ headings.length }} 个章节</span>
          </div>
          <div v-if="article.meta.tags?.length" class="article-tags" aria-label="文章标签">
            <span v-for="tag in article.meta.tags.slice(0, 5)" :key="tag">{{ tag }}</span>
          </div>
        </header>

        <div v-if="!readError" class="article-content card-surface" @click="onArticleContentClick">
          <article
            ref="readingBody"
            class="markdown-body"
            :class="{ 'same-title': headings[0]?.depth === 1 && headings[0]?.text === article.meta.title }"
            v-html="renderedHtml"
          ></article>
        </div>
        <div v-if="!isDraft" class="next-previous-article card-surface">
          <span>其他文章</span>
          <PrevNext :id="article.id" :category="article.meta.category"></PrevNext>
        </div>
        <div v-if="!isDraft" class="comments-content card-surface">
          <span> 留言 </span>
          <CommentForm :article-id="article.id"></CommentForm>
        </div>
      </main>

      <aside id="article-catalog" v-show="isCatalogVisible" class="sidebar sidebar-sticky">
        <div class="sidebar-item sidebar-card sidebar-article-chapter">
          <ChapterBlock :headings="headings" :progress="progress" :active-id="activeId" @navigate="closeMobileMenu" />
        </div>
      </aside>
    </div>

    <div class="fab-container" aria-label="文章快捷操作">
      <div class="fab-actions">
        <button v-if="headings.length" class="mobile-catalog" type="button" :aria-expanded="isMobileMenuOpen" @click="toggleMobileMenu">
          <span class="material-symbols-rounded" aria-hidden="true">notes</span>目录
        </button>
        <span class="mobile-progress">已读 {{ progress }}%</span>
        <button
          v-if="headings.length"
          class="fab-item fab-scroll fab-catalog"
          type="button"
          :aria-expanded="isCatalogVisible"
          aria-controls="article-catalog"
          :title="isCatalogVisible ? '关闭文章目录' : '显示文章目录'"
          :aria-label="isCatalogVisible ? '关闭文章目录' : '显示文章目录'"
          @click="toggleCatalog"
        >
          <span class="material-symbols-rounded" aria-hidden="true">notes</span>
        </button>
        <button class="fab-item fab-scroll" type="button" @click="onToTop" id="to-top" title="回到顶部" aria-label="回到顶部">
          <span class="fab-direction" aria-hidden="true">↑</span>
        </button>
        <button class="fab-item fab-scroll" type="button" @click="onToBottom" id="to-bottom" title="前往底部" aria-label="前往底部">
          <span class="fab-direction" aria-hidden="true">↓</span>
        </button>
        <button
          v-show="article.meta.csdn"
          class="fab-item fab-brand fab-external"
          type="button"
          id="to-csdn"
          @click="onGotoLink(article.meta.csdn)"
          title="CSDN"
          aria-label="打开 CSDN"
        >
          <span class="fab-external__letter" aria-hidden="true">C</span>
        </button>
        <button
          v-show="article.meta.juejin"
          class="fab-item fab-brand fab-external"
          type="button"
          id="to-juejin"
          @click="onGotoLink(article.meta.juejin)"
          title="掘金"
          aria-label="打开掘金"
        >
          <span class="fab-external__letter" aria-hidden="true">J</span>
        </button>
        <button
          v-show="article.meta.github"
          class="fab-item fab-brand fab-external"
          type="button"
          id="to-github"
          @click="onGotoLink(article.meta.github)"
          title="GitHub"
          aria-label="打开 GitHub"
        >
          <span class="fab-external__letter" aria-hidden="true">G</span>
        </button>
        <button
          v-show="article.meta.gitee"
          class="fab-item fab-brand fab-external"
          type="button"
          id="to-gitee"
          @click="onGotoLink(article.meta.gitee)"
          title="Gitee"
          aria-label="打开 Gitee"
        >
          <span class="fab-external__letter" aria-hidden="true">G</span>
        </button>
      </div>
    </div>

    <ArticleImageLightbox v-model="isLightboxOpen" :images="articleImages" :initial-index="lightboxInitialIndex" />

    <!-- 底部的信息栏 -->
    <FooterBar class="reader-footer" />
  </div>
</template>

<script setup>
import "highlight.js/styles/github-dark.css";

import { columnName } from "../utils/presentation";
import HeaderBar from "../components/HeaderBar.vue";
import FooterBar from "../components/FooterBar.vue";
import MobileDrawer from "../components/MobileDrawer.vue";

import ChapterBlock from "../components/article-page/ChapterBlock.vue";
import ArticleImageLightbox from "../components/article-page/ArticleImageLightbox.vue";
import PrevNext from "../components/article-page/PrevNext.vue";
import CommentForm from "../components/article-page/CommentForm.vue";

import { onActivated, onDeactivated, onBeforeUnmount, onMounted, computed, ref, watch } from "vue";
import { useStore } from "vuex";
import { useArticleReader } from "../utils/use-article-reader.js";
import { renderMarkdown } from "../utils/markdown.js";
import { refreshAnalyticsBindings, trackArticleView } from "../utils/analytics";

const props = defineProps({
  id: {
    type: String,
    required: true,
    default: "",
  },
  mode: { type: String, default: "published", validator: (value) => ["published", "draft", "shared"].includes(value) },
  shareToken: { type: String, default: "" },
});

const store = useStore();
const { article, error: readError, expiresAt, isDraft, isShared } = useArticleReader(props);

const isMobileMenuOpen = ref(false);
const isCatalogVisible = ref(true);
const isLightboxOpen = ref(false);
const lightboxInitialIndex = ref(0);

const markdown = computed(() => renderMarkdown(article.value.content || ""));
const renderedHtml = computed(() => markdown.value.html);
const headings = computed(() => markdown.value.headings);
const articleImages = computed(() => markdown.value.images);

const readingBody = ref(null);
const progress = ref(0);
const activeId = ref("");
let frame = 0;
let observer;

function measureReading() {
  frame = 0;
  const body = readingBody.value;
  if (!body || !body.isConnected) return;
  const { top, height } = body.getBoundingClientRect();
  const end = window.scrollY + top + height - window.innerHeight;
  progress.value = end > 0 ? Math.max(0, Math.min(100, Math.floor((100 * window.scrollY) / end))) : height > 0 ? 100 : 0;
  let current = "";
  for (const heading of headings.value) {
    const el = document.getElementById(heading.id);
    if (!el || !el.getClientRects().length) continue;
    if (el.getBoundingClientRect().top > 135) break;
    current = heading.id;
  }
  activeId.value = current;
}

function scheduleMeasure() {
  if (!frame) frame = requestAnimationFrame(measureReading);
}
function startReading() {
  window.addEventListener("scroll", scheduleMeasure, { passive: true });
  window.addEventListener("resize", scheduleMeasure);
  if (!observer && typeof ResizeObserver !== "undefined") observer = new ResizeObserver(scheduleMeasure);
  if (readingBody.value) observer?.observe(readingBody.value);
  scheduleMeasure();
}
function stopReading() {
  window.removeEventListener("scroll", scheduleMeasure);
  window.removeEventListener("resize", scheduleMeasure);
  observer?.disconnect();
  cancelAnimationFrame(frame);
  frame = 0;
}
watch(readingBody, (body, previous) => {
  if (previous) observer?.unobserve(previous);
  if (body) observer?.observe(body);
  scheduleMeasure();
});
watch(headings, scheduleMeasure, { flush: "post" });
onMounted(startReading);
onActivated(startReading);
onDeactivated(stopReading);
onBeforeUnmount(stopReading);

function closeMobileMenu() {
  isMobileMenuOpen.value = false;
}

function toggleMobileMenu() {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
}

function toggleCatalog() {
  isCatalogVisible.value = !isCatalogVisible.value;
  try {
    localStorage.setItem("article-catalog-visible", String(isCatalogVisible.value));
  } catch {
    // Storage can be unavailable in privacy-restricted browser contexts.
  }
}

/**
 * 滚动到页面顶部
 * @returns {void}
 */
function onToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * 滚动到页面底部
 * @returns {void}
 */
function onToBottom() {
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
}

function onGotoLink(url) {
  window.open(url, "_blank");
}

async function copyCode(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

function closeImageLightbox() {
  isLightboxOpen.value = false;
}

async function onArticleContentClick(event) {
  const imageLink = event.target?.closest(".markdown-image-link");
  if (imageLink) {
    event.preventDefault();
    const index = Number.parseInt(imageLink.dataset.imageIndex || "0", 10);
    lightboxInitialIndex.value = Number.isInteger(index) ? index : 0;
    isLightboxOpen.value = true;
    return;
  }

  const button = event.target?.closest(".code-block__copy");
  if (!button) return;

  const encodedCode = button.dataset.code || "";
  const text = decodeURIComponent(encodedCode);
  const initialText = button.textContent || "复制";

  try {
    await copyCode(text);
    button.textContent = "已复制";
  } catch {
    button.textContent = "失败";
  }

  window.setTimeout(() => {
    button.textContent = initialText;
  }, 1500);
}

function handleResize() {
  if (window.innerWidth > 768) {
    closeMobileMenu();
  }
}

onMounted(() => {
  try {
    const savedCatalogState = localStorage.getItem("article-catalog-visible");
    if (savedCatalogState !== null) isCatalogVisible.value = savedCatalogState === "true";
  } catch {
    // Keep the default when storage is unavailable.
  }
  window.addEventListener("resize", handleResize, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
});
onDeactivated(() => {
  closeImageLightbox();
  window.removeEventListener("resize", handleResize);
});
onActivated(() => {
  window.addEventListener("resize", handleResize, { passive: true });
});

watch(
  article,
  (document) => {
    closeImageLightbox();
    if (!document.id) return;
    if (!isDraft.value) trackArticleView({ articleId: document.id, articleTitle: document.meta?.title || document.id });
    refreshAnalyticsBindings();
  },
  { flush: "post" },
);
</script>

<style scoped>
.draft-preview-notice {
  margin-bottom: 18px;
  padding: 10px 14px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border: 1px solid var(--accent-line);
  border-radius: 10px;
  background: var(--accent-weak);
  color: var(--accent);
  font-size: 11px;
  font-weight: 650;
}
.draft-preview-notice a {
  color: inherit;
  text-underline-offset: 3px;
}

.markdown-body {
  color: var(--app-text);
  font-size: 17px;
  line-height: 1.92;
  word-break: break-word;
  max-width: 100%;
}

.markdown-body :deep(*) {
  box-sizing: border-box;
}

.markdown-body :deep(> *:first-child) {
  margin-top: 0;
}

.markdown-body :deep(> *:last-child) {
  margin-bottom: 0;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4),
.markdown-body :deep(h5),
.markdown-body :deep(h6) {
  color: var(--app-text);
  line-height: 1.4;
  letter-spacing: -0.015em;
  font-weight: 600;
  margin-top: 2.25em;
  margin-bottom: 0.9em;
  scroll-margin-top: 96px;
}

.markdown-body :deep(h1) {
  font-family: var(--font-display);
  font-size: clamp(28px, 3vw, 38px);
}

.markdown-body :deep(h2) {
  font-size: clamp(22px, 2.2vw, 28px);
  padding-bottom: 0;
  border-bottom: 0;
}

.markdown-body :deep(h3) {
  font-size: 1.5rem;
}

.markdown-body :deep(h4) {
  font-size: 1.22rem;
}

.markdown-body :deep(p),
.markdown-body :deep(ul),
.markdown-body :deep(ol),
.markdown-body :deep(blockquote),
.markdown-body :deep(table),
.markdown-body :deep(pre) {
  margin: 1em 0;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  padding-left: 1.4em;
}

.markdown-body :deep(li + li) {
  margin-top: 0.4em;
}

.markdown-body :deep(a) {
  color: var(--app-blue);
  text-decoration: none;
}

.markdown-body :deep(a:hover) {
  text-decoration: underline;
}

.markdown-body :deep(code) {
  padding: 0.16em 0.42em;
  border-radius: var(--app-radius-sm);
  background: var(--accent-weak);
  color: var(--accent-hover);
  font-size: 0.92em;
  font-family: var(--font-mono);
}

.markdown-body :deep(pre) {
  padding: 22px 24px;
  max-height: 480px;
  line-height: 1.7;
  border-radius: var(--app-radius-lg);
  background: #192336;
  color: #e8eaed;
  overflow: auto;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.06);
}

.markdown-body :deep(pre code) {
  padding: 0;
  background: transparent;
  color: inherit;
}

.markdown-body :deep(.code-block) {
  margin: 1.2em 0;
  max-width: 100%;
  border-radius: var(--app-radius-lg);
  overflow: hidden;
  background: #192336;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.06);
}

.markdown-body :deep(.code-block__header) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  background: #222f46;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.markdown-body :deep(.code-block__lang) {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #bdc1c6;
}

.markdown-body :deep(.code-block__copy) {
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 6px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.08);
  color: #e8eaed;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    color 0.2s ease;
}

.markdown-body :deep(.code-block__copy:hover) {
  border-color: rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}

.markdown-body :deep(.code-block pre) {
  margin: 0;
  padding: 18px 20px 20px;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.markdown-body :deep(.code-block .hljs) {
  display: block;
  overflow-x: auto;
  padding: 0;
  background: transparent;
}

.markdown-body :deep(.code-block ::selection),
.markdown-body :deep(> pre ::selection) {
  background: color-mix(in srgb, var(--accent) 38%, #ffffff);
  color: #17233a;
  text-shadow: none;
}

.markdown-body :deep(blockquote) {
  padding: 10px 22px;
  border-left: 3px solid var(--brand-support);
  border-radius: 0 12px 12px 0;
  background: var(--brand-support-tint);
  color: var(--app-text-muted);
}

.markdown-body :deep(hr) {
  border: none;
  height: 1px;
  background: var(--app-border);
  margin: 2em 0;
}

.markdown-body :deep(.markdown-image-link) {
  position: relative;
  display: block;
  width: fit-content;
  max-width: 100%;
  margin: 1.7em auto;
  border-radius: 18px;
  cursor: zoom-in;
  outline: none;
}

.markdown-body :deep(.markdown-image-link::after) {
  content: "查看原图";
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 11px;
  border: 1px solid color-mix(in srgb, var(--app-border) 72%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--app-surface) 86%, transparent);
  color: var(--app-text);
  box-shadow: var(--app-shadow-sm);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  font-family: var(--font-ui);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  opacity: 0;
  transform: translateY(5px);
  transition:
    opacity 180ms ease,
    transform 180ms ease;
  pointer-events: none;
}

.markdown-body :deep(.markdown-image-link:hover::after),
.markdown-body :deep(.markdown-image-link:focus-visible::after) {
  opacity: 1;
  transform: translateY(0);
}

.markdown-body :deep(.markdown-image-link:focus-visible) {
  box-shadow: 0 0 0 3px var(--brand-tint);
}

.markdown-body :deep(img) {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 0;
  border-radius: 18px;
  box-shadow: none;
  transition:
    transform 220ms cubic-bezier(0.2, 0.75, 0.25, 1),
    filter 220ms ease;
}

@media (hover: hover) and (pointer: fine) {
  .markdown-body :deep(.markdown-image-link:hover img) {
    transform: scale(1.006);
    filter: saturate(1.02) contrast(1.01);
  }
}

.markdown-body :deep(table) {
  width: fit-content;
  display: block;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
  border-radius: var(--app-radius-md);
  border: 1px solid var(--app-border);
}

.markdown-body :deep(thead) {
  background: var(--app-surface-sunken);
}

.markdown-body :deep(th),
.markdown-body :deep(td) {
  padding: 12px 14px;
  border-bottom: 1px solid var(--app-border);
  text-align: left;
}

.markdown-body :deep(tr:last-child td) {
  border-bottom: none;
}

.reading-line {
  position: fixed;
  inset: 0 0 auto;
  height: 3px;
  transform-origin: left;
  background: var(--site-blue);
  z-index: 1100;
  pointer-events: none;
}
.article-layout {
  width: min(1180px, 100% - 2 * var(--app-page-gutter));
  margin: auto;
  display: flex;
  align-items: flex-start;
  gap: clamp(30px, 5vw, 78px);
  justify-content: center;
  padding: 116px 35px 50px 12px;
  min-height: 85vh;
}
.sidebar {
  flex: 0 0 clamp(180px, 19vw, 244px);
  position: sticky;
  top: 108px;
  min-width: 0;
  padding-top: 7px;
}
.article-shell {
  flex: 1;
  min-width: 0;
  max-width: 756px;
  color: var(--site-ink);
}
.is-catalog-hidden {
  padding-inline: 0;
}
.article-header {
  padding-bottom: 25px;
  border-bottom: 1px solid var(--app-border-strong);
  margin-bottom: 30px;
}
.article-topline,
.article-kicker,
.article-meta,
.article-tags {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.article-topline {
  justify-content: space-between;
  margin-bottom: 18px;
}
.article-kicker {
  color: var(--site-blue);
  font-weight: 600;
  gap: 6px;
  font-size: 15px;
  text-decoration: none;
}

.article-title {
  font-family: var(--font-display);
  font-size: clamp(35px, 3.7vw, 52px);
  font-weight: 710;
  line-height: 1.3;
  letter-spacing: -0.04em;
  margin: 0 0 18px;
  overflow-wrap: anywhere;
}
.article-meta {
  color: var(--app-text-muted);
  font-size: 14px;
}
.article-meta > * + *::before {
  content: "·";
  margin-right: 12px;
}
.article-tags {
  gap: 6px 16px;
  margin-top: 14px;
  font-size: 13px;
  color: var(--app-text-muted);
  overflow-wrap: anywhere;
}
.article-tags span::before {
  content: "#";
  margin-right: 3px;
}
.markdown-body.same-title :deep(> h1:first-child) {
  display: none;
}
.markdown-body :deep(iframe) {
  max-width: 100%;
  background: var(--app-surface-sunken);
  border-radius: 14px;
}
.markdown-body :deep(h2) {
  font-family: var(--font-display);
  font-weight: 700;
  line-height: 1.25;
}
.markdown-body :deep(h3) {
  font-size: 1.24em;
}
.markdown-body :deep(.code-block) {
  margin-block: 1.8em;
  border-radius: 15px;
  box-shadow: var(--app-shadow-sm);
}
.markdown-body :deep(.code-block__lang) {
  display: flex;
  align-items: center;
  gap: 12px;
  font: 600 12px var(--font-mono);
  color: #bfcef0;
}
.markdown-body :deep(.code-block__lang)::before {
  content: ">_";
  color: #91b5ff;
}
.markdown-body :deep(.code-block__copy) {
  min-height: 32px;
}
.markdown-body :deep(.code-block pre code) {
  font: 14px/1.75 var(--font-mono);
}
.markdown-body :deep(blockquote > :first-child) {
  margin-top: 0;
}
.markdown-body :deep(blockquote > :last-child) {
  margin-bottom: 0;
}
.next-previous-article,
.comments-content {
  margin-top: 40px;
  border-top: 1px solid var(--app-border-strong);
  padding-top: 24px;
}
.next-previous-article > span,
.comments-content > span {
  display: block;
  font-size: 21px;
  font-weight: 650;
  margin-bottom: 18px;
}
.mobile-catalog,
.mobile-progress {
  display: none;
}
.fab-container {
  position: fixed;
  right: 14px;
  bottom: 10vh;
  z-index: 8;
}
.fab-actions {
  display: grid;
  gap: 7px;
}
.fab-item {
  width: 40px;
  height: 40px;
  cursor: pointer;
  display: grid;
  place-items: center;
  color: var(--site-ink);
  font-size: 18px;
  border: 1px solid var(--app-border);
  border-radius: 13px;
  background: var(--app-surface-glass);
  box-shadow: var(--app-shadow-sm);
}
.fab-brand {
  font-size: 15px;
  font-weight: 700;
}
.fab-item:hover,
.fab-catalog[aria-expanded="true"] {
  background: var(--accent-weak);
  color: var(--site-blue);
}
@media (max-width: 700px), (max-width: 840px) and (pointer: coarse) {
  .article-layout {
    padding: 83px 0 30px;
    display: block;
  }
  .article-shell {
    margin: auto;
  }
  .sidebar,
  .fab-catalog,
  .fab-brand {
    display: none;
  }
  .article-title {
    font-size: clamp(28px, 8vw, 36px);
    margin-bottom: 12px;
  }
  .article-header {
    margin-bottom: 20px;
    padding-bottom: 18px;
  }
  .article-meta,
  .article-tags {
    font-size: 12px;
    gap: 6px 10px;
  }
  .article-meta > * + *::before {
    margin-right: 10px;
  }
  .markdown-body {
    font-size: 16px;
    line-height: 1.86;
  }
  .markdown-body :deep(.code-block pre) {
    padding: 14px;
  }
  .markdown-body :deep(.code-block pre code) {
    font-size: 13px;
  }
  .fab-container {
    inset: auto 0 0;
    background: var(--app-surface);
    border-top: 1px solid var(--app-border);
    padding: 2px var(--app-page-gutter) calc(2px + env(safe-area-inset-bottom));
  }
  .fab-actions {
    display: flex;
    align-items: center;
  }
  .mobile-catalog,
  .fab-item {
    border: none;
    background: none;
    box-shadow: none;
    color: var(--site-ink);
    height: 44px;
    width: 44px;
  }
  .mobile-catalog {
    display: flex;
    width: auto;
    gap: 6px;
    align-items: center;
    padding: 0;
    font-size: 15px;
  }
  .mobile-catalog span {
    font-size: 20px;
    color: var(--site-blue);
  }
  .mobile-progress {
    display: block;
    color: var(--app-text-muted);
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    margin-left: auto;
  }
  .reader-footer {
    margin-bottom: calc(52px + env(safe-area-inset-bottom));
  }
}
</style>
