<template>
  <MobileDrawer v-model="isMobileMenuOpen">
    <p>{{ pageTitle }}</p>
  </MobileDrawer>

  <HeaderBar :route-name="'教程'" :scroll="true" @toggle-mobile-menu="onToggleMobileMenu" />

  <div class="publication">
    <main class="archive">
      <header class="masthead">
        <div>
          <a v-if="isSeriesView" class="back-link" href="/articles"><span class="material-symbols-rounded" aria-hidden="true">arrow_back</span>全部专栏</a>
          <h1>
            <svg v-if="!isSeriesView" viewBox="0 0 56 52" aria-hidden="true">
              <path
                d="M2 9c11 0 19 3 24 9v31C18 43 9 41 2 41zm52 0C43 9 35 12 30 18v31c8-6 17-8 24-8zM10 1c9 1 14 5 18 12C21 7 15 6 10 5zM46 1c-9 1-14 5-18 12 7-6 13-7 18-8z"
              /></svg
            >{{ pageTitle }}
          </h1>
        </div>
        <div class="archive-controls">
          <span class="count">{{ sortedArticles.length }} {{ isSeriesView ? "篇文章" : "个专栏" }}</span>
          <div class="toolbar" role="group" aria-label="排序">
            <button
              v-for="option in sortOptions"
              :key="option.value"
              :class="['sort-chip', { active: sortBy === option.value }]"
              :aria-pressed="sortBy === option.value"
              type="button"
              @click="sortBy = option.value"
            >
              <span>{{ option.label }}</span>
            </button>
          </div>
        </div>
      </header>
      <section v-if="isSeriesView" class="article-list timeline-list" aria-label="系列时间线">
        <article v-reveal v-for="article in pagedArticles" :key="article.id" class="article-row timeline-item">
          <div class="timeline-date">
            <span>{{ getDateParts(article.date).year }}</span>
            <strong>{{ getDateParts(article.date).day }}</strong>
          </div>

          <div class="timeline-node" aria-hidden="true"></div>

          <a v-cursor="'READ'" data-reveal-media class="timeline-cover" :href="getArticleLink(article)" :aria-label="article.title">
            <CoverImage :src="article.thumbnail" />
          </a>

          <div class="article-copy" data-reveal-item>
            <div class="article-meta">
              <span class="meta-pill" v-if="article.serialNo != null">#{{ article.serialNo }}</span>
              <time v-if="article.date">{{ article.date }}</time>
              <span>{{ article.views || 0 }} 次浏览</span>
            </div>

            <h2>
              <a :href="getArticleLink(article)">{{ article.title }}</a>
            </h2>
            <p v-if="article.summary">{{ article.summary }}</p>

            <div class="article-footer">
              <div class="tag-list">
                <span v-for="tag in (article.tags || []).slice(0, 2)" :key="tag" class="tag-chip">{{ tag }}</span>
              </div>
              <a class="article-link" :href="getArticleLink(article)"
                ><span>阅读全文</span><span class="material-symbols-rounded" aria-hidden="true">arrow_forward</span></a
              >
            </div>
          </div>
        </article>
      </section>

      <section v-else class="bookshelf" aria-label="文章专栏">
        <a v-for="(article, index) in pagedArticles" :key="article.category || article.id" class="volume" :href="getArticleLink(article)">
          <div class="cover"><CoverImage :src="article.thumbnail" large :eager="index < 3" /></div>
          <div class="byline">
            <span class="number">{{ formatCount((currentPage - 1) * pageSize + index + 1) }}</span>
            <time v-if="article.date" :datetime="article.date">{{ article.date }}</time>
          </div>
          <h2>{{ getCategoryTitle(article) }}<span class="material-symbols-rounded" aria-hidden="true">arrow_outward</span></h2>
          <p v-if="article.summary">{{ article.summary }}</p>
        </a>
      </section>
      <footer class="tutorials-footer" aria-label="列表汇总">
        <div class="tutorials-summary">
          <span v-if="totalPages > 1">本页 {{ pagedArticles.length }} {{ isSeriesView ? "篇文章" : "个专栏" }} · 共 {{ sortedArticles.length }}</span>
          <span v-else>共 {{ sortedArticles.length }} {{ isSeriesView ? "篇文章" : "个专栏" }}</span>
          <span v-if="totalPages > 1">第 {{ currentPage }} / {{ totalPages }} 页</span>
        </div>

        <nav v-if="totalPages > 1" class="pagination" aria-label="文章分页">
          <button class="page-button" type="button" :disabled="currentPage === 1" @click="goToPage(currentPage - 1)">上一页</button>
          <button v-for="page in visiblePages" :key="page" :class="['page-number', { active: page === currentPage }]" type="button" @click="goToPage(page)">
            {{ page }}
          </button>
          <button class="page-button" type="button" :disabled="currentPage === totalPages" @click="goToPage(currentPage + 1)">下一页</button>
        </nav>
      </footer>
    </main>

    <FooterBar />
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";

