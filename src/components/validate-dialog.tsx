import { AlertCircle } from 'lucide-react'
import {
    CustomAlertDialog,
    CustomAlertDialogContent,
    CustomAlertDialogDescription,
    CustomAlertDialogFooter,
    CustomAlertDialogHeader,
    CustomAlertDialogTitle
} from '~/components/customs/cus-dialog-alert'
import { useDialogValidateStore } from '~/stores/dialog-validate.store'
import { CustomButton } from './customs/cus-button'

export function ValidateDialog() {
    const { openValidateDialog, closeValidateDialog, title, description, actionText, onClose } = useDialogValidateStore()

    const handleClose = () => {
        closeValidateDialog()
        if (onClose) onClose()
    }

    return (
        <CustomAlertDialog open={openValidateDialog} onOpenChange={closeValidateDialog}>
            <CustomAlertDialogContent className='w-[500px]'>
                <CustomAlertDialogHeader>
                    <CustomAlertDialogTitle>
                        <div className='flex text-[15px] items-center gap-2 text-gray-600'>{title}</div>
                    </CustomAlertDialogTitle>

                    <CustomAlertDialogDescription className='text-sm text-center mt-4 text-orange-600 p-4 rounded font-semibold bg-orange-50'>
                        {typeof description === 'string' ? description : description}
                    </CustomAlertDialogDescription>
                </CustomAlertDialogHeader>
                <CustomAlertDialogFooter className='mt-4'>
                    <CustomButton size={'sm'} mode='soft' onClick={handleClose} color='error'>
                        {actionText}
                    </CustomButton>
                </CustomAlertDialogFooter>
            </CustomAlertDialogContent>
        </CustomAlertDialog>
    )
}
