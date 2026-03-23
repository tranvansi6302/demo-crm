import { useRef } from 'react'
import { CustomDialog, CustomDialogContent } from '~/components/customs/cus-dialog'
import { CustomButton } from '~/components/customs/cus-button'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface SuccessPopupProps {
    open: boolean
    onClose: () => void
    title: string
    description: string
}

export default function SuccessPopup({ open, onClose, title, description }: SuccessPopupProps) {
    const sectionRef = useRef<HTMLDivElement>(null)

    useEnterAsTab(sectionRef, {
        onActionShortcut: onClose
    })

    return (
        <CustomDialog open={open} onOpenChange={onClose}>
            <CustomDialogContent className='max-w-[400px] p-0 overflow-hidden border-none shadow-lg' ref={sectionRef}>
                <div className='flex flex-col items-center justify-center p-6 text-center bg-white dark:bg-[#1e1e1e]'>
                    <div className='w-full flex justify-center mb-4'>
                        <img
                            src='https://cdn-icons-gif.flaticon.com/11237/11237478.gif'
                            alt='Success'
                            className='w-24 h-24 object-contain'
                        />
                    </div>

                    <h3 className='text-xl font-bold text-gray-900 dark:text-gray-100 mb-2'>{title}</h3>

                    <p className='text-gray-500 dark:text-gray-400 text-sm mb-6 px-4'>{description}</p>

                    <CustomButton onClick={onClose} className='w-full rounded-full' size='default' color='primary'>
                        Đóng
                    </CustomButton>
                </div>
            </CustomDialogContent>
        </CustomDialog>
    )
}
