import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UserProfile } from '../types'
import { mockGetCredits, mockLogin } from '../api/mock'

export const useUserStore = defineStore('user', () => {
  const user = ref<UserProfile>({ id: 'u1', name: '星梦用户', uid: 'SD-0001', avatarColor: '#8b7cff', member: 'free', credits: 40, unread: 23 })
  const loggedIn = ref(true)

  async function login(phone: string) {
    user.value = await mockLogin(phone)
    loggedIn.value = true
  }
  async function refreshCredits() {
    user.value.credits = await mockGetCredits()
  }
  function spendCredits(n: number) {
    user.value.credits = Math.max(0, user.value.credits - n)
  }
  function clearUnread() {
    user.value.unread = 0
  }
  function logout() {
    loggedIn.value = false
  }
  return { user, loggedIn, login, refreshCredits, spendCredits, clearUnread, logout }
})
