import { defineStore } from 'pinia'
import { ref } from 'vue'

// 全局弹窗 / 抽屉状态。会员与积分是弹窗（无独立路由），消息中心是右侧抽屉。
export const useUiStore = defineStore('ui', () => {
  const showMembership = ref(false)
  const showPoints = ref(false)
  const showMessageDrawer = ref(false)
  const showDownloadApp = ref(false)
  const showWatermark = ref(false)
  const showBindJianying = ref(false)
  const showDevices = ref(false)
  const showWorkDetail = ref(false)
  const workDetailId = ref('')
  const showReadonlyCanvas = ref(false)
  const sidebarCollapsed = ref(false)
  const showPromoBanner = ref(true)

  function openWork(id: string) { workDetailId.value = id; showWorkDetail.value = true }
  function closeWork() { showWorkDetail.value = false; showReadonlyCanvas.value = false }
  function closeAllModals() {
    showMembership.value = false; showPoints.value = false; showMessageDrawer.value = false
    showDownloadApp.value = false; showWatermark.value = false; showBindJianying.value = false
    showDevices.value = false
  }
  return {
    showMembership, showPoints, showMessageDrawer, showDownloadApp,
    showWatermark, showBindJianying, showDevices,
    showWorkDetail, workDetailId, showReadonlyCanvas,
    sidebarCollapsed, showPromoBanner,
    openWork, closeWork, closeAllModals,
  }
})
