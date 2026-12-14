<template>
  <MobileDrawer v-model="isMobileMenuOpen" subtitle="Live Demo">
    <p>Live Demo</p>
  </MobileDrawer>

  <HeaderBar :route-name="'Demos'" :scroll="true" @toggle-mobile-menu="onToggleMobileMenu" />

  <main>
    <section v-if="loading" class="state" role="status">正在加载…</section>
    <section v-else-if="loadError" class="state" role="alert">{{ loadError }} <button type="button" @click="loadDemos">重试</button></section>
    <div v-else-if="activeDemo" class="gallery">
      <section id="demo-list" class="collection" aria-label="选择项目">
        <header>
          <h1>
            <svg viewBox="0 0 28 24" aria-hidden="true"><path d="M0 2h5l9 10-9 10H0l9-10zm12 0h5l9 10-9 10h-5l9-10z" /></svg>Live Demo
            <span>{{ formatCount(activeDemoIndex + 1) }} / {{ formatCount(demos.length) }}</span>
          </h1>
          <div class="controls" v-if="demos.length > 1">
            <button type="button" aria-label="上一个项目" @click="move(-1)"><span aria-hidden="true" class="material-symbols-rounded">arrow_back</span></button
            ><button type="button" aria-label="下一个项目" @click="move(1)">
              <span aria-hidden="true" class="material-symbols-rounded">arrow_forward</span>
            </button>
          </div>
        </header>
        <div class="strip" ref="strip">
          <button
            v-for="(demo, index) in demos"
            :key="demo.folder || demo.url || index"
            class="choice"
            aria-controls="project-preview"
            type="button"
            :aria-pressed="index === activeDemoIndex"
            @focus="selectDemo(index)"
            @click="selectDemo(index)"
          >
            <span class="thumb"
              ><CoverImage :src="demo.thumbnail" /><span class="playing" v-if="index === activeDemoIndex" aria-hidden="true"><i></i><i></i><i></i><i></i></span
            ></span>
            <span class="project-info"
              ><strong>{{ demo.title || "未命名 Demo" }}</strong> <time v-if="demo.date" :datetime="demo.date">{{ fmtDate(demo.date) }}</time></span
            >
          </button>
        </div>
      </section>
      <section id="project-preview" class="stage" aria-label="项目预览">
        <div class="showcase">
          <div class="description" aria-live="polite">
            <h2>{{ activeDemo.title || "未命名 Demo" }}</h2>
            <p>{{ demoDescription(activeDemo.description) }}</p>
          </div>
          <div class="monitor">
            <div class="wire" aria-hidden="true">
              <svg viewBox="0 0 1200 450" preserveAspectRatio="none">
                <path v-for="i in 30" :key="i" :d="'M-10 ' + (220 + i * 8) + ' C 380 ' + (620 - i * 6) + ' 710 ' + (480 - i * 18) + ' 1220 ' + (75 + i * 14)" />
              </svg>
            </div>

            <button
              class="preview"
              type="button"
              :disabled="!activeDemo.url"
              @click="onGoPreview(activeDemo.url)"
              :aria-label="'打开 ' + (activeDemo.title || 'Demo')"
            >
              <img :key="activeDemoKey" :src="activeMediaSrc" :alt="isLivePreview ? '动态预览' : '项目封面'" decoding="async" @error="handleMediaError" />
            </button>
          </div>
          <div class="lab-action-dock" aria-label="Demo 操作">
            <button v-if="activeDemo.previewgif" :class="['lab-action', { 'is-active': isLivePreview }]" type="button" @click="toggleLivePreview">
              <span class="material-symbols-rounded" aria-hidden="true">{{ isLivePreview ? "pause" : "play_arrow" }}</span>
              <span>{{ isLivePreview ? "回到封面" : "播放预览" }}</span>
            </button>
            <button class="lab-action lab-action--primary" type="button" :disabled="!activeDemo.url" @click="onGoPreview(activeDemo.url)">
              <span class="material-symbols-rounded" aria-hidden="true">open_in_new</span>
              <span>打开 Demo</span>
            </button>
            <a v-if="activeDemo.sourcelink" class="lab-action" :href="activeDemo.sourcelink" target="_blank" rel="noopener noreferrer">
              <span class="material-symbols-rounded" aria-hidden="true">code</span>
              <span>源码</span>
            </a>
          </div>
        </div>
      </section>
    </div>
    <p v-else class="state">还没有项目。</p>
  </main>
  <FooterBar />
