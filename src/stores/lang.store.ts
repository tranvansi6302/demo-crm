import { create } from 'zustand'
import { getLangFromLocalStorage, saveLangToLocalStorage } from '~/utils/lcs'
import type { LangType as LangTypeApi } from '../config/fake-api'

// Define language type
type LangType = 'VI' | 'EN'

interface LangStore {
    lang: LangType
    langData: LangTypeApi[]
    setLang: (lang: LangType) => void
    setLangData: (langData: LangTypeApi[]) => void
}

export const useLangStore = create<LangStore>((set) => {
    const initial = getLangFromLocalStorage() as LangType | null

    // nếu muốn: default lấy 'VI' khi null
    const defaultLang: LangType = initial ?? 'VI'

    // nếu chưa có trong localStorage thì lưu mặc định
    if (!initial) {
        saveLangToLocalStorage(defaultLang)
    }

    return {
        lang: defaultLang,
        langData: [],
        setLang: (lang: LangType) => {
            saveLangToLocalStorage(lang)
            set({ lang })
        },
        setLangData: (langData: LangTypeApi[]) => {
            set({ langData })
        }
    }
})
