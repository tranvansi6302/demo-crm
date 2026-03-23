// Set lang to localStorage
export const saveLangToLocalStorage = (lang: string) => localStorage.setItem('lang', lang)

// Get lang from localStorage
export const getLangFromLocalStorage = () => localStorage.getItem('lang')
