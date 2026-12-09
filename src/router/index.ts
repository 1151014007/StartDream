import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/home' },
  { path: '/home', name: 'home', component: () => import('../views/HomeView.vue'), meta: { layout: 'main' } },
  { path: '/generate', name: 'generate', component: () => import('../views/GenerateView.vue'), meta: { layout: 'main' } },
  { path: '/canvas-home', name: 'canvas-home', component: () => import('../views/CanvasHomeView.vue'), meta: { layout: 'main' } },
  { path: '/canvas/:id', name: 'canvas-editor', component: () => import('../views/CanvasEditorView.vue'), meta: { layout: 'canvas' } },
  { path: '/explore', name: 'explore', component: () => import('../views/ExploreView.vue'), meta: { layout: 'main' } },
  { path: '/work/:id', name: 'work', component: () => import('../views/ExploreView.vue'), meta: { layout: 'main', workModal: true } },
  { path: '/novel', name: 'novel', component: () => import('../views/NovelView.vue'), meta: { layout: 'main' } },
  { path: '/motion-studio', name: 'motion-studio', component: () => import('../views/MotionStudioView.vue'), meta: { layout: 'main' } },
  { path: '/marketing-studio', name: 'marketing-studio', component: () => import('../views/MarketingStudioView.vue'), meta: { layout: 'main' } },
  { path: '/asset', name: 'asset', component: () => import('../views/AssetView.vue'), meta: { layout: 'main' } },
  { path: '/personal/:id', name: 'personal', component: () => import('../views/PersonalView.vue'), meta: { layout: 'main' } },
  { path: '/tools', name: 'tools', component: () => import('../views/ToolsView.vue'), meta: { layout: 'main' } },
  { path: '/install', name: 'install', component: () => import('../views/InstallView.vue'), meta: { layout: 'main' } },
  { path: '/desktop', name: 'desktop', component: () => import('../views/DesktopView.vue'), meta: { layout: 'main' } },
  { path: '/:pathMatch(.*)*', redirect: '/home' },
]

export const router = createRouter({ history: createWebHistory(), routes })
