<template>
  <MobileDrawer v-model="isMobileMenuOpen" subtitle="临时缓存 · 文本 · 图片">
    <p>白板</p>
  </MobileDrawer>

  <HeaderBar :route-name="'白板'" :scroll="true" @toggle-mobile-menu="onToggleMobileMenu" />

  <div class="whiteboard-page">
    <main class="canvas" :class="{ start: !boards.length }">
      <header class="board-entry">
        <div class="board-title">
          <svg class="stationery" viewBox="0 0 320 198" aria-hidden="true">
            <g transform="rotate(-11 125 101)">
              <path d="M67 35h135v142H62q5-17 5-48z" fill="#1b3e75" opacity=".12" />
              <path d="M62 24h138v126l-22 20H58q4-12 4-31z" fill="#dceaff" />
              <path d="M62 24h138v29H62z" fill="#9fc4fb" />
              <path d="M81 77h61m-61 17h78m-78 17h43" fill="none" stroke="#38588e" stroke-width="4.5" stroke-linecap="round" opacity=".65" />
              <path d="M80 141q23-23 23-12t23-4" stroke="#425e8a" stroke-width="3" fill="none" stroke-linecap="round" />
              <path d="M93 24V17c0-14 22-14 22 0v31c0 14-16 14-16 1V22" fill="none" stroke="#2b4267" stroke-width="4" stroke-linecap="round" />
            </g>
            <g transform="rotate(11 213 120)">
              <rect x="146" y="60" width="117" height="124" rx="4" fill="#203150" opacity=".17" />
              <rect x="143" y="54" width="117" height="124" rx="4" fill="#fff" />
              <path d="M152 63h99v91h-99z" fill="#c5e0ff" />
              <circle cx="180" cy="89" r="13" fill="#ffcd78" />
              <path d="M152 120q37-31 99 7v27h-99" fill="#8cb5fb" />
              <path d="M152 135q19 6 52-19 28-25 47-12v50h-99" fill="#476fbe" />
              <path d="M187 46h43v19h-43z" fill="#ffbb68" opacity=".85" transform="rotate(-17 200 50)" />
            </g>
            <g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
              <path d="M31 64l-12-6m13 21H17m17 16-7 5m233-65 5-11m6 19 13-8m-8 20 13-1" />
            </g>
          </svg>
          <h1>白板</h1>
          <p v-if="!boards.length">临时存点文字和图片</p>
        </div>
        <div class="entry-tools">
          <button v-if="!boards.length" type="button" class="create" @click="createBoard">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v16M2 10h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg
            >新建白板
          </button>
          <div class="input-area">
            <div class="input-wrapper">
              <span class="material-symbols-rounded input-icon" aria-hidden="true">key</span>
              <input v-model="key" type="text" placeholder="输入已有白板的密钥" aria-label="白板密钥" autocomplete="off" @keyup.enter="handleClick" />
              <button v-if="key" class="clear-btn" type="button" @click="clearKey" aria-label="清除密钥">
                <span class="material-symbols-rounded" aria-hidden="true">close</span>
              </button>
            </div>
            <button class="entry-action" type="button" :disabled="!key.trim() && !boards.length" @click="handleClick">
              <span>{{ !key.trim() && boards.length ? "新建" : "打开" }}</span>
              <span class="material-symbols-rounded" aria-hidden="true">arrow_forward</span>
            </button>
          </div>
        </div>
      </header>

      <section v-if="boards.length" class="board-selector" aria-label="已关联白板">
        <span class="selector-label">最近打开</span>
        <div class="key-list">
          <button v-for="item in boards" :key="item.key" class="key-chip" :class="{ active: item.key === key }" type="button" @click="selectBoard(item.key)">
            <span class="material-symbols-rounded" aria-hidden="true">description</span>
            <span>{{ item.key }}</span>
          </button>
        </div>
      </section>

      <section v-if="boards.length" class="board" aria-label="白板内容">
        <article class="board-card">
          <header v-if="selectedBoard" class="card-header">
            <div class="card-meta">
              <div class="card-key-row">
                <strong>{{ selectedBoard?.key || "白板内容" }}</strong>
                <span v-if="selectedBoard">{{ displayUsername }} 创建</span>
              </div>
            </div>

            <div class="card-actions" aria-label="白板操作">
              <button class="tool-button" type="button" @click="openImageUpload" :disabled="!selectedBoard">
                <span class="material-symbols-rounded" aria-hidden="true">add_photo_alternate</span><span>图片</span>
              </button>
              <button v-if="!isEditing" class="tool-button" type="button" @click="startEditing" :disabled="!canEdit">
                <span class="material-symbols-rounded" aria-hidden="true">edit_note</span><span>编辑</span>
              </button>
              <button v-else class="tool-button" type="button" @click="cancelEditing">
                <span class="material-symbols-rounded" aria-hidden="true">close</span><span>取消</span>
              </button>
              <button class="tool-button tool-button--primary" type="button" @click="updateRecord" :disabled="!canSave">
                <span class="material-symbols-rounded" aria-hidden="true">save</span><span>保存</span>
              </button>
              <button class="tool-button" type="button" @click="openFullscreen" :disabled="!selectedBoard || !content">
                <span class="material-symbols-rounded" aria-hidden="true">open_in_full</span><span>预览</span>
              </button>
            </div>
          </header>

          <input ref="imageUploadRef" class="image-upload-input" type="file" accept="image/*" multiple @change="handleImageUpload" />

          <div v-if="isEditing" class="composer">
            <div class="composer-text">
              <label for="scratchpad-editor">文字</label>
              <textarea id="scratchpad-editor" ref="editorRef" v-model="draftText" placeholder="写点什么…" @paste="handlePaste"></textarea>
              <p><span class="material-symbols-rounded" aria-hidden="true">content_paste</span>这里也能粘贴截图。</p>
            </div>

            <aside class="composer-media" aria-label="图片附件">
              <div class="composer-media__heading">
                <span>图片</span>
                <small>{{ draftImages.length }} 张</small>
              </div>
              <div class="attachment-grid">
                <div v-for="(image, index) in draftImages" :key="`draft-image-${index}`" class="attachment-item">
                  <img :src="image" :alt="`白板图片 ${index + 1}`" />
                  <button type="button" @click="removeDraftImage(index)" :aria-label="`移除第 ${index + 1} 张图片`">
                    <span class="material-symbols-rounded" aria-hidden="true">close</span>
                  </button>
                </div>
                <button class="attachment-add" type="button" @click="imageUploadRef?.click()">
                  <span class="material-symbols-rounded" aria-hidden="true">add_photo_alternate</span>
                  <span>添加图片</span>
                </button>
              </div>
            </aside>
          </div>

          <div v-else class="content-preview" :class="{ empty: !selectedBoard || !content }">
            <template v-if="selectedBoard && content">
              <template v-for="(block, index) in contentBlocks" :key="`${block.type}-${index}`">
                <img v-if="block.type === 'image'" class="preview-image" :src="block.value" alt="白板图片" loading="lazy" decoding="async" />
                <pre v-else-if="block.value.trim()" class="preview-text">{{ block.value }}</pre>
              </template>
            </template>

            <div v-else class="empty-state">
              <span class="material-symbols-rounded" aria-hidden="true">edit_note</span>
              <h2>{{ selectedBoard ? "还没写东西" : "填好密钥，点「打开」" }}</h2>
              <button v-if="selectedBoard" type="button" @click="startEditing" :disabled="!canEdit">开始编辑</button>
            </div>
          </div>
          <footer v-if="selectedBoard" class="card-footer">
            <div class="content-stats" aria-label="内容统计">
              <span><span class="material-symbols-rounded" aria-hidden="true">notes</span>{{ currentTextLength }} 字</span>
              <span><span class="material-symbols-rounded" aria-hidden="true">image</span>{{ currentImageCount }} 张图片</span>
            </div>
            <span>上次更新 {{ formatTimestamp(created) }}</span>
          </footer>
        </article>
      </section>
    </main>

    <div v-if="showFullscreen" class="fullscreen-overlay" @click.self="closeFullscreen">
      <div class="fullscreen-panel" role="dialog" aria-modal="true" aria-labelledby="fullscreen-title">
        <div class="fullscreen-header">
          <div>
            <span class="fullscreen-eyebrow">预览</span>
            <strong id="fullscreen-title" class="fullscreen-title">{{ selectedBoard?.key || "白板内容" }}</strong>
          </div>
          <button class="close-btn" type="button" @click="closeFullscreen" aria-label="关闭预览">
            <span class="material-symbols-rounded" aria-hidden="true">close</span>
          </button>
        </div>
        <div class="fullscreen-body">
          <template v-if="content">
            <template v-for="(block, index) in contentBlocks" :key="`fullscreen-${block.type}-${index}`">
              <img v-if="block.type === 'image'" class="preview-image" :src="block.value" alt="白板图片" loading="lazy" decoding="async" />
              <pre v-else-if="block.value.trim()" class="preview-text">{{ block.value }}</pre>
            </template>
          </template>
          <pre v-else class="preview-text">（还没有内容）</pre>
        </div>
      </div>
    </div>

    <FooterBar />
  </div>
