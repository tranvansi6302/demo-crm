import { useLangStore } from '~/stores/lang.store'

export const useTrans = () => {
    const lang = useLangStore((state) => state.lang)
    const langData = useLangStore((state) => state.langData)

    const t = (key: string): string => {
        const item = langData.find((x) => x.id === key)
        if (!item) return key
        return lang === 'VI' ? item.langVN || key : item.langEN || key
    }

    return t
}
