import { useEffect } from 'react'
import { Toaster } from 'sonner'

import { ConfirmDialog } from './components/confirm-dialog'
import { ValidateDialog } from './components/validate-dialog'
import { fakeGetLanguages, type LangType } from './config/fake-api'

import { hrUserApi } from './features/sys/sys-users/hr-user.api'
import { useFetchPermissions } from './hooks/use-fetch-permissions'
import { AppRouter } from './routers'
import { useAuthStore } from './stores/auth.store'
import { useLangStore } from './stores/lang.store'
import { getSessionAuth } from './utils/session'

function App() {
    const appRouter = AppRouter()
    const { info, setInfo } = useAuthStore()
    const { setLangData } = useLangStore()
    useFetchPermissions()

    useEffect(() => {
        // clear all cookie, session
        // document.cookie.split(';').forEach((cookie) => {
        //     document.cookie = cookie.replace(/^ +/, '').replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`)
        // })
        // localStorage.clear()
        // sessionStorage.clear()

        const session = getSessionAuth()
        if (!session?.token) return
        if (info) return

        async function fetchUserDetail() {
            const isSuperAdmin = localStorage.getItem('isSuperAdmin') === 'true'

            try {
                const dataUserDetail = await hrUserApi.getById(session?.id ?? 0)
                console.log('dataUserDetail', dataUserDetail)
                setInfo(dataUserDetail)
            } catch (error) {
                console.error('Failed to fetch user detail', error)
            }
        }

        fetchUserDetail()
    }, [info])

    useEffect(() => {
        async function fetchLanguages() {
            const languages = await fakeGetLanguages()
            setLangData(languages as LangType[])
        }

        fetchLanguages()
    }, [])

    return (
        <main>
            {appRouter}

            <ConfirmDialog />
            <ValidateDialog />

            <Toaster theme='system' duration={5000} richColors position='bottom-right' closeButton />
        </main>
    )
}

export default App
