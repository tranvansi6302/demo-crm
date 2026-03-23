import { create } from 'zustand'

import type { PermissionMap } from '~/utils/permission-mapper'

interface PermissionState {
    permissions: PermissionMap
    setPermissions: (p: PermissionMap) => void
}

export const usePermissionStore = create<PermissionState>((set) => ({
    permissions: {},
    setPermissions: (p) => set({ permissions: p })
}))
