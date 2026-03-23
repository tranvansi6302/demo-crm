import * as React from 'react'
import {
    Dialog as BaseDialog,
    DialogTrigger as BaseDialogTrigger,
    DialogPortal as BaseDialogPortal,
    DialogOverlay as BaseDialogOverlay,
    DialogClose as BaseDialogClose,
    DialogContent as BaseDialogContent,
    DialogHeader as BaseDialogHeader,
    DialogFooter as BaseDialogFooter,
    DialogTitle as BaseDialogTitle,
    DialogDescription as BaseDialogDescription
} from '~/shadcn/dialog'

import { cn } from '~/utils/cns'

// =============================
// Root
// =============================
export interface CustomDialogProps extends React.ComponentProps<typeof BaseDialog> {}

export function CustomDialog({ ...props }: CustomDialogProps) {
    return <BaseDialog {...props} />
}

// =============================
// Trigger
// =============================
export interface CustomDialogTriggerProps extends React.ComponentProps<typeof BaseDialogTrigger> {}

export function CustomDialogTrigger({ ...props }: CustomDialogTriggerProps) {
    return <BaseDialogTrigger {...props} />
}

// =============================
// Portal
// =============================
export interface CustomDialogPortalProps extends React.ComponentProps<typeof BaseDialogPortal> {}

export function CustomDialogPortal({ ...props }: CustomDialogPortalProps) {
    return <BaseDialogPortal {...props} />
}

// =============================
// Overlay
// =============================
export interface CustomDialogOverlayProps extends React.ComponentProps<typeof BaseDialogOverlay> {}

export function CustomDialogOverlay({ className, ...props }: CustomDialogOverlayProps) {
    return <BaseDialogOverlay className={cn('bg-black/50', className)} {...props} />
}

// =============================
// Content
// =============================
export interface CustomDialogContentProps extends React.ComponentProps<typeof BaseDialogContent> {}

export function CustomDialogContent({ className, children, ...props }: CustomDialogContentProps) {
    return (
        <CustomDialogPortal>
            <CustomDialogOverlay />

            <BaseDialogContent
                // onEscapeKeyDown={(e) => e.preventDefault()}
                // onPointerDown={(e) => e.preventDefault()}
                onInteractOutside={(e) => e.preventDefault()}
                className={cn('bg-background p-6 rounded! shadow-lg border', className)}
                {...props}
            >
                {children}
            </BaseDialogContent>
        </CustomDialogPortal>
    )
}

// =============================
// Header
// =============================
export interface CustomDialogHeaderProps extends React.ComponentProps<typeof BaseDialogHeader> {}

export function CustomDialogHeader({ className, ...props }: CustomDialogHeaderProps) {
    return <BaseDialogHeader className={cn('mb-2', className)} {...props} />
}

// =============================
// Footer
// =============================
export interface CustomDialogFooterProps extends React.ComponentProps<typeof BaseDialogFooter> {}

export function CustomDialogFooter({ className, ...props }: CustomDialogFooterProps) {
    return <BaseDialogFooter className={cn('flex justify-end gap-2 mt-4', className)} {...props} />
}

// =============================
// Title
// =============================
export interface CustomDialogTitleProps extends React.ComponentProps<typeof BaseDialogTitle> {}

export function CustomDialogTitle({ className, ...props }: CustomDialogTitleProps) {
    return <BaseDialogTitle className={cn('text-lg font-semibold', className)} {...props} />
}

// =============================
// Description
// =============================
export interface CustomDialogDescriptionProps extends React.ComponentProps<typeof BaseDialogDescription> {}

export function CustomDialogDescription({ className, ...props }: CustomDialogDescriptionProps) {
    return <BaseDialogDescription className={cn('text-sm text-muted-foreground', className)} {...props} />
}

// =============================
// Close
// =============================
export interface CustomDialogCloseProps extends React.ComponentProps<typeof BaseDialogClose> {}

export function CustomDialogClose({ ...props }: CustomDialogCloseProps) {
    return <BaseDialogClose {...props} />
}

// =============================
// Export All
// =============================
export {
    CustomDialog as Dialog,
    CustomDialogTrigger as DialogTrigger,
    CustomDialogPortal as DialogPortal,
    CustomDialogOverlay as DialogOverlay,
    CustomDialogClose as DialogClose,
    CustomDialogContent as DialogContent,
    CustomDialogHeader as DialogHeader,
    CustomDialogFooter as DialogFooter,
    CustomDialogTitle as DialogTitle,
    CustomDialogDescription as DialogDescription
}