</template>

<script setup>
import HeaderBar from "../components/HeaderBar.vue";
import FooterBar from "../components/FooterBar.vue";
import MobileDrawer from "../components/MobileDrawer.vue";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useStore } from "vuex";
import Toast from "../utils/toast.js";
import { getWhiteboardByKey, getWhiteboardByUser, updateWhiteboardContent } from "../utils/apis";

const store = useStore();
const route = useRoute();
const router = useRouter();
const username = computed(() => store.state.authState.username || "");

const boards = ref([]);
const key = ref("");
const content = ref("");
const created = ref("");
const isEditing = ref(false);
const draftText = ref("");
const draftImages = ref([]);
const editorRef = ref(null);
const imageUploadRef = ref(null);

const showFullscreen = ref(false);
const isMobileMenuOpen = ref(false);
const originalBodyOverflow = ref("");
const ignoredRouteKey = ref(null);

const keydownHandler = (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    closeFullscreen();
  }
};

const parseContentBlocks = (value = "") => {
  const imagePattern = /data:image\/[a-zA-Z0-9.+-]+;base64,[a-zA-Z0-9+/=]+/g;
  const blocks = [];
  let lastIndex = 0;
  let match;

  while ((match = imagePattern.exec(value)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({ type: "text", value: value.slice(lastIndex, match.index) });
    }
    blocks.push({ type: "image", value: match[0] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < value.length) {
    blocks.push({ type: "text", value: value.slice(lastIndex) });
  }

  return blocks.length ? blocks : [{ type: "text", value }];
};

const selectedBoard = computed(() => boards.value.find((item) => item.key === key.value) || null);
const canEdit = computed(() => !!selectedBoard.value && !isEditing.value);
const canSave = computed(() => !!selectedBoard.value && isEditing.value);
const displayUsername = computed(() => selectedBoard.value?.username || "匿名");
const contentBlocks = computed(() => parseContentBlocks(content.value || ""));
const currentTextLength = computed(() => {
  if (isEditing.value) return draftText.value.trim().length;
  return contentBlocks.value.filter((block) => block.type === "text").reduce((sum, block) => sum + block.value.trim().length, 0);
});
const currentImageCount = computed(() => {
  if (isEditing.value) return draftImages.value.length;
  return contentBlocks.value.filter((block) => block.type === "image").length;
});

const formatTimestamp = (ts) => (ts ? new Date(ts).toLocaleString() : "尚未保存");
const normalizeKey = (value) => (typeof value === "string" ? value.trim() : "");

const syncDraftFromContent = () => {
  const blocks = parseContentBlocks(content.value || "");
  draftText.value = blocks
    .filter((block) => block.type === "text")
    .map((block) => block.value)
    .join("")
    .trim();
  draftImages.value = blocks.filter((block) => block.type === "image").map((block) => block.value);
};

const composeDraftContent = () => {
  const parts = [];
  if (draftText.value.trim()) parts.push(draftText.value.trim());
  parts.push(...draftImages.value.filter(Boolean));
  return parts.join("\n\n");
};

const clearBoard = () => {
  key.value = "";
  content.value = "";
  created.value = "";
  boards.value = [];
  draftText.value = "";
  draftImages.value = [];
  isEditing.value = false;
};

const syncRouteKey = async (boardKey) => {
  const normalizedKey = normalizeKey(boardKey);
  if (normalizeKey(route.query.key) === normalizedKey) return;

  const query = { ...route.query };
  if (normalizedKey) query.key = normalizedKey;
  else delete query.key;

  ignoredRouteKey.value = normalizedKey;
  await router.push({ query });
};

const selectBoardByKey = (boardKey) => {
  const match = boards.value.find((item) => item.key === boardKey);
  if (!match) return;

  key.value = match.key;
  content.value = match.content || "";
  created.value = match.created || "";
  draftText.value = "";
  draftImages.value = [];
  isEditing.value = false;
};

const selectBoard = (boardKey) => {
  selectBoardByKey(boardKey);
  syncRouteKey(boardKey);
};

const startEditing = () => {
  if (!selectedBoard.value) {
    Toast.error("先打开或新建一个白板");
    return;
  }
  if (isEditing.value) return;

  syncDraftFromContent();
  isEditing.value = true;
  nextTick(() => editorRef.value?.focus());
};

const cancelEditing = () => {
  syncDraftFromContent();
  isEditing.value = false;
};

const clearKey = () => {
  clearBoard();
  syncRouteKey("");
};

const createBoard = () => {
  key.value = "";
  return handleClick();
};

const openFullscreen = () => {
  if (!selectedBoard.value || !content.value) {
    Toast.info("还没有可以预览的内容");
    return;
  }
  showFullscreen.value = true;
};

const closeFullscreen = () => {
  showFullscreen.value = false;
};

const onToggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const readImageFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Failed to read image"));
    reader.readAsDataURL(file);
  });

