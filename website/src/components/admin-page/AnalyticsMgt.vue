<template>
  <div class="content-container analytics-container">
    <div class="content-header analytics-header">
      <h1>数据统计</h1>

      <div class="toolbar">
        <label class="toolbar-field">
          <span>时间范围</span>
          <select v-model="selectedRange" @change="loadDashboard">
            <option value="7d">最近 7 天</option>
            <option value="30d">最近 30 天</option>
            <option value="90d">最近 90 天</option>
            <option value="180d">最近 180 天</option>
          </select>
        </label>

        <label class="toolbar-field">
          <span>统计周期</span>
          <select v-model="selectedGranularity" @change="loadDashboard">
            <option value="day">按天</option>
            <option value="week">按周</option>
            <option value="month">按月</option>
          </select>
        </label>

        <button class="btn btn-outline refresh-button" :class="{ 'is-loading': isLoading }" :disabled="isLoading" @click="loadDashboard">刷新</button>
      </div>
    </div>

    <div class="error-banner" v-if="errorMessage">{{ errorMessage }}</div>

    <div class="stat-grid">
      <article class="stat-card">
        <span title="同一访客多次浏览会重复计数">页面浏览次数</span>
        <strong>{{ formatNumber(overview.summary.pv) }}</strong>
      </article>
      <article class="stat-card">
        <span title="所选时段内，同一访客只计一次">独立访客数</span>
        <strong>{{ formatNumber(overview.summary.uv) }}</strong>
      </article>
      <article class="stat-card">
        <span>前十篇文章点击次数</span>
        <strong>{{ formatNumber(totalArticleClicks) }}</strong>
      </article>
      <article class="stat-card">
        <span>项目入口点击次数</span>
        <strong>{{ formatNumber(cta.clicks) }}</strong>
      </article>
    </div>

    <div v-if="isLoading" class="loading-stack">
      <div class="loading-card chart-loading-card" aria-label="正在加载图表"></div>
    </div>

    <div v-else-if="!hasTrafficData && !hasArticleData && !hasProjectData">
      <p v-if="!errorMessage" class="empty-state stats-empty">这段时间还没有访问记录。</p>
    </div>
    <div v-else class="stats-layout">
      <section class="stats-panel traffic-panel">
        <div class="panel-header">
          <h2>访问趋势</h2>
        </div>
        <div v-if="hasTrafficData" class="chart-shell">
          <canvas ref="trafficCanvas"></canvas>
        </div>
        <div v-else class="empty-state stats-empty">
          <p>这段时间还没有访问记录。</p>
        </div>
      </section>

      <section v-if="hasArticleData" class="stats-panel article-chart">
        <div class="panel-header">
          <h2>热门文章</h2>
          <p>按点击次数排序</p>
        </div>
        <div class="chart-shell">
          <canvas ref="articleCanvas"></canvas>
        </div>
      </section>

      <section class="stats-panel demo-panel">
        <div class="panel-header">
          <h2>项目入口点击率</h2>
        </div>
        <div v-if="hasProjectData" class="demo-body">
          <div class="chart-shell cta-chart-shell">
            <canvas ref="ctaCanvas"></canvas>
          </div>
          <dl class="cta-counts">
            <div>
              <dt>展示次数</dt>
              <dd>{{ formatNumber(cta.impressions) }}</dd>
            </div>
            <div>
              <dt>点击次数</dt>
              <dd>{{ formatNumber(cta.clicks) }}</dd>
            </div>
            <div>
              <dt>点击率</dt>
              <dd>{{ cta.ctr || 0 }}%</dd>
            </div>
          </dl>
        </div>
        <div v-else class="empty-state stats-empty">还没有项目展示记录。</div>
      </section>

      <section class="stats-panel articles-panel" :class="{ 'full-width': !hasArticleData }">
        <div class="panel-header">
          <h2>文章点击明细</h2>
        </div>

        <div v-if="articleRows.length" class="article-table">
          <div class="article-table-head">
            <span>排名</span>
            <span>文章</span>
            <span>点击次数</span>
            <span>访客数</span>
          </div>
          <a
            v-for="item in articleRows"
            :key="item.article_id"
            class="article-row"
            :href="`/article/${item.article_id}`"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span class="rank">{{ item.rank }}</span>
            <span class="article-title" :title="item.title">{{ item.title }}</span>
            <span>{{ formatNumber(item.clicks) }}</span>
            <span>{{ formatNumber(item.uv) }}</span>
          </a>
        </div>
        <div v-else class="empty-state stats-empty">
          <p>还没有文章点击记录。</p>
        </div>
      </section>

      <section class="stats-panel sources-panel">
        <div class="panel-header">
          <h2>项目入口点击来源</h2>
        </div>

        <div v-if="ctaRows.length" class="article-table">
          <div class="article-table-head demo-table-head">
            <span>排名</span>
            <span>来源</span>
            <span>点击次数</span>
            <span>占比</span>
          </div>
          <div v-for="item in ctaRows" :key="item.source" class="article-row demo-row">
            <span class="rank">{{ item.rank }}</span>
            <span class="article-title" :title="formatCtaSource(item.source)">{{ formatCtaSource(item.source) }}</span>
            <span>{{ formatNumber(item.clicks) }}</span>
            <span>{{ item.rate }}%</span>
          </div>
        </div>
        <div v-else class="empty-state stats-empty">
          <p>还没有项目点击记录。</p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import Chart from "chart.js/auto";