import CoverImage from "../components/CoverImage.vue";
import { columnName } from "../utils/presentation";
import FooterBar from "../components/FooterBar.vue";
import HeaderBar from "../components/HeaderBar.vue";
import MobileDrawer from "../components/MobileDrawer.vue";
import { getArticleIntros, getArticlesByCategory } from "../utils/apis";

const isMobileMenuOpen = ref(false);
const route = useRoute();

const sortBy = ref("date");
const articles = ref([]);
const currentPage = ref(1);

const pageSize = 8;

const activeCategory = computed(() => {
  const value = route.params.category;
  return Array.isArray(value) ? value[0] || "" : value || "";
});

const isSeriesView = computed(() => Boolean(activeCategory.value));
const pageTitle = computed(() => (isSeriesView.value ? columnName(activeCategory.value) : "文章专栏"));
const formatCount = (value) => String(value || 0).padStart(2, "0");
const sortOptions = computed(() => {
  const options = [
    { label: "按时间", value: "date" },
    { label: "按浏览", value: "views" },
  ];

  if (isSeriesView.value) {
    return [...options, { label: "按序号", value: "serial" }];
  }

  return options;
});

const parseDate = (value) => {
  const time = new Date(value || "").getTime();
  return Number.isNaN(time) ? 0 : time;
};

const sortedArticles = computed(() => {
  const cloned = [...articles.value];

  if (sortBy.value === "views") {
    return cloned.sort((a, b) => (b.views || 0) - (a.views || 0) || parseDate(b.date) - parseDate(a.date));
  }

  if (sortBy.value === "serial") {
    return cloned.sort((a, b) => (a.serialNo || 0) - (b.serialNo || 0) || parseDate(b.date) - parseDate(a.date));
  }

  return cloned.sort((a, b) => parseDate(b.date) - parseDate(a.date) || (b.views || 0) - (a.views || 0));
});

const totalPages = computed(() => Math.max(1, Math.ceil(sortedArticles.value.length / pageSize)));

const pagedArticles = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return sortedArticles.value.slice(start, start + pageSize);
});

const visiblePages = computed(() => {
  const pages = [];
  const start = Math.max(1, currentPage.value - 2);
  const end = Math.min(totalPages.value, start + 4);

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  return pages;
});

const getArticleLink = (article) => {
  if (isSeriesView.value) {
    return `/article/${article.id}`;
  }

  return `/articles/${encodeURIComponent(article.category || "")}`;
};

const getCategoryTitle = (article) => {
  return columnName(article.category) || article.title || "未命名专栏";
};

const getDateParts = (value) => {
  if (!value) {
    return { year: "----", day: "--.--" };
  }

  const date = new Date(String(value).slice(0, 10) + "T00:00:00");
  if (Number.isNaN(date.getTime())) {
    return { year: String(value).slice(0, 4) || "----", day: String(value).slice(5, 10) || "--.--" };
  }

  return {
    year: String(date.getFullYear()),
    day: `${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`,
  };
};

const goToPage = (page) => {
  currentPage.value = Math.min(totalPages.value, Math.max(1, page));

  window.scrollTo({ top: 0, behavior: "smooth" });
};

const onToggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const loadArticles = async () => {
  sortBy.value = sortBy.value === "serial" && !isSeriesView.value ? "date" : sortBy.value;
  const res = isSeriesView.value ? await getArticlesByCategory(activeCategory.value) : await getArticleIntros();
  articles.value = Array.isArray(res) ? res : [];
  currentPage.value = 1;
};

