<template>
  <MobileDrawer v-model="isMobileMenuOpen"><p>Hi，我是爬楼的猪。</p></MobileDrawer>
  <HeaderBar route-name="首页" :scroll="true" @toggle-mobile-menu="onToggleMobileMenu" />

  <div class="home-page">
    <main class="home-main">
      <div class="showcase">
        <section id="hero" class="intro" aria-labelledby="home-title">
          <div class="signature">
            <img :src="'/api/v1/website/image/avatar/admin.jpg'" alt="" width="60" height="60" />
            <span lang="en" aria-hidden="true">Hi, I'm</span>
          </div>
          <h1 id="home-title">
            爬楼的猪<svg viewBox="0 0 44 48" aria-hidden="true">
              <path d="M5 26Q8 14 9 4M16 30L34 11M21 42L41 38" />
            </svg>
          </h1>
          <p><span>平时折腾 AI 和服务器，</span><wbr /><span>偶尔写点小工具。</span></p>
          <div class="intro-actions">
            <a v-magnetic="8" class="button-primary" href="/articles">读文章<span class="material-symbols-rounded" aria-hidden="true">arrow_forward</span></a>
            <a
              v-magnetic="6"
              class="button-ghost"
              href="/livedemo"
              data-analytics-cta="live_demo"
              data-analytics-source="home.hero"
              data-analytics-label="查看 Live Demo"
              ><span class="material-symbols-rounded" aria-hidden="true">play_circle</span>全部 Demo</a
            >
          </div>
        </section>

        <section id="live-demo" class="projects" aria-label="项目预览">
          <div class="project-stage">
            <svg class="orbit" viewBox="0 0 720 450" aria-hidden="true">
              <g transform="rotate(-18 360 225)" fill="none" stroke="currentColor">
                <ellipse cx="360" cy="225" rx="365" ry="158" />
                <ellipse cx="360" cy="225" rx="385" ry="175" stroke-dasharray="3 6" />
                <circle cx="725" cy="225" r="6" fill="#efac50" stroke="none" />
                <circle cx="0" cy="200" r="5" fill="#61bfae" stroke="none" />
              </g>
            </svg>
            <div class="annotation" aria-hidden="true">
              <svg viewBox="0 0 74 36"><path d="M72 2Q43 1 36 12C26 31 53 24 46 15S12 14 3 30M5 19L2 31L15 31" /></svg>
              Live demo
            </div>
            <a
              v-if="demos.length"
              class="project-window"
              :title="demoDescription(selectedDemo.description)"
              :href="selectedDemo.url || '/livedemo'"
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-cta="live_demo"
              :data-analytics-source="`home.roadmap.${selectedDemo.folder || 'unknown'}`"
              :data-analytics-label="selectedDemo.title || '在线体验'"
              :aria-label="`打开 ${selectedDemo.title || 'Demo'}`"
            >
              <div class="window-bar">
                <span class="lights" aria-hidden="true"><i></i><i></i><i></i></span>
                <strong aria-live="polite">{{ selectedDemo.title || "Live Demo" }}</strong>
                <span class="open-label">打开<span class="material-symbols-rounded" aria-hidden="true">north_east</span></span>
              </div>
              <div class="screen">
                <Transition name="switch">
                  <img
                    v-if="selectedDemo.thumbnail && !failedCovers[selectedDemo.thumbnail]"
                    :key="selectedDemo.thumbnail"
                    :src="projectCover"
                    :alt="demoDescription(selectedDemo.description) || selectedDemo.title"
                    fetchpriority="high"
                    @error="onProjectImageError"
                  />
                  <div v-else class="missing-cover"><span class="material-symbols-rounded" aria-hidden="true">terminal</span>{{ selectedDemo.title }}</div>
                </Transition>
              </div>
            </a>
            <a v-else href="/livedemo" class="project-window placeholder" :aria-busy="loadingDemos">
              <img src="../assets/svgs/logo-32.svg" width="64" height="64" alt="" />
              <span v-if="!loadingDemos">全部 Demo ↗</span><span v-else>加载项目…</span>
            </a>
          </div>

          <nav v-if="demos.length || loadingDemos" class="roadmap" aria-label="切换预览项目">
            <button
              v-for="(demo, index) in demos"
              :key="demo.folder || demo.title || index"
              type="button"
              :aria-current="index === activeDemoIndex ? 'true' : undefined"
              :aria-label="demo.title"
              :title="demoDescription(demo.description) || demo.title"
              @click="setActiveDemo(index)"
            >
              <span class="sequence">{{ formatNumber(index + 1) }}</span>
              <span class="project-name">{{ demo.title || "Demo" }}</span>
            </button>
          </nav>
        </section>
      </div>

      <section id="notes" aria-labelledby="blog-title">
        <div class="section-title">
          <h2 id="blog-title">最近更新</h2>
          <span class="hand" aria-hidden="true">Notes</span>
          <a href="/articles">全部文章<span class="material-symbols-rounded" aria-hidden="true">arrow_forward</span></a>
        </div>
        <div class="notes-grid">
          <article v-for="article in hotArticles" :key="article.id" class="note-row">
            <a :href="article.tutorialLink">
              <div class="cover">
                <img
                  v-if="article.cover && !failedCovers[article.cover]"
                  :src="article.cover"
                  alt=""
                  decoding="async"
                  @error="failedCovers[article.cover] = true"
                />
                <span v-else class="material-symbols-rounded" aria-hidden="true">article</span>
              </div>
              <div class="note-content">
                <div class="meta">
                  <time v-if="article.date" :datetime="article.date">{{ article.date }}</time><span>{{ article.category || article.tags[0] || "文章" }}</span>
                </div>
                <h3>{{ article.title }}<span class="material-symbols-rounded" aria-hidden="true">arrow_outward</span></h3>
                <p v-if="article.description">{{ article.description }}</p>
              </div>
            </a>
          </article>
        </div>
      </section>

      <section id="about" aria-labelledby="about-title">
        <div class="section-title">
          <h2 id="about-title">关于我</h2>
          <span class="hand" aria-hidden="true">@hipldz</span>
        </div>
        <div class="about-content">
          <p>我把折腾过的东西写下来，省得下次从头查。</p>
          <div class="profiles">
            <a v-for="profile in profiles" :key="profile.label" :href="profile.url" target="_blank" rel="noopener noreferrer">
              <img :src="profile.icon" alt="" width="22" height="22" />{{ profile.label }}
            </a>
          </div>
        </div>
      </section>
    </main>
    <nav class="section-dock" aria-label="首页章节">
      <a
        v-for="item in sectionNav"
        :key="item.id"
        :href="`#${item.id}`"
        :aria-label="item.label"
        :class="{ 'is-active': activeSection === item.id }"
        @click="activeSection = item.id"
      >
        <span>{{ item.label }}</span>
      </a>
    </nav>
    <FooterBar />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

