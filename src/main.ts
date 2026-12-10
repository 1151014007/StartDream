import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import './style.css'
// shadcn-vue 组件里有 dark: 变体；本应用只有深色，直接挂 dark 类
document.documentElement.classList.add('dark')
// Vue Flow 基础样式
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import '@vue-flow/controls/dist/style.css'
import '@vue-flow/minimap/dist/style.css'

createApp(App).use(createPinia()).use(router).mount('#app')
