import { defineStore } from 'pinia'
import { ref } from 'vue'

// 全局弹窗 / 抽屉状态。
// 调研·普查第 2 节：积分超市是全屏“购买积分”页（不是弹窗），会员是弹窗；
// 消息中心是右侧抽屉（约 320px）；头像菜单里还有积分用量抽屉、权益兑换、邀请好友、资质证照。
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
  // 首页 v2 新增：头像菜单里的子功能
  const showCreditUsage = ref(false)
  const showRedeem = ref(false)
  const showInvite = ref(false)
  const showLicense = ref(false)
  // Toast：顶部中央深灰药丸 + 蓝色对勾（调研·动效专项第 11 项）。
  // 停留时长未确认，暂定 3 秒，见注释。
  const toastMsg = ref('')
  let toastTimer: ReturnType<typeof setTimeout> | undefined
  function showToast(msg: string) {
    toastMsg.value = msg
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { toastMsg.value = '' }, 3000) // 未确认：停留时长未测得，暂定 3 秒
  }

  function openWork(id: string) { workDetailId.value = id; showWorkDetail.value = true }
  function closeWork() { showWorkDetail.value = false; showReadonlyCanvas.value = false }
  function closeAllModals() {
    showMembership.value = false; showPoints.value = false; showMessageDrawer.value = false
    showDownloadApp.value = false; showWatermark.value = false; showBindJianying.value = false
    showDevices.value = false; showCreditUsage.value = false; showRedeem.value = false
    showInvite.value = false; showLicense.value = false
  }
  return {
    showMembership, showPoints, showMessageDrawer, showDownloadApp,
    showWatermark, showBindJianying, showDevices,
    showWorkDetail, workDetailId, showReadonlyCanvas,
    sidebarCollapsed, showPromoBanner,
    showCreditUsage, showRedeem, showInvite, showLicense,
    toastMsg, showToast,
    openWork, closeWork, closeAllModals,
  }
})