import FooterBar from "../components/FooterBar.vue";
import HeaderBar from "../components/HeaderBar.vue";
import MobileDrawer from "../components/MobileDrawer.vue";
import csdnIcon from "../assets/svgs/csdn.png";
import juejinIcon from "../assets/svgs/juejin.svg";
import githubIcon from "../assets/svgs/github.svg";
import giteeIcon from "../assets/svgs/gitee.svg";
import bilibiliIcon from "../assets/svgs/bilibili.svg";
import { demoDescription } from "../utils/presentation";
import { getAllLiveDemos, getAllArticles } from "../utils/apis";

const isMobileMenuOpen = ref(false);
const activeDemoIndex = ref(0);
const activeSection = ref("hero");
const failedCovers = ref({});
let sectionObserver = null;

const hotArticles = ref([]);
const demos = ref([]);
const loadingDemos = ref(true);

const githubLink = "https://github.com/hipldz";
const profiles = [
  { url: "https://blog.csdn.net/qq_42727752", icon: csdnIcon, label: "CSDN" },
  { url: "https://juejin.cn/user/2590907894607726", icon: juejinIcon, label: "掘金" },
  { url: githubLink, icon: githubIcon, label: "GitHub" },
  { url: "https://gitee.com/pldz", icon: giteeIcon, label: "Gitee" },
  { url: "https://space.bilibili.com/438387423", icon: bilibiliIcon, label: "Bilibili" },
];
const sectionNav = [
  { id: "hero", label: "首页" },
  { id: "live-demo", label: "Live Demo" },
  { id: "notes", label: "文章" },
  { id: "about", label: "关于我" },
];

