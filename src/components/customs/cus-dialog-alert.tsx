import * as React from 'react'
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog'
import { cn } from '~/utils/cns'
import { buttonVariants } from '~/shadcn/button'

export interface CustomAlertDialogProps extends React.ComponentProps<typeof AlertDialogPrimitive.Root> {}
export function CustomAlertDialog(props: CustomAlertDialogProps) {
    return <AlertDialogPrimitive.Root {...props} data-slot='alert-dialog' />
}

export interface CustomAlertDialogTriggerProps extends React.ComponentProps<typeof AlertDialogPrimitive.Trigger> {}
export function CustomAlertDialogTrigger(props: CustomAlertDialogTriggerProps) {
    return <AlertDialogPrimitive.Trigger {...props} data-slot='alert-dialog-trigger' />
}

export interface CustomAlertDialogPortalProps extends React.ComponentProps<typeof AlertDialogPrimitive.Portal> {}
export function CustomAlertDialogPortal(props: CustomAlertDialogPortalProps) {
    return <AlertDialogPrimitive.Portal {...props} data-slot='alert-dialog-portal' />
}

export interface CustomAlertDialogOverlayProps extends React.ComponentProps<typeof AlertDialogPrimitive.Overlay> {}
export function CustomAlertDialogOverlay({ className, ...props }: CustomAlertDialogOverlayProps) {
    return (
        <AlertDialogPrimitive.Overlay
            className={cn(
                'fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out',
                className
            )}
            {...props}
        />
    )
}

export interface CustomAlertDialogContentProps extends React.ComponentProps<typeof AlertDialogPrimitive.Content> {}
export function CustomAlertDialogContent({ className, ...props }: CustomAlertDialogContentProps) {
    return (
        <CustomAlertDialogPortal>
            <CustomAlertDialogOverlay />
            <AlertDialogPrimitive.Content
                className={cn(
                    'fixed top-1/2 left-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border p-6 shadow-lg bg-background data-[state=open]:animate-in data-[state=closed]:animate-out',
                    className
                )}
                {...props}
            />
        </CustomAlertDialogPortal>
    )
}

export interface CustomAlertDialogHeaderProps extends React.ComponentProps<'div'> {}
export function CustomAlertDialogHeader({ className, ...props }: CustomAlertDialogHeaderProps) {
    return <div className={cn('flex flex-col gap-2 text-center sm:text-left', className)} {...props} />
}

export interface CustomAlertDialogFooterProps extends React.ComponentProps<'div'> {}
export function CustomAlertDialogFooter({ className, ...props }: CustomAlertDialogFooterProps) {
    return <div className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...props} />
}

export interface CustomAlertDialogTitleProps extends React.ComponentProps<typeof AlertDialogPrimitive.Title> {}
export function CustomAlertDialogTitle({ className, ...props }: CustomAlertDialogTitleProps) {
    return <AlertDialogPrimitive.Title className={cn('text-lg font-semibold', className)} {...props} />
}

export interface CustomAlertDialogDescriptionProps extends Omit<React.ComponentProps<typeof AlertDialogPrimitive.Description>, 'children'> {
    children?: React.ReactNode
}
export function CustomAlertDialogDescription({ className, children, ...props }: CustomAlertDialogDescriptionProps) {
    return (
        <AlertDialogPrimitive.Description className={cn('text-sm text-muted-foreground', className)} {...props}>
            {children}
        </AlertDialogPrimitive.Description>
    )
}

export interface CustomAlertDialogActionProps extends React.ComponentProps<typeof AlertDialogPrimitive.Action> {}
export function CustomAlertDialogAction({ className, ...props }: CustomAlertDialogActionProps) {
    return <AlertDialogPrimitive.Action className={cn(buttonVariants(), className)} {...props} />
}

export interface CustomAlertDialogCancelProps extends React.ComponentProps<typeof AlertDialogPrimitive.Cancel> {}
export function CustomAlertDialogCancel({ className, ...props }: CustomAlertDialogCancelProps) {
    return <AlertDialogPrimitive.Cancel className={cn(buttonVariants({ variant: 'outline' }), className)} {...props} />
}
