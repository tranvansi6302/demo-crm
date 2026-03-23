import { toast } from 'sonner'
import { t } from '~/utils/i18n'

export const toastSuccess = ({ keyLang }: { keyLang: string }) => {
    toast.success(t(keyLang), {
        description: new Date().toLocaleString()
    })
}

export const toastError = ({ keyLang }: { keyLang: string }) => {
    toast.error(t(keyLang), {
        description: new Date().toLocaleString()
    })
}