const selectedDemo = computed(() => demos.value[activeDemoIndex.value] || {});

const projectCover = computed(() => {
  const url = selectedDemo.value.thumbnail;
  if (!/^\/api\/v1\/website\/image\/[^/]+\/[^?@#]+\.(?:jpe?g|webp|png)$/i.test(url)) return url;
  const larger = url + "@1120x840?quality=90";
  return failedCovers.value[larger] ? url : larger;
});

function onProjectImageError(event) {
  failedCovers.value[event.target.getAttribute("src")] = true;
}

function formatNumber(value) {
  return String(value).padStart(2, "0");
}

function setActiveDemo(index) {
  if (!Number.isInteger(index) || index < 0 || index >= demos.value.length) return;
  activeDemoIndex.value = index;
  activeSection.value = "live-demo";
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) return tags.filter(Boolean).slice(0, 4);
  if (typeof tags === "string") {
    return tags
      .split(/[,\s]+/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 4);
  }
  return [];
}

function normalizeHotArticle(article, index) {
  const articleLink = article?.id ? `/article/${article.id}` : "/articles";

  return {
    id: article?.id || `hot-article-${index}`,
    title: article?.title || "未命名文章",
    description: article?.summary || "",
    cover: article?.thumbnail || "",
    tags: normalizeTags(article?.tags),
    category: article?.category || "",
    date: article?.date || "",
    tutorialLink: articleLink,
  };
}

async function loadRecentArticles() {
  try {
    const articles = await getAllArticles();
    hotArticles.value = [...articles]
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .filter((article) => article?.id && article?.title)
      .slice(0, 3)
      .map(normalizeHotArticle);
  } catch (error) {
    console.warn("Failed to load recent articles", error);
    hotArticles.value = [];
  }
}

async function loadDemoPreview() {
  try {
    const livedemos = await getAllLiveDemos();
    demos.value = livedemos.slice(0, 4);
    activeDemoIndex.value = 0;
  } catch (error) {
    console.warn("Failed to load demo preview", error);
    demos.value = [];
  } finally {
    loadingDemos.value = false;
  }
}

function loadHomeData() {
  void loadRecentArticles();
  void loadDemoPreview();
}

function onToggleMobileMenu() {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
}

function onCloseMobileMenu() {
  isMobileMenuOpen.value = false;
}

function onResize() {
  if (window.innerWidth > 840) {
    onCloseMobileMenu();
  }
}

onMounted(() => {
  window.addEventListener("resize", onResize);
  loadHomeData();

  if (typeof IntersectionObserver !== "undefined") {
    sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target.id === "live-demo" && window.location.hash !== "#live-demo") continue;
          activeSection.value = entry.target.id;
        }
      },
      { rootMargin: "-24% 0px -66% 0px", threshold: 0 },
    );
    sectionNav.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) sectionObserver.observe(element);
    });
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", onResize);
  sectionObserver?.disconnect();
  sectionObserver = null;
});
</script>

