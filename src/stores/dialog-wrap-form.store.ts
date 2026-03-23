import { create } from 'zustand'

export const useDialogFormStore = create<{
    formId: string
    setFormId: (id: string) => void
}>((set) => ({
    formId: '',
    setFormId: (id) => set({ formId: id })
}))