</template>
<script setup>
import { computed, onMounted, ref, watch } from "vue";

import CoverImage from "../components/CoverImage.vue";
import { previewImage, demoDescription } from "../utils/presentation";
import FooterBar from "../components/FooterBar.vue";
import HeaderBar from "../components/HeaderBar.vue";
import MobileDrawer from "../components/MobileDrawer.vue";
import { getAllLiveDemos } from "../utils/apis";

const isMobileMenuOpen = ref(false);
const demos = ref([]);
const activeDemoIndex = ref(0);
const isLivePreview = ref(false);
const mediaOverride = ref("");
const loading = ref(true);
const loadError = ref("");

const activeDemo = computed(() => demos.value[activeDemoIndex.value] || null);
const activeDemoKey = computed(() => activeDemo.value?.folder || activeDemo.value?.title || activeDemoIndex.value);
const activeMediaSrc = computed(() => {
  if (mediaOverride.value) return mediaOverride.value;
  const demo = activeDemo.value;
  if (!demo) return "/404.jpg";
  if (isLivePreview.value && demo.previewgif) return demo.previewgif;
  return previewImage(demo.thumbnail) || "/404.jpg";
});

const formatCount = (value) => String(Math.max(0, Number(value) || 0)).padStart(2, "0");

function fmtDate(value) {
  if (!value) return "";
  const plain = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (plain) return `${plain[1]}-${plain[2]}-${plain[3]}`;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function selectDemo(index) {
  if (!Number.isInteger(index) || index < 0 || index >= demos.value.length) return;
  if (activeDemoIndex.value === index) return;
  activeDemoIndex.value = index;
}

function toggleLivePreview() {
  if (!activeDemo.value?.previewgif) return;
  isLivePreview.value = !isLivePreview.value;
  mediaOverride.value = "";
}

function handleMediaError() {
  const demo = activeDemo.value;
  if (!demo) {
    mediaOverride.value = "/404.jpg";
    return;
  }

  if (!mediaOverride.value && demo.thumbnail && activeMediaSrc.value !== demo.thumbnail) {
    isLivePreview.value = false;
    mediaOverride.value = demo.thumbnail;
    return;
  }

  if (mediaOverride.value !== "/404.jpg") mediaOverride.value = "/404.jpg";
}

function onGoPreview(url) {
  if (!url) return;
  const finalUrl = /^https?:\/\//i.test(url) ? url : `${window.location.origin.replace(/\/$/, "")}/${String(url).replace(/^\//, "")}`;
  window.open(finalUrl, "_blank", "noopener,noreferrer");
}

function onToggleMobileMenu() {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
}

async function loadDemos() {
  loading.value = true;
  loadError.value = "";
  try {
    const response = await getAllLiveDemos();
    demos.value = Array.isArray(response) ? response.filter(Boolean) : [];
    activeDemoIndex.value = 0;
  } catch (error) {
    console.error("Failed to load live demos", error);
    demos.value = [];
    loadError.value = "没能加载项目。";
  } finally {
    loading.value = false;
  }
}

watch(activeDemoIndex, () => {
  isLivePreview.value = false;
  mediaOverride.value = "";
});

const strip = ref(null);
function move(step) {
  const count = demos.value.length;
  if (!count) return;
  selectDemo((activeDemoIndex.value + step + count) % count);
}
watch(
  activeDemoIndex,
  (index) => {
    const row = strip.value,
      item = row?.children[index];
    if (!item) return;
    // Scroll only the selector, keeping the preview in place.
    const horizontal = row.scrollWidth > row.clientWidth;
    const start = horizontal ? item.offsetLeft : item.offsetTop;
    const size = horizontal ? item.offsetWidth : item.offsetHeight;
    const offset = horizontal ? row.scrollLeft : row.scrollTop;
    const viewport = horizontal ? row.clientWidth : row.clientHeight;
    if (start < offset || start + size > offset + viewport) {
      row.scrollTo({
        [horizontal ? "left" : "top"]: start - (viewport - size) / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  },
  { flush: "post" },
);
onMounted(loadDemos);
</script>
<style scoped>
main {
  min-height: calc(100svh - 92px);
  padding-top: 74px;
  color: var(--site-ink);
}
button,
a {
  font: inherit;
  color: inherit;
  cursor: pointer;
  border: none;
  background: none;
  text-decoration: none;
  padding: 0;
}
button:disabled {
  cursor: default;
  opacity: 0.5;
}
.state {
  text-align: center;
  padding: 26vh 0;
}
.state button {
  color: var(--site-blue);
}

.gallery {
  display: grid;
  grid-template-columns: clamp(240px, 26vw, 315px) minmax(0, 1fr);
  width: min(var(--app-page-width), 100% - 2 * var(--app-page-gutter));
  margin: auto;
  padding: clamp(28px, 4vh, 52px) 0 28px;
  gap: clamp(28px, 4vw, 56px);
  align-items: start;
}
.stage,
.collection {
  min-width: 0;
}
.showcase {
  display: grid;
  gap: 24px;
}
.monitor {
  isolation: isolate;
  position: relative;
  min-width: 0;
  padding: clamp(14px, 2vw, 30px);
  border-radius: 20px;
  background: linear-gradient(145deg, var(--accent-weak), color-mix(in srgb, var(--site-blue) 16%, var(--app-bg)));
  overflow: hidden;
}
.wire {
  position: absolute;
  inset: 0;
  overflow: hidden;
  z-index: -1;
  mask-image: linear-gradient(138deg, transparent 30%, black 76%);
}
.wire svg {
  position: absolute;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: color-mix(in srgb, var(--site-blue) 16%, transparent);
  stroke-width: 1;
}
h1,
h2,
p {
  margin: 0;
}
h1 {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 650 17px var(--font-display);
  white-space: nowrap;
  color: var(--site-blue);
  letter-spacing: 0.02em;
}
h1 svg {
  width: 22px;
  fill: currentColor;
}
h1 span {
  padding-left: 4px;
  color: var(--app-text-muted);
  font-size: 13px;
  font-weight: 450;
  font-variant-numeric: tabular-nums;
}
h2 {
  margin: 2px 0 10px;
  font: 750 clamp(30px, 3vw, 44px)/1.13 var(--font-display);
  letter-spacing: -0.05em;
  color: var(--site-ink);
  overflow-wrap: anywhere;
  line-height: 1.24;
}
.description p {
  font-size: clamp(15px, 1.15vw, 17px);
  color: var(--app-text-muted);
  line-height: 1.65;
}
.preview {
  width: 100%;
  display: block;
  aspect-ratio: 1.78;
  max-height: clamp(260px, 100svh - 390px, 455px);
  overflow: hidden;
  background: var(--app-surface);
  border-radius: 12px;
  border: 3px solid var(--app-surface);
  box-shadow:
    var(--app-shadow-md),
    0 0 0 1px var(--app-border);
}
html[data-theme="dark"] .preview img,
html[data-theme="dark"] .thumb :deep(img) {
  filter: brightness(0.86);
}
.preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
.lab-action-dock,
.lab-action,
.controls,
header {
  display: flex;
  align-items: center;
  gap: 10px;
}
.lab-action-dock {
  align-self: start;
  flex-wrap: wrap;
}
.lab-action {
  gap: 6px;
  padding: 0 14px;
  min-height: 45px;
  border: 1px solid var(--app-border-strong);
  color: var(--site-ink);
  background: var(--app-surface);
  font-size: 14px;
  border-radius: 13px;
  font-weight: 580;
}
.lab-action span:first-child,
.controls span {
  font-size: 19px;
}
.lab-action:hover,
.lab-action.is-active {
  border-color: var(--site-blue);
  color: var(--site-blue);
}
.lab-action--primary {
  order: -1;
  background: var(--site-blue);
  border-color: var(--site-blue);
  color: var(--app-on-accent);
  box-shadow: 0 6px 16px color-mix(in srgb, var(--site-blue) 15%, transparent);
}
.lab-action--primary:hover {
  background: var(--accent-hover);
  border-color: var(--accent-hover);
  color: var(--app-on-accent);
}

.collection {
  padding-right: clamp(14px, 1.6vw, 24px);
  border-right: 1px solid var(--app-border);
}
header {
  justify-content: space-between;
  padding: 2px 6px 16px;
  gap: 6px;
}
.controls {
  gap: 6px;
}
.controls button {
  width: 33px;
  height: 33px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 1px solid var(--app-border-strong);
}
.controls button:hover {
  background: var(--accent-weak);
  color: var(--site-blue);
}
.strip {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: calc(100svh - 210px);
  min-height: 180px;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--app-border-strong) transparent;
}
.choice {
  display: flex;
  align-items: center;
  gap: 14px;
  text-align: left;
  min-width: 0;
  flex: none;
  padding: 10px;
  border-radius: 13px;
  transition: background 0.16s;
}
.choice:hover {
  background: var(--app-surface-sunken);
}
.choice:focus-visible {
  outline-offset: -2px;
}
.choice[aria-pressed="true"] {
  background: var(--accent-weak);
}
.thumb {
  flex: none;
  width: 29%;
  position: relative;
  display: block;
  aspect-ratio: 1.6;
  overflow: hidden;
  border-radius: 8px;
  border: 1px solid var(--app-border);
  background: var(--app-surface-sunken);
}
.project-info {
  display: block;
  min-width: 0;
}
strong,
time {
  display: block;
}
strong {
  font-size: 15px;
  line-height: 1.35;
  overflow-wrap: anywhere;
  font-weight: 610;
}
time {
  font: 12px var(--font-mono);
  color: var(--app-text-muted);
  margin-top: 5px;
}
.choice[aria-pressed="true"] strong {
  color: var(--site-blue);
}
.choice[aria-pressed="true"] .thumb {
  outline: 2px solid var(--site-blue);
  outline-offset: 1px;
}
.playing {
  position: absolute;
  right: 3px;
  bottom: 3px;
  transform: scale(0.65);
  transform-origin: bottom right;
  background: var(--site-blue);
  border-radius: 5px;
  width: 30px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
}
.playing i {
  height: 8px;
  width: 2px;
  background: var(--app-on-accent);
}
.playing i:nth-child(2) {
  height: 15px;
}
.playing i:nth-child(3) {
  height: 11px;
}
.playing i:last-child {
  height: 5px;
}

@media (min-width: 781px) and (max-width: 1110px) {
  h1 svg {
    display: none;
  }
}
@media (max-width: 1150px) {
  h1 {
    gap: 6px;
    font-size: 15px;
  }
  h1 span {
    padding-left: 0;
    margin: 0;
    font-size: 12px;
  }
  h1 svg {
    width: 17px;
  }
  header {
    padding-inline: 3px;
  }
  .choice {
    gap: 10px;
    padding: 9px 7px;
  }
  strong {
    font-size: 14px;
  }
  .lab-action-dock {
    gap: 7px;
  }
  .lab-action {
    padding: 0 10px;
    font-size: 13px;
  }
}
@media (max-width: 780px), (max-width: 840px) and (pointer: coarse) {
  main {
    padding-top: 64px;
  }
  .gallery {
    display: flex;
    flex-direction: column;
    max-width: 600px;
    gap: 18px;
    padding-top: 20px;
    align-items: stretch;
  }
  .collection {
    border: 0;
    padding: 0;
  }
  .controls button {
    width: 38px;
    height: 38px;
  }
  header {
    padding: 0 0 10px;
  }
  h1 {
    font-size: 17px;
    gap: 9px;
  }
  .strip {
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 3px 4px 8px;
    gap: 14px;
    scroll-snap-type: x proximity;
    max-height: none;
    min-height: 0;
  }
  .choice,
  .choice[aria-pressed="true"] {
    display: block;
    flex: 0 0 40%;
    min-width: 125px;
    padding: 0;
    background: none;
    scroll-snap-align: center;
  }
  .thumb {
    width: 100%;
    aspect-ratio: 1.75;
  }
  strong {
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-top: 8px;
  }
  time {
    font-size: 11px;
    margin-top: 3px;
  }
  .showcase {
    gap: 16px;
  }
  h2 {
    font-size: clamp(26px, 7vw, 34px);
    margin: 0 0 7px;
  }
  .description p {
    font-size: 14px;
  }
  .monitor {
    padding: 12px;
    border-radius: 15px;
  }
  .preview {
    border-radius: 9px;
  }
  .lab-action {
    flex: auto;
    justify-content: center;
    padding: 0 6px;
    gap: 4px;
  }
  .lab-action span:first-child {
    font-size: 16px;
  }
}
</style>
