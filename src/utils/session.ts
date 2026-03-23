import type { LoginResponse } from '~/features/auth/auth.type'

export const setSession = (key: string, value: string) => {
    sessionStorage.setItem(key, value)
}

export const getSession = (key: string) => {
    return sessionStorage.getItem(key)
}

export const removeSession = (key: string) => {
    sessionStorage.removeItem(key)
}

export const setSessionAuth = (user: LoginResponse | undefined | null) => {
    if (!user) return
    setSession('auth', JSON.stringify(user))
}

export const getSessionAuth = () => {
    const auth = getSession('auth')
    if (!auth) return null

    try {
        return JSON.parse(auth) as LoginResponse
    } catch {
        // Nếu JSON hỏng (undefined, rác,...), xóa luôn
        removeSessionAuth()
        return null
    }
}

export const removeSessionAuth = () => {
    removeSession('auth')
}
