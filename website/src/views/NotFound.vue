<template>
  <main>
    <div class="missing">
      <div class="code">4<img src="../assets/svgs/logo-32.svg" alt="0" />4</div>
      <h1>找不到这个页面</h1>
      <a href="/"><span class="material-symbols-rounded" aria-hidden="true">arrow_back</span>回首页</a>
    </div>
  </main>
</template>
<style scoped>
main {
  min-height: 100svh;
  display: grid;
  place-items: center;
  text-align: center;
  background: radial-gradient(var(--app-border) 0.9px, transparent 1px) center/20px 20px;
}
.code {
  display: flex;
  align-items: center;
  gap: 0.18em;
  font: 700 clamp(90px, 16vw, 175px)/1 var(--font-display);
  letter-spacing: -0.04em;
  color: var(--site-ink);
}
.code img {
  width: 0.68em;
  height: 0.68em;
  transform: rotate(-8deg);
}
h1 {
  margin: 24px 0;
  font-size: clamp(22px, 3vw, 30px);
  font-weight: 600;
  color: var(--site-ink);
}
a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  color: var(--site-blue);
  font-size: 16px;
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
  text-underline-offset: 5px;
}
</style>