<style scoped>
.home-page {
  --ink: color-mix(in srgb, var(--app-text) 84%, var(--accent));
  --blue: color-mix(in srgb, var(--accent) 74%, #3679fc);
  color: var(--ink);
  overflow: clip;
}
.home-main {
  width: min(var(--app-page-width), 100% - 2 * var(--app-page-gutter));
  margin: auto;
  padding: 108px 0 50px;
}
section {
  scroll-margin-top: 100px;
}
h1,
h2,
h3,
p {
  margin: 0;
}
.home-main a {
  text-decoration: none;
}
.showcase {
  display: grid;
  grid-template-columns: 39% 58%;
  gap: 3%;
  align-items: center;
  position: relative;
  isolation: isolate;
  padding: 18px 0 34px;
}
.intro {
  padding: 0 0 34px;
}
.signature {
  display: flex;
  align-items: center;
  gap: 15px;
}
.signature img {
  border-radius: 50%;
  border: 3px solid var(--app-surface);
  box-shadow:
    0 3px 12px #29375b18,
    0 0 0 1px var(--app-border);
}
.signature span,
.hand,
.annotation {
  font-family: Caveat, cursive;
  line-height: 1;
  color: var(--blue);
  transform: rotate(-6deg);
  font-weight: 550;
}
.signature span {
  font-size: 42px;
}
h1 {
  position: relative;
  width: max-content;
  margin: 16px 0 24px;
  font-size: clamp(54px, 5.8vw, 82px);
  font-weight: 750;
  line-height: 1.16;
  letter-spacing: -0.055em;
  color: var(--ink);
}
h1 svg {
  width: 0.43em;
  position: absolute;
  top: -0.08em;
  right: -0.49em;
  stroke: var(--blue);
  stroke-width: 5;
  stroke-linecap: round;
  fill: none;
}
.intro p,
.about-content p {
  font-size: clamp(15px, 1.27vw, 18px);
  line-height: 1.7;
  color: var(--app-text-muted);
  text-wrap: balance;
}
.intro-actions {
  display: flex;
  gap: 12px;
  margin-top: 32px;
}
.intro-actions a {
  height: 46px;
  padding-inline: 22px;
  border-radius: 13px;
  gap: 12px;
}
.intro-actions .button-primary {
  background: var(--blue);
  border-color: var(--blue);
  box-shadow: 0 6px 16px color-mix(in srgb, var(--blue) 15%, transparent);
}
.intro-actions .button-ghost {
  border-color: var(--app-border-strong);
}
.intro-actions .button-primary:hover {
  background: var(--accent-hover);
}
.projects {
  min-width: 0;
  position: relative;
}
.project-stage {
  position: relative;
  width: 80%;
  margin: 26px auto 32px;
  isolation: isolate;
}
.projects::before,
.projects::after {
  content: "";
  position: absolute;
  inset: -30% -22% -14%;
  z-index: -1;
  pointer-events: none;
}
.projects::before {
  background: radial-gradient(ellipse, color-mix(in srgb, #669dfe 23%, transparent), transparent 69%);
}
.projects::after {
  background-image: radial-gradient(circle, var(--accent) 0.8px, transparent 1px);
  background-size: 15px 15px;
  mask-image: radial-gradient(ellipse, #000 14%, transparent 69%);
  opacity: 0.26;
}
@media (prefers-reduced-motion: no-preference) {
  .project-stage:is(:hover, :focus-within) .orbit ellipse[stroke-dasharray] {
    animation: orbit-flow 6s linear infinite;
  }
}
@keyframes orbit-flow {
  to {
    stroke-dashoffset: -108;
  }
}
.orbit {
  position: absolute;
  overflow: visible;
  width: 134%;
  max-width: none;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: color-mix(in srgb, var(--blue) 24%, transparent);
  z-index: -2;
  pointer-events: none;
}
.project-stage::before,
.project-stage::after {
  content: "";
  position: absolute;
  inset: 5% 1% -2%;
  border-radius: 20px;
  z-index: -1;
  transition: transform 450ms var(--app-ease);
  border: 1px solid color-mix(in srgb, var(--blue) 25%, transparent);
}
.project-stage::before {
  transform: rotate(-5deg);
  background: color-mix(in srgb, var(--blue) 38%, var(--app-surface));
}
.project-stage::after {
  transform: rotate(3.5deg);
  background: color-mix(in srgb, var(--blue) 15%, var(--app-surface));
}
.annotation {
  display: flex;
  align-items: center;
  position: absolute;
  right: -3%;
  top: -44px;
  font-size: 26px;
  gap: 6px;
  transform: rotate(7deg);
}
.annotation svg {
  width: 60px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  transform: translateY(10px);
}
.project-window {
  display: block;
  color: var(--ink);
  border-radius: 17px;
  background: var(--app-surface);
  border: 1px solid color-mix(in srgb, var(--blue) 24%, var(--app-border));
  box-shadow:
    0 18px 38px -12px #2e507e40,
    0 3px 9px #27436714;
  padding: 0 9px 9px;
}
.window-bar {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) 64px;
  align-items: center;
  height: 43px;
  padding: 0 7px;
  gap: 6px;
}
.window-bar strong {
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: center;
}
.lights,
.open-label {
  display: flex;
  align-items: center;
  gap: 5px;
}
.lights i {
  display: block;
  width: 9px;
  height: 9px;
  background: #f16d6e;
  border-radius: 50%;
}
.lights i:nth-child(2) {
  background: #f7b044;
}
.lights i:nth-child(3) {
  background: #60c3ab;
}
.open-label {
  font-size: 13px;
  color: var(--blue);
  justify-self: end;
  font-weight: 600;
}
.open-label span {
  font-size: 16px;
}
.screen,
.placeholder {
  aspect-ratio: 2 / 1;
  display: grid;
  place-items: center;
  background: var(--app-surface-sunken);
  position: relative;
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: 10px;
}
.screen img,
.missing-cover {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}
.missing-cover,
.placeholder {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
  color: var(--blue);
}
.placeholder {
  aspect-ratio: 1.72;
}
.switch-enter-active,
.switch-leave-active {
  transition:
    opacity 0.24s ease,
    transform 0.32s ease;
}
.switch-enter-from {
  opacity: 0;
  transform: translateY(5px);
}
.switch-leave-to {
  opacity: 0;
}
.roadmap {
  min-height: 67px;
  display: flex;
  justify-content: center;
  gap: 4px;
}
.roadmap button {
  position: relative;
  background: none;
  display: grid;
  justify-items: center;
  gap: 7px;
  min-width: 0;
  flex: 1;
  cursor: pointer;
  border: none;
  padding: 6px;
  color: var(--app-text-muted);
}
.sequence {
  align-self: start;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  font: 600 12px var(--font-mono);
  background: var(--app-bg);
  border: 1px solid var(--app-border-strong);
  border-radius: 50%;
  transition:
    background 0.2s,
    color 0.2s;
}
.roadmap button:not(:last-child)::after {
  content: "";
  height: 1px;
  background: var(--app-border-strong);
  position: absolute;
  top: 21px;
  left: calc(50% + 21px);
  width: calc(100% - 38px);
}
.roadmap [aria-current] .sequence {
  background: var(--blue);
  color: var(--app-on-accent);
  border-color: var(--blue);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--blue) 12%, transparent);
}
.project-name {
  align-self: start;
  font-size: 13px;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  max-width: 100%;
  text-overflow: ellipsis;
}
.roadmap [aria-current],
.roadmap button:hover {
  color: var(--blue);
  font-weight: 700;
}
.section-title {
  display: flex;
  gap: 15px;
  align-items: center;
  margin-bottom: 22px;
}
.section-title h2 {
  font-size: clamp(25px, 2.3vw, 32px);
  letter-spacing: -0.04em;
  line-height: 1.3;
}
.hand {
  font-size: 26px;
}
.section-title a {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--accent);
  font-weight: 600;
  min-height: 44px;
}
.section-title a span {
  font-size: 18px;
}
#notes,
#about {
  border-top: 1px solid var(--app-border-strong);
  padding-top: 25px;
}
.notes-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(20px, 2.4vw, 32px);
}
.note-row a {
  display: block;
  color: inherit;
}
.cover {
  display: grid;
  place-items: center;
  aspect-ratio: 1.78;
  overflow: hidden;
  border-radius: 14px;
  position: relative;
  background: var(--accent-weak);
  color: var(--accent);
  isolation: isolate;
}
.cover::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px #283a5b21;
}
.cover img {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s var(--app-ease);
}
.meta {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0 9px;
  color: var(--app-text-muted);
  font-variant-numeric: tabular-nums;
}
.meta span {
  color: var(--accent);
  border-left: 1px solid var(--app-border-strong);
  padding-left: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.note-row h3 {
  position: relative;
  font-size: clamp(18px, 1.56vw, 23px);
  letter-spacing: -0.025em;
  line-height: 1.42;
  padding-right: 24px;
  transition: color 0.2s;
}
.note-row h3 span {
  position: absolute;
  top: 0.25em;
  right: 0;
  color: var(--accent);
  transition: transform 0.25s;
}
.note-row p {
  font-size: 14px;
  line-height: 1.7;
  color: var(--app-text-muted);
  margin-top: 10px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
#about {
  margin-top: 60px;
}
.about-content,
.profiles,
.profiles a {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}
.about-content {
  justify-content: space-between;
}
.about-content p {
  font-size: 16px;
}
.profiles a {
  gap: 8px;
  color: var(--ink);
  font-size: 14px;
  min-height: 44px;
}
.profiles img {
  object-fit: contain;
  border-radius: 6px;
  background: white;
}
.section-dock {
  position: fixed;
  right: 20px;
  top: 45%;
  display: grid;
  z-index: 3;
}
.section-dock a {
  display: flex;
  align-items: center;
  gap: 9px;
  justify-content: flex-end;
  color: var(--accent);
  text-decoration: none;
  height: 34px;
  font-size: 12px;
}
.section-dock a::after {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--app-border-strong);
}
.section-dock a.is-active::after {
  background: var(--accent);
  box-shadow: 0 0 0 4px var(--accent-weak);
}
.section-dock a span {
  opacity: 0;
  pointer-events: none;
  background: var(--app-bg);
  padding: 3px;
  border-radius: 4px;
}
.section-dock a:is(:focus-visible, :hover) span {
  opacity: 1;
}
@media (hover: hover) {
  .project-stage:hover::before {
    transform: rotate(-7deg);
  }
  .project-stage:hover::after {
    transform: rotate(5deg);
  }
  .project-window:hover .open-label,
  .profiles a:hover,
  .section-title a:hover,
  .note-row a:hover h3 {
    color: var(--blue);
  }
  .note-row a:hover img {
    transform: scale(1.035);
  }
  .note-row a:hover h3 span {
    transform: translate(2px, -2px);
  }
}
@media (min-width: 841px), (min-width: 781px) and (pointer: fine) {
  .note-row a {
    display: grid;
    grid-template-rows: auto auto auto 1fr;
    grid-template-columns: minmax(0, 1fr);
  }
  @supports (grid-template-rows: subgrid) {
    .notes-grid {
      row-gap: 0;
    }
    .note-row,
    .note-row a {
      display: grid;
      grid-template-rows: subgrid;
      grid-row: span 4;
    }
  }
  .note-content {
    display: contents;
  }
  .note-row h3 {
    grid-row: 1;
    line-height: 1.35;
    font-size: clamp(18px, 1.55vw, 22px);
    margin-bottom: 14px;
    overflow-wrap: anywhere;
  }
  .cover {
    grid-row: 2;
  }
  .meta {
    grid-row: 3;
  }
  .note-row p {
    grid-row: 4;
    margin: 0;
  }
}
:global(html[data-theme="dark"] .home-page .screen img) {
  filter: brightness(0.86);
}
@media (max-width: 1370px) {
  .section-dock {
    display: none;
  }
}
@media (max-width: 1000px) {
  .project-stage {
    width: 89%;
  }
  .project-name {
    font-size: 11px;
    white-space: normal;
    overflow-wrap: anywhere;
    text-wrap: balance;
  }
  .intro-actions a {
    padding: 0 14px;
    gap: 7px;
  }
  .intro {
    padding-left: 0;
  }
  .intro p {
    max-width: 100%;
  }
  .intro p span {
    white-space: nowrap;
  }
  .intro-actions {
    gap: 8px;
  }
  .note-row p {
    font-size: 13px;
  }
}
@media (max-width: 780px), (max-width: 840px) and (pointer: coarse) {
  .home-main {
    padding: 84px 0 24px;
    max-width: 580px;
  }
  .showcase {
    display: block;
    padding: 10px 0 22px;
  }
  .intro {
    padding: 0 5px;
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    gap: 8px 14px;
  }
  .signature img {
    width: 54px;
    height: 54px;
  }
  .signature span {
    display: none;
  }
  h1 {
    font-size: clamp(31px, 9vw, 41px);
    margin: 0;
  }
  .intro p,
  .intro-actions {
    grid-column: 1/-1;
  }
  .intro p {
    max-width: none;
    font-size: 14px;
  }
  .intro-actions {
    margin-top: 9px;
    gap: 11px;
  }
  .intro-actions a {
    height: 44px;
    flex: 1;
    font-size: 14px;
    padding: 0 8px;
  }
  .project-stage {
    width: 90%;
    margin: 53px auto 21px;
  }
  .annotation {
    top: -34px;
    right: 3%;
    font-size: 21px;
  }
  .annotation svg {
    width: 45px;
    transform: translateY(7px);
  }
  .projects::before,
  .projects::after {
    inset: -16% -18% -6%;
  }
  .window-bar {
    height: 36px;
    grid-template-columns: 46px minmax(0, 1fr) 46px;
    padding: 0 2px;
  }
  .window-bar strong,
  .open-label {
    font-size: 12px;
  }
  .lights i {
    width: 7px;
    height: 7px;
  }
  .project-window {
    padding: 0 6px 6px;
    border-radius: 13px;
  }
  .roadmap {
    min-height: 44px;
    gap: 0;
  }
  .project-name {
    display: none;
  }
  .roadmap button {
    min-height: 44px;
    align-content: center;
  }
  .roadmap button:not(:last-child)::after {
    top: 22px;
    width: calc(100% - 42px);
  }
  .section-title {
    margin-bottom: 6px;
    gap: 12px;
  }
  .section-title h2 {
    font-size: 24px;
  }
  .section-title a {
    font-size: 13px;
  }
  .hand {
    font-size: 21px;
  }
  #notes,
  #about {
    padding-top: 17px;
  }
  .notes-grid {
    display: block;
  }
  .note-row a {
    display: grid;
    grid-template-columns: 1fr clamp(90px, 26vw, 134px);
    align-items: center;
    gap: 14px;
    padding: 16px 0;
  }
  .note-row + .note-row {
    border-top: 1px solid var(--app-border);
  }
  .cover {
    order: 2;
    aspect-ratio: 1.48;
    border-radius: 10px;
  }
  .note-content {
    min-width: 0;
  }
  .note-row h3 {
    font-size: 17px;
    padding: 0;
  }
  .note-row h3 span,
  .note-row p {
    display: none;
  }
  .meta {
    font-size: 11px;
    gap: 8px;
    margin: 0 0 6px;
  }
  .meta span {
    padding-left: 8px;
  }
  #about {
    margin-top: 22px;
  }
  .about-content {
    gap: 12px;
  }
  .profiles {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 6px;
  }
  .profiles a {
    flex-direction: column;
    gap: 7px;
    font-size: 12px;
    padding: 8px 0;
  }
  .profiles img {
    width: 32px;
    height: 32px;
  }
  .about-content p {
    font-size: 14px;
  }
}
</style>
