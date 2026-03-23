import { create } from 'zustand'
import type { UserDetailResponse } from '~/features/users/user.type'
type AuthStore = {
    info?: UserDetailResponse
    setInfo: (info: UserDetailResponse) => void
}

export const useAuthStore = create<AuthStore>((set) => ({
    info: undefined,
    setInfo: (info: UserDetailResponse) => set({ info })
}))
