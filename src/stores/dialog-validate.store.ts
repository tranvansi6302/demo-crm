import { create } from 'zustand'

interface DialogValidateState {
    openValidateDialog: boolean
    title: string
    description: React.ReactNode | string
    actionText: string
    onClose?: () => void
    openValidate: (options: {
        title?: string
        description: React.ReactNode | string
        actionText?: string
        onClose?: () => void
    }) => void
    closeValidateDialog: () => void
}

export const useDialogValidateStore = create<DialogValidateState>((set) => ({
    openValidateDialog: false,
    title: '',
    description: '',
    actionText: 'Close',
    onClose: undefined,

    openValidate: ({ title = 'Thông báo', description, actionText = 'Đóng', onClose }) => {
        set({ title, description, actionText, onClose, openValidateDialog: true })
    },

    closeValidateDialog: () => {
        set({ openValidateDialog: false })
    }
}))
