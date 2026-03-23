import { create } from 'zustand'

interface DialogConfimState {
    mode: 'CONFIRM' | 'DELETE'
    openConfirmDialog: boolean
    title: string
    description: React.ReactNode | string
    actionText: string
    cancelText: string
    onConfirm?: () => void
    openConfirm: (options: {
        mode?: 'CONFIRM' | 'DELETE'
        title: string
        description: React.ReactNode | string
        actionText?: string
        cancelText?: string
        onConfirm?: () => void,
        onCancel?: () => void
    }) => void
    closeConfirmDialog: () => void
}

export const useDialogConfirmStore = create<DialogConfimState>((set) => ({
    mode: 'DELETE',
    openConfirmDialog: false,
    title: '',
    description: '',
    actionText: 'OK',
    cancelText: 'Cancel',
    onConfirm: undefined,

    openConfirm: ({ title, description, actionText = 'OK', cancelText = 'Cancel', onConfirm, mode }) => {
        // set text & callback trước khi mở
        set({ title, description, actionText, cancelText, onConfirm, openConfirmDialog: true, mode: mode || 'DELETE' })
    },

    closeConfirmDialog: () => {
        set({ openConfirmDialog: false })
    }
}))