import { getAnalyticsCta, getAnalyticsOverview, getAnalyticsTopArticles } from "../../utils/apis";

const selectedRange = ref("30d");
const selectedGranularity = ref("day");
const isLoading = ref(false);
const errorMessage = ref("");

const overview = ref({
  summary: { pv: 0, uv: 0 },
  series: { labels: [], pv: [], uv: [] },
});
const topArticles = ref([]);
const cta = ref({
  impressions: 0,
  clicks: 0,
  ctr: 0,
  sources: [],
});

const trafficCanvas = ref(null);
const articleCanvas = ref(null);
const ctaCanvas = ref(null);

let trafficChart = null;
let articleChart = null;
let ctaChart = null;

const totalArticleClicks = computed(() => topArticles.value.reduce((sum, item) => sum + Number(item.clicks || 0), 0));
const hasTrafficData = computed(() => overview.value.series.pv.some((item) => Number(item) > 0) || overview.value.series.uv.some((item) => Number(item) > 0));
const hasProjectData = computed(() => cta.value.impressions > 0 || cta.value.clicks > 0);
const hasArticleData = computed(() => topArticles.value.length > 0);
const articleRows = computed(() =>
  topArticles.value.map((item, index) => ({
    ...item,
    rank: index + 1,
    clicks: Number(item.clicks || 0),
    uv: Number(item.uv || 0),
  })),
);
const ctaRows = computed(() => {
  const totalClicks = Number(cta.value.clicks || 0);
  return (cta.value.sources || []).map((item, index) => {
    const clicks = Number(item.clicks || 0);
    return {
      ...item,
      rank: index + 1,
      clicks,
      rate: totalClicks > 0 ? ((clicks / totalClicks) * 100).toFixed(2) : "0.00",
    };
  });
});

const articlePalette = ["#4f72bf", "#6f91c8", "#5f82b8", "#7da0c2", "#6f8eae", "#58749c", "#91abc6", "#7188a8", "#9aacc0", "#6683ad"];

function destroyCharts() {
  trafficChart?.destroy();
  articleChart?.destroy();
  ctaChart?.destroy();
  trafficChart = null;
  articleChart = null;
  ctaChart = null;
}

function themeColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
function baseOptions() {
  return {
    responsive: true,
    animation: false,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          boxWidth: 7,
          boxHeight: 7,
          color: themeColor("--app-text-muted"),
        },
      },
      tooltip: {
        backgroundColor: "rgba(22, 31, 48, 0.95)",
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: themeColor("--app-text-muted"), maxRotation: 0, maxTicksLimit: 6 },
      },
      y: {
        beginAtZero: true,
        ticks: { precision: 0, color: themeColor("--app-text-muted"), maxTicksLimit: 5 },
        grid: { color: themeColor("--app-border") },
      },
    },
  };
}

