// Public display names leave the stored category IDs and URLs intact.
const columnNames = new Map([
  ["agent-architecture", "Agent 架构"],
  ["ai-sharing", "AI 工具笔记"],
  ["ai-industrial-report", "AI 行业观察"],
  ["cloud-service", "从零搭网站"],
  ["2h2g-playbook", "2 核 2G 服务器实战"],
  ["chat-playground", "Chat Playground"],
]);
export const columnName = (id) => columnNames.get(id) || id;

export function previewImage(url) {
  if (!/^\/api\/v1\/website\/image\/[^/]+\/[^?@#]+\.(?:jpe?g|webp|png)$/i.test(url)) return url;
  return url + "@1120x840?quality=90";
}

// Keep new or edited project descriptions exactly as their author wrote them.
const demoCopy = new Map([
  ["轻量化的codex的webui.", "给 Codex 做了个轻量的网页界面。"],
  ["html转video的工具.", "把 HTML 页面转成视频。"],
  ["用一个工具体验多个AI平台的API", "在一个页面里试用不同平台的 AI 接口。"],
  ["统一管理多个 Git 仓库的状态和操作的工具", "一起看多个 Git 仓库的改动，顺手打个快照。"],
  ["用markdown-it这个库在HTML上动态更新 markdown 内容(不是重新刷新).", "用 markdown-it 实时渲染 Markdown，不用刷新页面。"],
  ["在线网页体验chat playground v1的对话和绘图的功能.", "试试第一版 Chat Playground，聊聊天，画张图。"],
  ["Vue3创建的静态博客网页模板(A).", "用 Vue 3 写的静态博客模板，A 版。"],
  ["Vue3创建的静态博客网页模板(B).", "用 Vue 3 写的静态博客模板，B 版。"],
]);
export const demoDescription = (text) => demoCopy.get(text) ?? text;
