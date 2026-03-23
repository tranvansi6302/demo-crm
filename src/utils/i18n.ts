import { useLangStore } from '~/stores/lang.store'

let currentLang = useLangStore.getState().lang
let currentData = useLangStore.getState().langData

useLangStore.subscribe((state) => {
    currentLang = state.lang
    currentData = state.langData
})
export const t = (key: string): string => {
    const item = currentData.find((x) => x.id === key)
    if (!item) return key
    return currentLang === 'VI' ? item.langVN || key : item.langEN || key
}