onMounted(loadArticles);

watch(sortBy, () => {
  currentPage.value = 1;
});

watch(activeCategory, loadArticles);
</script>

<style scoped>
.archive {
  width: min(var(--app-page-width), 100% - 2 * var(--app-page-gutter));
  min-height: calc(100svh - 108px);
  margin: auto;
  padding: 116px 0 46px;
}
a {
  text-decoration: none;
  color: inherit;
}
h1,
h2,
p {
  margin: 0;
}
h1,
h2 {
  font-family: var(--font-display);
  font-weight: 700;
}
.masthead,
.archive-controls,
.toolbar,
.back-link,
.pagination,
.article-meta,
.tag-list,
.article-link,
.article-footer,
h1,
.byline,
.volume h2 {
  display: flex;
  align-items: center;
  gap: 12px;
}
.masthead {
  border-bottom: 1px solid var(--app-border-strong);
  align-items: end;
  justify-content: space-between;
  padding-bottom: 22px;
  margin-bottom: 30px;
}
h1 {
  font-size: clamp(36px, 3.5vw, 48px);
  line-height: 1.3;
  gap: 16px;
  letter-spacing: -0.045em;
  overflow-wrap: anywhere;
}
h1 svg {
  width: 0.88em;
  fill: var(--site-blue);
  flex: none;
}
.back-link {
  width: fit-content;
  color: var(--site-blue);
  gap: 6px;
  margin-bottom: 14px;
  font-size: 14px;
}
.back-link span,
.article-link span:last-child {
  font-size: 17px;
}
.archive-controls {
  flex: none;
  gap: 26px;
}
.count,
.tutorials-summary,
.article-meta,
.tag-list,
.timeline-date {
  color: var(--app-text-muted);
  font-size: 13px;
}
.toolbar {
  gap: 20px;
}
button {
  border: none;
  cursor: pointer;
  color: var(--app-text-muted);
  background: none;
  font: inherit;
  font-size: 14px;
  padding: 9px 0;
  border-bottom: 2px solid transparent;
}
button.active {
  border-bottom-color: var(--site-blue);
  font-weight: 650;
  color: var(--site-blue);
}
button:disabled {
  opacity: 0.45;
  cursor: default;
}
.bookshelf {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 40px clamp(24px, 3vw, 44px);
}
.volume {
  min-width: 0;
  display: block;
}
.cover {
  aspect-ratio: 16/9;
  border-radius: 14px;
  background: var(--accent-weak);
  box-shadow: var(--app-shadow-sm);
  overflow: hidden;
  transition:
    transform 0.28s var(--app-ease),
    box-shadow 0.28s var(--app-ease);
}
.byline {
  margin: 16px 0 8px;
  color: var(--app-text-muted);
  font: 12px var(--font-mono);
  gap: 10px;
}
.byline::before {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--app-border);
}
.number {
  font: 650 15px var(--font-mono);
  color: var(--site-blue);
  order: -1;
}
.volume h2 {
  justify-content: space-between;
  font-size: clamp(21px, 1.85vw, 26px);
  line-height: 1.4;
}
.volume h2 span {
  font-size: 19px;
  color: var(--app-text-muted);
}
.volume p,
.article-copy p {
  font-size: 15px;
  color: var(--app-text-muted);
  line-height: 1.75;
  margin-top: 9px;
  overflow-wrap: anywhere;
}
.volume:is(:hover, :focus-visible) h2,
button:hover:not(:disabled),
.article-link,
.article-copy a:hover {
  color: var(--site-blue);
}
.volume:is(:hover, :focus-visible) .cover {
  transform: translateY(-4px);
  box-shadow: var(--app-shadow-md);
}
.timeline-list .article-row:first-child {
  border: 0;
  padding-top: 0;
}
.timeline-date {
  font-family: var(--font-mono);
}
.article-footer {
  justify-content: space-between;
}
.article-link {
  gap: 5px;
}
.article-row {
  display: grid;
  align-items: center;
  grid-template-columns: 72px 18px 25% minmax(0, 1fr);
  gap: clamp(16px, 2.3vw, 36px);
  padding: 28px 0;
  border-top: 1px solid var(--app-border-strong);
}
.timeline-date {
  display: grid;
  text-align: right;
  gap: 7px;
}
.timeline-date strong {
  color: var(--site-blue);
  font-size: 22px;
}
.timeline-node {
  position: relative;
  height: 100%;
  display: grid;
  place-items: center;
}
.timeline-node::before {
  content: "";
  position: absolute;
  top: -29px;
  bottom: -29px;
  width: 1px;
  background: var(--app-border-strong);
}
.timeline-node::after {
  content: "";
  width: 10px;
  height: 10px;
  z-index: 1;
  border-radius: 50%;
  background: var(--site-blue);
  box-shadow: 0 0 0 6px var(--app-bg);
}
.timeline-cover {
  border-radius: 14px;
  overflow: hidden;
  aspect-ratio: 16/9;
}
.timeline-cover :deep(img) {
  transition: transform 0.35s;
}
.timeline-cover:hover :deep(img) {
  transform: scale(1.035);
}
.article-meta {
  gap: 14px;
  margin-bottom: 11px;
}
.meta-pill {
  color: var(--site-blue);
  font-weight: 650;
}
.article-meta time {
  display: none;
}
.article-copy h2 {
  font-size: clamp(21px, 2vw, 29px);
  line-height: 1.38;
  overflow-wrap: anywhere;
}
.article-copy p {
  margin: 9px 0 15px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
.tag-list {
  flex-wrap: wrap;
  min-width: 0;
  overflow-wrap: anywhere;
}
.tag-chip::before {
  content: "# ";
  color: var(--site-blue);
}
.article-link {
  font-size: 14px;
  flex: none;
}
.tutorials-footer {
  margin-top: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.tutorials-summary {
  display: flex;
  gap: 10px;
}
.tutorials-summary:only-child {
  display: none;
}
.pagination {
  flex-wrap: wrap;
  justify-content: center;
}

@media (max-width: 980px) {
  .bookshelf {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .timeline-node,
  .timeline-date {
    display: none;
  }
  .article-row {
    grid-template-columns: 30% minmax(0, 1fr);
  }
  .article-meta time {
    display: block;
  }
}
@media (max-width: 780px), (max-width: 840px) and (pointer: coarse) {
  .archive {
    padding: 90px 0 32px;
    max-width: 650px;
  }
  .masthead {
    display: block;
    padding-bottom: 10px;
    margin-bottom: 22px;
  }
  .archive-controls {
    justify-content: space-between;
    gap: 8px;
    margin-top: 10px;
  }
  .toolbar {
    gap: 16px;
  }
  h1 {
    font-size: 32px;
    gap: 10px;
  }
  .bookshelf {
    gap: 30px 20px;
  }
  .byline {
    margin-top: 14px;
  }
  .volume p {
    font-size: 14px;
    margin-top: 5px;
  }
  .article-row {
    padding: 20px 0;
    grid-template-columns: minmax(0, 1fr) 29%;
    gap: 14px;
  }
  .timeline-cover {
    grid-column: 2;
    grid-row: 1;
    border-radius: 10px;
    aspect-ratio: 1.32;
  }
  .article-copy {
    grid-column: 1;
    grid-row: 1;
  }
  .article-meta {
    font-size: 11px;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 6px;
  }
  .article-copy h2 {
    font-size: 18px;
  }
  .article-copy p {
    font-size: 13px;
    line-height: 1.6;
    margin: 5px 0 0;
  }
  .article-footer {
    display: none;
  }
  .pagination {
    gap: 2px;
  }
  .pagination button {
    padding: 8px 3px;
  }
}
@media (max-width: 360px) {
  .count {
    font-size: 12px;
  }
  .toolbar button {
    padding: 8px 3px;
  }
}
@media (max-width: 540px) {
  .bookshelf {
    grid-template-columns: minmax(0, 1fr);
  }
  .cover {
    aspect-ratio: 16/9;
  }
  .volume h2 {
    font-size: 23px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cover {
    transition: none;
  }
}
</style>