function renderCharts() {
  destroyCharts();

  if (trafficCanvas.value && hasTrafficData.value) {
    trafficChart = new Chart(trafficCanvas.value, {
      type: "line",
      data: {
        labels: overview.value.series.labels,
        datasets: [
          {
            label: "页面浏览次数",
            data: overview.value.series.pv,
            borderColor: "#4f72bf",
            backgroundColor: "rgba(82, 103, 232, 0.10)",
            borderWidth: 2,
            tension: 0.32,
            fill: true,
          },
          {
            label: "独立访客数",
            data: overview.value.series.uv,
            borderColor: "#5aaea1",
            backgroundColor: "rgba(90, 174, 161, 0.09)",
            borderWidth: 2,
            tension: 0.32,
            fill: true,
          },
        ],
      },
      options: {
        ...baseOptions(),
        interaction: { mode: "index", intersect: false },
        elements: { point: { radius: overview.value.series.labels.length > 35 ? 0 : 2, hoverRadius: 4 } },
      },
    });
  }

  if (articleCanvas.value && hasArticleData.value) {
    const base = baseOptions();
    articleChart = new Chart(articleCanvas.value, {
      type: "bar",
      data: {
        labels: topArticles.value.map((item) => shortenLabel(item.title)),
        datasets: [
          {
            label: "点击次数",
            data: topArticles.value.map((item) => item.clicks),
            backgroundColor: topArticles.value.map((_, index) => articlePalette[index % articlePalette.length]),
            borderRadius: 999,
            barThickness: 12,
            maxBarThickness: 12,
            categoryPercentage: 0.62,
            barPercentage: 0.72,
          },
        ],
      },
      options: {
        ...base,
        indexAxis: "y",
        scales: {
          x: { ...base.scales.y, ticks: { ...base.scales.y.ticks, maxTicksLimit: 4 } },
          y: { grid: { display: false }, ticks: { color: themeColor("--app-text-muted"), autoSkip: false, font: { size: 11 } } },
        },
        plugins: {
          ...base.plugins,
          legend: { display: false },
        },
      },
    });
  }

  if (ctaCanvas.value) {
    const remaining = Math.max((cta.value.impressions || 0) - (cta.value.clicks || 0), 0);
    ctaChart = new Chart(ctaCanvas.value, {
      type: "doughnut",
      data: {
        labels: ["已点击", "未点击"],
        datasets: [
          {
            data: [cta.value.clicks || 0, remaining],
            backgroundColor: ["#4f72bf", themeColor("--app-border-strong")],
            borderColor: themeColor("--app-surface"),
            borderWidth: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        cutout: "72%",
        plugins: baseOptions().plugins,
      },
    });
  }
}

async function loadDashboard() {
  isLoading.value = true;
  errorMessage.value = "";
  destroyCharts();
  try {
    const [overviewRes, topRes, ctaRes] = await Promise.all([
      getAnalyticsOverview(selectedRange.value, selectedGranularity.value),
      getAnalyticsTopArticles(selectedRange.value, 10),
      getAnalyticsCta(selectedRange.value, "live_demo"),
    ]);

    overview.value = overviewRes || overview.value;
    topArticles.value = topRes?.items || [];
    cta.value = ctaRes || cta.value;
  } catch (error) {
    console.error("load analytics stats error:", error);
    errorMessage.value = "统计数据加载失败，请稍后再试。";
  } finally {
    isLoading.value = false;
    await nextTick();
    renderCharts();
  }
}

function shortenLabel(value) {
  const text = String(value || "");
  return text.length > 14 ? `${text.slice(0, 13)}...` : text;
}

function formatNumber(value) {
  return new Intl.NumberFormat("zh-CN").format(Number(value || 0));
}

function formatCtaSource(value) {
  const text = String(value || "unknown");
  const labels = {
    "home.hero": "首页「全部 Demo」按钮",
    "home.featured_demo": "首页精选项目",
    unknown: "未知来源",
  };

  if (Object.hasOwn(labels, text)) return labels[text];
  if (text.startsWith("home.roadmap.")) return "首页项目预览 · " + text.slice("home.roadmap.".length);
  if (text.startsWith("home.demo_card.")) return `首页项目卡片 · ${text.replace("home.demo_card.", "")}`;
  if (text.startsWith("livedemo.list.")) return `项目列表 · ${text.replace("livedemo.list.", "")}`;
  return text;
}

const themeObserver = new MutationObserver(() => {
  if (trafficCanvas.value?.isConnected || ctaCanvas.value?.isConnected || articleCanvas.value?.isConnected) renderCharts();
});
onMounted(() => {
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  loadDashboard();
});

onBeforeUnmount(() => {
  themeObserver.disconnect();
  destroyCharts();
});
</script>

<style scoped>
@import url("../../assets/components/admin-content.css");

.analytics-container {
  container-type: inline-size;
  gap: 13px;
  font-variant-numeric: tabular-nums;
}
.analytics-header,
.toolbar,
.toolbar-field,
.panel-header {
  display: flex;
  align-items: center;
  gap: 12px;
}
.analytics-header,
.panel-header {
  justify-content: space-between;
  flex-direction: row;
}
.toolbar-field {
  gap: 7px;
  font-size: 13px;
  color: var(--app-text-muted);
}
.toolbar-field select,
.refresh-button {
  min-height: 34px;
  min-width: 0;
  padding: 4px 10px;
  border: 1px solid var(--app-border-strong);
  border-radius: 8px;
  background: var(--app-surface);
  color: var(--site-ink);
  font-size: 13px;
}
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border: 1px solid var(--app-border);
  border-radius: 12px;
  background: var(--app-surface);
  padding: 14px 0;
}
.stat-card {
  display: grid;
  gap: 6px;
  padding: 0 18px;
  align-content: start;
}
.stat-card + .stat-card {
  border-left: 1px solid var(--app-border);
}
.stat-card span {
  color: var(--app-text-muted);
  font-size: 13px;
}
.stat-card strong {
  font-size: clamp(22px, 2vw, 28px);
  line-height: 1.2;
  color: var(--site-ink);
  letter-spacing: -0.035em;
  overflow-wrap: anywhere;
}
.stats-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(310px, 1fr);
  gap: 13px;
}
.stats-panel {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--app-border);
  background: var(--app-surface);
  border-radius: 12px;
}
.traffic-panel {
  grid-column: 1;
  grid-row: 1;
}
.demo-panel {
  grid-column: 2;
  grid-row: 1;
}
.articles-panel {
  grid-column: 1;
  grid-row: 2;
}
.article-chart {
  grid-column: 2;
  grid-row: 2;
}
.sources-panel,
.articles-panel.full-width {
  grid-column: 1/-1;
}
.panel-header h2 {
  margin: 0;
  color: var(--site-ink);
  font-size: 16px;
  font-weight: 680;
}
.panel-header p {
  margin: 0;
  font-size: 12px;
  color: var(--app-text-muted);
}
.chart-shell {
  position: relative;
  min-width: 0;
  height: 195px;
}
.article-chart .chart-shell {
  flex: auto;
  min-height: 170px;
  height: auto;
}
.chart-shell canvas {
  position: absolute;
  inset: 0;
  width: 100% !important;
  height: 100% !important;
}
.demo-body {
  flex: 1;
  display: grid;
  align-items: center;
  grid-template-columns: minmax(0, 1.35fr) minmax(106px, 1fr);
  gap: 18px;
}
.cta-chart-shell {
  height: 182px;
}
.cta-counts {
  display: grid;
  gap: 12px;
  margin: 0;
}
.cta-counts div {
  display: grid;
  gap: 3px;
}
.cta-counts dt {
  font-size: 12px;
  color: var(--app-text-muted);
}
.cta-counts dd {
  margin: 0;
  font-size: 17px;
  font-weight: 630;
  color: var(--site-ink);
  overflow-wrap: anywhere;
}
.cta-counts div:last-child dd {
  color: var(--site-blue);
}
.article-table-head,
.article-row {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr) 66px 58px;
  gap: 10px;
  align-items: center;
  padding: 8px 10px;
  font-size: 13px;
  text-align: right;
  line-height: 1.5;
}
.article-table-head {
  font-size: 12px;
  color: var(--app-text-muted);
  background: var(--app-surface-sunken);
  border-radius: 6px;
}
.article-table-head span:nth-child(-n + 2),
.article-row span:nth-child(-n + 2) {
  text-align: left;
}
.article-row {
  color: var(--site-ink);
  text-decoration: none;
  overflow-wrap: anywhere;
}
.article-row + .article-row {
  border-top: 1px solid var(--app-border);
}
a.article-row:hover {
  color: var(--site-blue);
  background: var(--accent-weak);
}
.rank {
  color: var(--app-text-muted);
}
.article-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 540;
}
.stats-empty {
  margin: 0;
  border: 0;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 12px;
  color: var(--app-text-muted);
  font-size: 14px;
}
.stats-empty p {
  margin: 0;
}
.chart-loading-card {
  min-height: 122px;
}
@container (max-width:740px) {
  .stats-layout {
    display: flex;
    flex-direction: column;
  }
  .traffic-panel {
    order: -3;
  }
  .demo-panel {
    order: -2;
  }
  .article-chart {
    order: -1;
  }
  .article-chart .chart-shell {
    height: clamp(190px, 30cqw, 245px);
  }
  .toolbar {
    gap: 7px;
  }
  .toolbar-field {
    display: grid;
    gap: 4px;
  }
  .toolbar {
    align-items: end;
  }
  .stat-card {
    padding-inline: 12px;
  }
  .demo-body {
    grid-template-columns: 1fr 1fr;
  }
  .cta-chart-shell {
    height: 160px;
  }
}
@container (max-width:570px) {
  .analytics-header {
    align-items: stretch;
    flex-direction: column;
  }
  .toolbar {
    display: grid;
    grid-template-columns: 1.2fr 1fr auto;
  }
  .toolbar-field select {
    padding-inline: 5px;
  }
  .stat-grid {
    grid-template-columns: 1fr 1fr;
    padding: 0;
  }
  .stat-card {
    padding: 10px 12px;
  }
  .stat-card:nth-child(odd) {
    border-left: none;
  }
  .stat-card:nth-child(n + 3) {
    border-top: 1px solid var(--app-border);
  }
  .stat-card span {
    font-size: 12px;
  }
  .stats-panel {
    padding: 12px;
    gap: 9px;
  }
  .article-table-head,
  .article-row {
    grid-template-columns: 26px minmax(0, 1fr) 52px 48px;
    gap: 5px;
    padding: 8px 4px;
    font-size: 12px;
  }
  .article-title {
    overflow: visible;
    white-space: normal;
  }
  .demo-body {
    grid-template-columns: minmax(0, 1.5fr) minmax(76px, 1fr);
  }
}
</style>