const openImageUpload = () => {
  if (!selectedBoard.value) {
    Toast.error("请先打开或新建一个白板");
    return;
  }

  if (!isEditing.value) startEditing();
  nextTick(() => imageUploadRef.value?.click());
};

const handleImageUpload = async (event) => {
  const files = Array.from(event.target.files || []).filter((file) => file.type.startsWith("image/"));
  event.target.value = "";
  if (!files.length) return;

  try {
    const images = await Promise.all(files.map(readImageFile));
    draftImages.value.push(...images.filter(Boolean));
    Toast.success(`${images.length} 张图片已加入`);
  } catch (error) {
    console.error("上传图片失败:", error);
    Toast.error("图片读取出错了，再试一次");
  }
};

const removeDraftImage = (index) => {
  draftImages.value.splice(index, 1);
};

const handlePaste = async (event) => {
  if (!isEditing.value || !selectedBoard.value) return;

  const items = Array.from(event.clipboardData?.items || []);
  const imageItems = items.filter((item) => item.type.startsWith("image/"));
  if (!imageItems.length) return;

  event.preventDefault();

  try {
    const images = await Promise.all(
      imageItems.map((item) => {
        const file = item.getAsFile();
        if (!file) return Promise.reject(new Error("无法读取剪贴板图片"));
        return readImageFile(file);
      }),
    );
    draftImages.value.push(...images.filter(Boolean));
    Toast.success("截图已加入白板");
  } catch (error) {
    console.error("粘贴图片失败:", error);
    Toast.error("图片读取出错了，再试一次");
  }
};

