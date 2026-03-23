import * as React from 'react'
import {
    Sheet,
    SheetTrigger,
    SheetClose,
    SheetContent,
    SheetHeader,
    SheetFooter,
    SheetTitle,
    SheetDescription
} from '~/shadcn/sheet'
import * as SheetPrimitive from '@radix-ui/react-dialog'

export interface CustomSheetProps extends React.ComponentProps<typeof SheetPrimitive.Root> {}

function CustomSheet({ ...props }: CustomSheetProps) {
    return <Sheet {...props} />
}

export interface CustomSheetTriggerProps extends React.ComponentProps<typeof SheetPrimitive.Trigger> {}

function CustomSheetTrigger({ ...props }: CustomSheetTriggerProps) {
    return <SheetTrigger {...props} />
}

export interface CustomSheetCloseProps extends React.ComponentProps<typeof SheetPrimitive.Close> {}

function CustomSheetClose({ ...props }: CustomSheetCloseProps) {
    return <SheetClose {...props} />
}

export interface CustomSheetContentProps extends React.ComponentProps<typeof SheetPrimitive.Content> {
    side?: 'top' | 'right' | 'bottom' | 'left'
}

function CustomSheetContent({ className, children, side = 'right', ...props }: CustomSheetContentProps) {
    return (
        <SheetContent className={className} side={side} {...props}>
            {children}
        </SheetContent>
    )
}

export interface CustomSheetHeaderProps extends React.ComponentProps<'div'> {}

function CustomSheetHeader({ className, ...props }: CustomSheetHeaderProps) {
    return <SheetHeader className={className} {...props} />
}

export interface CustomSheetFooterProps extends React.ComponentProps<'div'> {}

function CustomSheetFooter({ className, ...props }: CustomSheetFooterProps) {
    return <SheetFooter className={className} {...props} />
}

export interface CustomSheetTitleProps extends React.ComponentProps<typeof SheetPrimitive.Title> {}

function CustomSheetTitle({ className, ...props }: CustomSheetTitleProps) {
    return <SheetTitle className={className} {...props} />
}

export interface CustomSheetDescriptionProps extends React.ComponentProps<typeof SheetPrimitive.Description> {}

function CustomSheetDescription({ className, ...props }: CustomSheetDescriptionProps) {
    return <SheetDescription className={className} {...props} />
}

export {
    CustomSheet,
    CustomSheetTrigger,
    CustomSheetClose,
    CustomSheetContent,
    CustomSheetHeader,
    CustomSheetFooter,
    CustomSheetTitle,
    CustomSheetDescription
}
