import { defineStore } from 'pinia'
import { h, ref } from 'vue'
import { Check } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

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
  // 客服中心：全局唯一浮钮 + 面板 + 智能客服聊天窗（见 components/SupportCenter.vue），
  // 首页 / 画布首页 / 创作页等所有主布局页面共用，不再各页自带一份。
  const showSupport = ref(false)
  // Toast：改走 shadcn-vue 的 Sonner（vue-sonner），样式仍是顶部中央深灰药丸 + 蓝色对勾
  // （调研·动效专项第 11 项）；停留时长未确认，暂定 3 秒，见注释。
  // toastMsg 保留作兼容（不再渲染，App.vue 里改挂 <Toaster />）。
  const toastMsg = ref('')
  function showToast(msg: string) {
    toastMsg.value = msg
    toast(msg, {
      duration: 3000, // 未确认：停留时长未测得，暂定 3 秒
      icon: h('span', { style: { color: '#3b82f6', display: 'inline-flex' } }, [h(Check, { size: 16, strokeWidth: 2.5 })]),
      style: { background: '#27272a', border: '1px solid #232838', color: '#e7e9ef', borderRadius: '9999px' },
    })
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
    showSupport,
    toastMsg, showToast,
    openWork, closeWork, closeAllModals,
  }
})