const handleClick = async () => {
  const trimmedKey = key.value.trim();
  isEditing.value = false;

  if (trimmedKey) {
    await syncRouteKey(trimmedKey);
    const res = await getWhiteboardByKey(trimmedKey);
    if (!res) {
      Toast.error("未找到对应的白板");
      boards.value = [];
      content.value = "";
      created.value = "";
      return;
    }
    boards.value = [res];
    selectBoardByKey(res.key);
    Toast.success("白板已打开");
    return;
  }

  const res = await getWhiteboardByUser(username.value, true);
  if (!res || !res.length) {
    Toast.error("白板创建没成功，再试一次");
    return;
  }
  boards.value = [...res];
  selectBoardByKey(boards.value[0].key);
  await syncRouteKey(boards.value[0].key);
  Toast.success("白板建好了");
};

watch(
  () => normalizeKey(route.query.key),
  async (routeKey) => {
    if (ignoredRouteKey.value === routeKey) {
      ignoredRouteKey.value = null;
      return;
    }
    if (!routeKey) {
      clearBoard();
      return;
    }
    key.value = routeKey;
    await handleClick();
  },
  { immediate: true },
);

const updateRecord = async () => {
  if (!selectedBoard.value) {
    Toast.error("请选择要更新的白板");
    return;
  }
  if (!isEditing.value) {
    Toast.error("请先点击编辑按钮");
    return;
  }

  const nextContent = composeDraftContent();
  const res = await updateWhiteboardContent(key.value, nextContent);
  if (!res || res.flag === false) {
    Toast.error(res?.log || "保存失败了，再试一次");
    return;
  }

  content.value = nextContent;
  const timestamp = res.created || new Date().toISOString();
  created.value = timestamp;
  const target = boards.value.find((item) => item.key === key.value);
  if (target) {
    target.content = nextContent;
    target.created = timestamp;
  }
  boards.value = [...boards.value].sort((a, b) => (b.created || "").localeCompare(a.created || ""));
  isEditing.value = false;
  Toast.success("已经保存");
};

