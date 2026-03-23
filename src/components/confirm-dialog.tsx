import { CheckCircle2, ShieldAlert } from 'lucide-react'
import {
    CustomAlertDialog,
    CustomAlertDialogContent,
    CustomAlertDialogDescription,
    CustomAlertDialogFooter,
    CustomAlertDialogHeader,
    CustomAlertDialogTitle
} from '~/components/customs/cus-dialog-alert'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { CustomButton } from './customs/cus-button'
import LangText from './lang-text'
// import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

export function ConfirmDialog() {
    // const formRef = useRef<HTMLFormElement>(null)
    // const formId = useId()

    const { openConfirmDialog, closeConfirmDialog, title, description, actionText, cancelText, onConfirm, mode } =
        useDialogConfirmStore()

    const handleConfirm = () => {
        closeConfirmDialog()
        if (onConfirm) onConfirm()
    }

    const handleCancel = () => {
        closeConfirmDialog()
    }

    // useEnterAsTab(formRef, {
    //     onActionShortcut: handleCancel,
    //     onSubmitShortcut: handleConfirm
    // })

    return (
        <CustomAlertDialog open={openConfirmDialog} onOpenChange={closeConfirmDialog}>
            <CustomAlertDialogContent>
                {/* <form ref={formRef}> */}
                <CustomAlertDialogHeader>
                    <CustomAlertDialogTitle>
                        <div className='flex items-center gap-2'>
                            {mode === 'DELETE' ? <ShieldAlert className='w-5 h-5' /> : <CheckCircle2 className='w-5 h-5' />}
                            <LangText langKey={title} />
                        </div>
                    </CustomAlertDialogTitle>
                    <CustomAlertDialogDescription>
                        {typeof description === 'string' ? <LangText langKey={description} /> : description}
                    </CustomAlertDialogDescription>
                </CustomAlertDialogHeader>
                <CustomAlertDialogFooter className='mt-4'>
                    <CustomButton
                        mode='text'
                        className='bg-gray-50 text-gray-500 hover:bg-gray-50'
                        size='sm'
                        onClick={handleCancel}
                    >
                        {<LangText langKey={cancelText} />}
                    </CustomButton>
                    <CustomButton size='sm' onClick={handleConfirm} color={mode === 'CONFIRM' ? 'primary' : 'error'}>
                        <LangText langKey={actionText} />
                    </CustomButton>
                </CustomAlertDialogFooter>
                {/* </form> */}
            </CustomAlertDialogContent>
        </CustomAlertDialog>
    )
}
