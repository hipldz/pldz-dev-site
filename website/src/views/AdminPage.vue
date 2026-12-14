<template>
  <div class="admin-page">
    <MobileDrawer v-if="hasInitializedAdmin" v-model="isMobileMenuOpen" subtitle="管理后台" :show-nav-placeholder="false">
      <AdminNavigation :items="menuItems" :active="activeMenuKey" @select="onActiveCard" />
    </MobileDrawer>

    <HeaderBar :scroll="true" @toggle-mobile-menu="onToggleMobileMenu"></HeaderBar>

    <div v-if="hasInitializedAdmin" class="admin-main">
      <aside class="admin-sidebar">
        <AdminNavigation :items="menuItems" :active="activeMenuKey" @select="onActiveCard" />
      </aside>

      <main class="admin-content">
        <section class="admin-content-body" :class="{ 'is-dimmed': showLoadingOverlay }">
          <transition name="fade">
            <div v-if="showLoadingOverlay" class="loading-overlay">
              <div class="loading-spinner"></div>
              <p>正在加载…</p>
            </div>
          </transition>

          <AnalyticsMgt v-if="activeMenuKey === 'analytics'"></AnalyticsMgt>
          <UserMgt v-if="activeMenuKey === 'usermgt'"></UserMgt>
          <SecurityMgt v-if="activeMenuKey === 'security'"></SecurityMgt>
          <DraftMgt v-if="activeMenuKey === 'drafts'"></DraftMgt>
          <ImageMgt v-if="activeMenuKey === 'imagemgt'" :all-categories="allCategories" :is-loading="isCategoriesLoading"></ImageMgt>
          <ResourceMgt v-if="activeMenuKey === 'resourcemgt'"></ResourceMgt>
          <CacheMgt v-if="activeMenuKey === 'cachemgt'"></CacheMgt>
          <WwwDeployMgt v-if="activeMenuKey === 'wwwdeploy'"></WwwDeployMgt>
        </section>
      </main>
    </div>

    <div v-else class="admin-auth-loading">
      <div class="loading-spinner"></div>
      <p>正在确认权限…</p>
    </div>

    <FooterBar></FooterBar>
  </div>
</template>

<script setup>
import HeaderBar from "../components/HeaderBar.vue";
import FooterBar from "../components/FooterBar.vue";
import MobileDrawer from "../components/MobileDrawer.vue";

import AdminNavigation from "../components/admin-page/AdminNavigation.vue";
import AnalyticsMgt from "../components/admin-page/AnalyticsMgt.vue";
import UserMgt from "../components/admin-page/UserMgt.vue";
import ImageMgt from "../components/admin-page/ImageMgt.vue";
import ResourceMgt from "../components/admin-page/ResourceMgt.vue";
import CacheMgt from "../components/admin-page/CacheMgt.vue";
import SecurityMgt from "../components/admin-page/SecurityMgt.vue";
import DraftMgt from "../components/admin-page/DraftMgt.vue";
import WwwDeployMgt from "../components/admin-page/WwwDeployMgt.vue";

import { useRoute, useRouter } from "vue-router";
import { useStore } from "vuex";
import { ref, computed, onMounted, onActivated, watch } from "vue";
import { getAllCategories } from "../utils/apis";
import Toast from "../utils/toast.js";
import { useLoading } from "../utils/use-loading";

const props = defineProps({
  id: {
    type: String,
    required: true,
    default: "",
  },
});

const menuItems = [
  { key: "analytics", name: "数据统计", icon: "space_dashboard" },
  { key: "drafts", name: "文章草稿", icon: "edit_note", group: "内容" },
  { key: "imagemgt", name: "图片管理", icon: "image", requiresCategories: true },
  { key: "resourcemgt", name: "资源文件", icon: "folder" },
  { key: "usermgt", name: "用户管理", icon: "person", group: "账号" },
  { key: "security", name: "账号安全", icon: "shield" },
  { key: "cachemgt", name: "缓存文件", icon: "inventory_2", group: "维护" },
  { key: "wwwdeploy", name: "WWW 部署", icon: "terminal" },
];

const routeMap = menuItems.reduce((map, item) => {
  map[item.key] = item;
  return map;
}, {});

const categoriesDependentMenu = new Set(menuItems.filter((item) => item.requiresCategories).map((item) => item.key));

const defaultMenuKey = menuItems[0].key;

const store = useStore();
const route = useRoute();
const router = useRouter();

const allCategories = ref([]);
const activeMenuKey = ref(defaultMenuKey);

const isMobileMenuOpen = ref(false);
const hasInitializedAdmin = ref(false);