watch(
  showFullscreen,
  (value) => {
    if (typeof document !== "undefined") {
      if (value) {
        originalBodyOverflow.value = document.body.style.overflow;
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = originalBodyOverflow.value || "";
      }
    }
    if (typeof window !== "undefined") {
      if (value) window.addEventListener("keydown", keydownHandler);
      else window.removeEventListener("keydown", keydownHandler);
    }
  },
  { flush: "post" },
);

onBeforeUnmount(() => {
  if (typeof document !== "undefined") {
    document.body.style.overflow = originalBodyOverflow.value || "";
  }
  if (typeof window !== "undefined") {
    window.removeEventListener("keydown", keydownHandler);
  }
});
</script>

<style scoped>
.whiteboard-page {
  --dot: color-mix(in srgb, var(--site-blue) 24%, transparent);
  color: var(--site-ink);
}
.canvas {
  min-height: calc(100svh - 90px);
  padding: 106px max(var(--app-page-gutter), (100% - 1240px)/2) 28px;
  background: radial-gradient(var(--dot) 0.85px, transparent 1px) 50% 50%/22px 22px;
}
.canvas.start {
  display: grid;
  place-items: center;
  padding-top: 98px;
  padding-bottom: 45px;
  background:
    radial-gradient(ellipse 375px 345px at 50% 53%, var(--app-bg) 25%, transparent 100%),
    radial-gradient(var(--dot) 1px, transparent 1.15px) center/23px 23px;
}
.board-entry,
.board-title {
  display: flex;
  align-items: center;
  gap: 14px;
}
.board-entry {
  justify-content: space-between;
  margin-bottom: 14px;
}
.stationery {
  width: 58px;
  color: var(--site-blue);
  filter: drop-shadow(0 6px 7px #27468018);
}
h1 {
  font-size: 26px;
  letter-spacing: -0.035em;
  margin: 0;
  color: var(--site-ink);
}
.start .board-entry {
  display: block;
  text-align: center;
  width: min(100%, 372px);
  min-width: 0;
}
.start .board-title {
  display: block;
}
.start .stationery {
  width: clamp(210px, 31vh, 295px);
  max-width: 100%;
  filter: drop-shadow(0 14px 14px #254d8719);
  margin-bottom: 14px;
}
.start h1 {
  font-size: clamp(35px, 4vw, 46px);
  line-height: 1.25;
}
.board-title p {
  margin: 10px 0 30px;
  color: var(--app-text-muted);
  font-size: 16px;
}
.entry-tools {
  min-width: 0;
}
.entry-tools .create {
  border-radius: 14px;
  background: var(--site-blue);
  color: var(--app-on-accent);
  width: 100%;
  min-height: 54px;
  justify-content: center;
  gap: 10px;
  margin-bottom: 14px;
  font-weight: 650;
  font-size: 17px;
  box-shadow: 0 6px 16px color-mix(in srgb, var(--site-blue) 15%, transparent);
}
.create svg {
  width: 18px;
}
.start .input-area {
  border-radius: 14px;
  background: var(--app-surface);
  border: 1px solid var(--app-border-strong);
  gap: 0;
  box-shadow: 0 3px 12px #14396508;
}
.start .input-wrapper {
  border: 0;
  background: transparent;
  padding-right: 4px;
  min-height: 51px;
  box-shadow: none;
}
.start .input-area:focus-within {
  border-color: var(--site-blue);
  box-shadow: 0 0 0 3px var(--accent-weak);
}
.start .entry-action {
  background: none;
  color: var(--site-blue);
  padding: 0 14px;
  gap: 5px;
}
.start .entry-action:enabled:hover {
  background: var(--accent-weak);
}

.fullscreen-overlay {
  position: fixed;
  inset: 0;
  z-index: 10006;
  padding: 24px;
  display: grid;
  place-items: center;
  background: var(--app-overlay);
}
.fullscreen-panel {
  width: min(1080px, 100%);
  max-height: calc(100vh - 48px);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--app-border);
  border-radius: 24px;
  background: var(--app-surface);
  box-shadow: var(--app-shadow-popover);
}
.fullscreen-header {
  padding: 15px 16px 15px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-bottom: 1px solid var(--app-border);
}
.fullscreen-header > div {
  min-width: 0;
  display: grid;
  gap: 1px;
}
.fullscreen-eyebrow {
  color: var(--app-text-soft);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.fullscreen-title {
  overflow: hidden;
  color: var(--app-text);
  font-family: var(--font-mono);
  font-size: 12.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.close-btn {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border: 1px solid var(--app-border);
  border-radius: 50%;
  background: var(--app-surface);
  color: var(--app-text-muted);
  cursor: pointer;
}
.close-btn .material-symbols-rounded {
  font-size: 18px;
}
.close-btn:hover {
  border-color: var(--app-border-strong);
  color: var(--app-text);
}
.fullscreen-body {
  flex: 1;
  min-height: 0;
  padding: clamp(24px, 4vw, 46px);
  overflow: auto;
  background: var(--app-surface);
}
button,
input,
textarea {
  color: inherit;
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
}
button {
  cursor: pointer;
}
button:disabled {
  opacity: 0.44;
  cursor: default;
}
.material-symbols-rounded {
  font-size: 20px;
}
.input-area,
.input-wrapper,
.board-selector,
.key-list,
.card-header,
.card-actions,
.card-footer,
.content-stats,
.content-stats > span,
.composer-media__heading,
.composer-text p,
button {
  display: flex;
  align-items: center;
  gap: 8px;
}
.input-wrapper,
.entry-action {
  border-radius: 12px;
  min-height: 46px;
  font-size: 15px;
}
.input-wrapper {
  padding-inline: 13px;
  background: var(--app-surface);
  border: 1px solid var(--app-border-strong);
  color: var(--app-text-muted);
  min-width: 0;
  flex: 1;
}
.input-wrapper input:focus-visible,
.composer-text textarea:focus-visible {
  outline: none;
}
.input-wrapper:focus-within,
.board-card:focus-within {
  border-color: var(--site-blue);
  box-shadow: 0 0 0 3px var(--accent-weak);
}
input {
  min-width: 0;
  width: clamp(210px, 21vw, 295px);
  flex: 1;
  outline: none;
  color: var(--site-ink);
}
.entry-action,
.tool-button--primary {
  background: var(--site-blue);
  color: var(--app-on-accent);
}
.entry-action {
  padding-inline: 18px;
  flex: none;
}
.board-selector {
  margin-bottom: 18px;
  font-size: 13px;
  color: var(--app-text-muted);
  gap: 18px;
}
.selector-label,
.key-chip {
  flex: none;
}
.key-list {
  overflow: auto;
}
.key-chip,
.tool-button {
  border-radius: 9px;
  font-size: 14px;
  padding: 9px 12px;
  gap: 5px;
}
.key-chip {
  font: 13px var(--font-mono);
}
.key-chip.active,
.key-chip:hover,
.tool-button:not(.tool-button--primary):enabled:hover {
  background: var(--accent-weak);
  color: var(--site-blue);
}
.create:hover,
.entry-action:enabled:hover,
.tool-button--primary:enabled:hover {
  filter: brightness(1.08);
}
.board-card {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--app-shadow-sm);
}
.card-header,
.card-footer,
.composer-media__heading {
  justify-content: space-between;
}
.card-header {
  padding: 14px 22px;
  border-bottom: 1px solid var(--app-border);
  flex-wrap: wrap;
}
.card-key-row {
  font: 16px var(--font-mono);
  overflow-wrap: anywhere;
}
.card-key-row span,
.card-footer,
.composer-text p,
small {
  line-height: 1.5;
  color: var(--app-text-muted);
  font-size: 13px;
}
.card-key-row span {
  margin-left: 12px;
}
.card-footer {
  padding: 15px 24px;
  border-top: 1px solid var(--app-border);
  flex-wrap: wrap;
}
.content-stats {
  gap: 18px;
}
.image-upload-input {
  display: none;
}
.composer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 260px;
}
.composer-text,
.composer-media,
.content-preview:not(.empty) {
  padding: clamp(20px, 2.5vw, 36px);
}
.composer-text label {
  position: absolute;
  clip-path: inset(50%);
}
.composer-text p {
  margin: 12px 0 0;
}
textarea,
.preview-text {
  display: block;
  width: 100%;
  font: 16px/1.85 var(--font-mono);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  margin: 0;
}
textarea {
  outline: none;
  min-height: max(45svh, 100svh - 480px);
  resize: vertical;
}
.content-preview {
  min-height: 48svh;
}
.preview-image {
  display: block;
  margin: 16px auto;
  max-width: 100%;
  height: auto;
  border-radius: 8px;
}
.composer-media {
  background: var(--app-surface-sunken);
  padding: 22px;
  font-size: 14px;
}
.attachment-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(86px, 1fr));
  gap: 10px;
  margin-top: 14px;
}
.attachment-item,
.attachment-add {
  aspect-ratio: 1;
  position: relative;
  border-radius: 10px;
  overflow: hidden;
}
.attachment-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.attachment-item button {
  position: absolute;
  top: 4px;
  right: 4px;
  background: #152438b0;
  color: white;
  border-radius: 50%;
  padding: 3px;
}
.attachment-add {
  border: 1px dashed var(--accent-line);
  flex-direction: column;
  justify-content: center;
  color: var(--site-blue);
  font-size: 13px;
}
.empty {
  display: grid;
  place-items: center;
  min-height: clamp(365px, 57svh, 690px);
  text-align: center;
  background:
    radial-gradient(ellipse, var(--app-surface) 10%, transparent 72%),
    radial-gradient(var(--app-border-strong) 0.75px, transparent 1px) center/18px 18px;
}
.empty-state {
  padding: 25px 10px;
}
.empty-state .material-symbols-rounded {
  color: var(--site-blue);
  font-size: 54px;
}
.empty-state h2 {
  font-size: clamp(20px, 2vw, 26px);
  margin: 16px 0 10px;
  letter-spacing: -0.025em;
}
.empty-state p {
  color: var(--app-text-muted);
  font-size: 15px;
  margin: 0;
}
.empty-state button {
  display: inline;
  color: var(--site-blue);
}
@media (max-width: 780px), (max-width: 840px) and (pointer: coarse) {
  .canvas {
    padding-top: 82px;
  }
  .canvas.start {
    padding-top: 85px;
    min-height: calc(100svh - 115px);
  }
  .board-entry {
    display: block;
  }
  .board-title {
    margin-bottom: 18px;
    gap: 8px;
  }
  .stationery {
    width: 45px;
  }
  .start .board-entry {
    max-width: 345px;
  }
  .input-wrapper input {
    width: 100%;
    font-size: 16px;
  }
  .board-card {
    border-radius: 15px;
  }
  .card-header,
  .card-footer {
    padding: 12px 14px;
  }
  .card-actions {
    width: 100%;
    gap: 4px;
    justify-content: space-between;
  }
  .tool-button {
    padding: 9px 5px;
    font-size: 13px;
    gap: 3px;
    justify-content: center;
    flex: auto;
  }
  .tool-button span:first-child {
    font-size: 17px;
  }
  .composer {
    display: block;
  }
  textarea {
    min-height: 36svh;
  }
  .fullscreen-overlay {
    padding: 8px;
  }
  .fullscreen-body {
    padding: 18px;
  }
  .empty-state p {
    font-size: 14px;
  }
  .card-footer {
    font-size: 12px;
  }
}
</style>
