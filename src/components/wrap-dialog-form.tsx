import type { ReactNode } from 'react'
import {
    CustomDialog,
    CustomDialogContent,
    CustomDialogDescription,
    CustomDialogHeader,
    CustomDialogTitle
} from './customs/cus-dialog'

export interface WrapDialogFormProps {
    open: boolean
    setOpen: (open: boolean) => void
    titleKey?: string
    descriptionKey?: string
    children: ReactNode
    className?: string
    width?: string
}

export function WrapDialogForm({ open, setOpen, titleKey, descriptionKey, children, width }: WrapDialogFormProps) {
    return (
        <CustomDialog open={open} onOpenChange={setOpen}>
            <CustomDialogContent style={{ width: width || '500px' }}>
                <CustomDialogHeader>
                    <CustomDialogTitle>{titleKey}</CustomDialogTitle>
                    {descriptionKey && <CustomDialogDescription>{descriptionKey}</CustomDialogDescription>}
                </CustomDialogHeader>

                <div className='grid gap-3'>{children}</div>
            </CustomDialogContent>
        </CustomDialog>
    )
}