const { isLoading: isCategoriesLoading, start: startCategoriesLoading, stop: stopCategoriesLoading } = useLoading("admin.categories");

const showLoadingOverlay = computed(() => isCategoriesLoading.value && categoriesDependentMenu.has(activeMenuKey.value));
const isAuthReady = computed(() => store.state.authState.ready);
const isAdmin = computed(() => store.state.authState.isadmin);

function onActiveCard(key) {
  if (activeMenuKey.value === key) {
    onCloseMobileMenu();
    return;
  }
  activeMenuKey.value = key;
  onCloseMobileMenu();
  if (route.params.id !== key) {
    router.push(`/admin/${key}`);
  }
}

function onToggleMobileMenu() {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
}

function onCloseMobileMenu() {
  isMobileMenuOpen.value = false;
}

async function fetchCategories({ showSuccessToast = false } = {}) {
  startCategoriesLoading();
  try {
    const res = await getAllCategories();
    if (res) {
      allCategories.value = res;
      if (showSuccessToast) {
        Toast.success("分类数据更新成功");
      }
      return true;
    }
    Toast.error("分类数据获取失败，请稍后再试");
    return false;
  } catch (error) {
    console.error("获取分类数据失败:", error);
    Toast.error("分类数据获取失败，请稍后再试");
    return false;
  } finally {
    stopCategoriesLoading();
  }
}

function syncActiveFromRoute(id) {
  if (!route.matched.some((record) => record.path === "/admin/:id?")) return;
  if (id && routeMap[id]) {
    activeMenuKey.value = id;
    return;
  }

  const routeId = route.params.id;
  if (routeId && routeMap[routeId]) {
    activeMenuKey.value = routeId;
    return;
  }

  activeMenuKey.value = defaultMenuKey;
  if (route.params.id !== defaultMenuKey) {
    router.replace(`/admin/${defaultMenuKey}`);
  }
}

async function initializeAdminPage() {
  if (!route.matched.some((record) => record.path === "/admin/:id?")) return;
  if (!isAuthReady.value) {
    return;
  }

  if (!isAdmin.value) {
    hasInitializedAdmin.value = false;
    router.replace({ path: "/" });
    return;
  }

  if (hasInitializedAdmin.value) {
    return;
  }

  hasInitializedAdmin.value = true;
  await fetchCategories();
  syncActiveFromRoute(props.id || route.params.id);
}

onMounted(() => {
  initializeAdminPage();
});

onActivated(initializeAdminPage);

watch([isAuthReady, isAdmin], initializeAdminPage);

watch(
  () => route.params.id,
  (newId) => {
    if (!hasInitializedAdmin.value) {
      return;
    }
    syncActiveFromRoute(newId);
  },
);

watch(
  () => props.id,
  (newId) => {
    if (!hasInitializedAdmin.value) {
      return;
    }
    if (newId) {
      syncActiveFromRoute(newId);
    }
  },
);
</script>

<style scoped>
.admin-page {
  min-height: 100svh;
  background: var(--app-bg);
}
.admin-main {
  margin: auto;
  display: grid;
  grid-template-columns: clamp(154px, 15vw, 182px) minmax(0, 1fr);
  gap: clamp(14px, 1.65vw, 22px);
  width: min(var(--app-page-width), 100% - 2 * var(--app-page-gutter));
  padding: 96px 0 12px;
  align-items: start;
}
.admin-sidebar {
  position: sticky;
  top: 96px;
  max-height: calc(100svh - 112px);
  overflow: auto;
  background: var(--app-surface);
  border-radius: 12px;
  border: 1px solid var(--app-border);
  padding: 12px 8px;
  scrollbar-width: thin;
}
.admin-content,
.admin-content-body {
  min-width: 0;
  position: relative;
}
.admin-auth-loading {
  display: grid;
  place-content: center;
  justify-items: center;
  min-height: 82svh;
  color: var(--app-text-muted);
}
.admin-content-body.is-dimmed {
  pointer-events: none;
  opacity: 0.6;
}

.loading-overlay {
  position: absolute;
  inset: 0;
  background: var(--app-surface-sunken);
  z-index: 4;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  gap: 12px;
  color: var(--app-text-muted);
}

.loading-spinner {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 4px solid var(--accent-weak);
  border-top-color: var(--app-blue);
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 700px), (max-width: 840px) and (pointer: coarse) {
  .admin-main {
    display: block;
    padding-top: 84px;
    width: calc(100% - 2 * var(--app-page-gutter));
  }
  .admin-sidebar {
    display: none;
  }
}
</style>
