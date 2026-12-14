<template>
  <nav aria-label="管理后台">
    <div class="title"><span class="material-symbols-rounded" aria-hidden="true">hub</span>管理后台</div>
    <template v-for="item in items" :key="item.key">
      <span v-if="item.group" class="group">{{ item.group }}</span>
      <button type="button" :aria-current="active === item.key ? 'page' : undefined" @click="$emit('select', item.key)">
        <span aria-hidden="true" class="material-symbols-rounded">{{ item.icon }}</span>{{ item.name }}
      </button>
    </template>
  </nav>
</template>
<script setup>
defineProps({ items: { type: Array, required: true }, active: String });
defineEmits(["select"]);
</script>
<style scoped>
nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 17px;
  font-weight: 680;
  letter-spacing: -0.04em;
  padding: 4px 9px 12px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--app-border);
  color: var(--site-ink);
}
.title span {
  color: var(--site-blue);
}
.group {
  margin: 10px 10px 3px;
  font-size: 12px;
  color: var(--app-text-muted);
  letter-spacing: 0.08em;
}
button {
  border: none;
  background: transparent;
  font: inherit;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--app-text-muted);
  border-radius: 7px;
  cursor: pointer;
  padding: 8px 10px;
  transition: background 0.16s;
}
button:hover {
  background: var(--app-surface-sunken);
  color: var(--site-ink);
}
button[aria-current] {
  background: var(--accent-weak);
  color: var(--site-blue);
  font-weight: 650;
}
.material-symbols-rounded {
  font-size: 20px;
}
@media (pointer: coarse) {
  button {
    min-height: 44px;
  }
}
</style>
