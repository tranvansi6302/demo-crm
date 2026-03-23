import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2Icon } from 'lucide-react'
import * as React from 'react'
import { buttonVariants } from '~/shadcn/button'
import { cn } from '~/utils/cns'

const customButtonVariants = cva(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*="size-"])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
    {
        variants: {
            color: {
                primary: '',
                info: '',
                success: '',
                error: '',
                warning: ''
            },
            mode: {
                text: '',
                outline: 'border',
                solid: '',
                soft: ''
            }
        },
        compoundVariants: [
            // Primary variants
            {
                color: 'primary',
                mode: 'text',
                class: 'text-primary hover:bg-primary/10 dark:hover:bg-primary/20'
            },
            {
                color: 'primary',
                mode: 'outline',
                class: 'border-primary text-primary bg-transparent hover:bg-primary/10 dark:hover:bg-primary/20'
            },
            {
                color: 'primary',
                mode: 'solid',
                class: 'bg-primary text-primary-foreground hover:bg-primary/90 dark:hover:bg-primary/80'
            },
            {
                color: 'primary',
                mode: 'soft',
                class: 'bg-primary/10 text-primary hover:bg-primary/15 dark:bg-primary/20 dark:hover:bg-primary/25'
            },
            // Info variants
            {
                color: 'info',
                mode: 'text',
                class: 'text-blue-600 bg-transparent hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/30'
            },
            {
                color: 'info',
                mode: 'outline',
                class: 'border-blue-600 text-blue-600 bg-transparent hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-950/30'
            },
            {
                color: 'info',
                mode: 'solid',
                class: 'bg-blue-600 text-white hover:bg-blue-700 hover:text-white dark:bg-blue-500 dark:hover:bg-blue-600 dark:text-white'
            },
            {
                color: 'info',
                mode: 'soft',
                class: 'bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950/30 dark:text-blue-400 dark:hover:bg-blue-950/40'
            },
            // Success variants
            {
                color: 'success',
                mode: 'text',
                class: 'text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950/30'
            },
            {
                color: 'success',
                mode: 'outline',
                class: 'border-green-600 text-green-600 bg-transparent hover:bg-green-50 dark:border-green-400 dark:text-green-400 dark:hover:bg-green-950/30'
            },
            {
                color: 'success',
                mode: 'solid',
                class: 'bg-green-600 text-white hover:bg-green-700 hover:text-white dark:bg-green-500 dark:hover:bg-green-600 dark:text-white'
            },
            {
                color: 'success',
                mode: 'soft',
                class: 'bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-950/30 dark:text-green-400 dark:hover:bg-green-950/40'
            },
            // Error variants
            {
                color: 'error',
                mode: 'text',
                class: 'text-red-600 bg-transparent hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30'
            },
            {
                color: 'error',
                mode: 'outline',
                class: 'border-red-600 text-red-600 bg-transparent hover:bg-red-50 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-950/30'
            },
            {
                color: 'error',
                mode: 'solid',
                class: 'bg-red-600 text-white hover:bg-red-700 hover:text-white dark:bg-red-500 dark:hover:bg-red-600 dark:text-white'
            },
            {
                color: 'error',
                mode: 'soft',
                class: 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/40'
            },
            // Warning variants
            {
                color: 'warning',
                mode: 'text',
                class: 'text-amber-600 bg-transparent hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/30'
            },
            {
                color: 'warning',
                mode: 'outline',
                class: 'border-amber-600 text-amber-600 bg-transparent hover:bg-amber-50 dark:border-amber-400 dark:text-amber-400 dark:hover:bg-amber-950/30'
            },
            {
                color: 'warning',
                mode: 'solid',
                class: 'bg-amber-600 text-white hover:bg-amber-700 hover:text-white dark:bg-amber-500 dark:hover:bg-amber-600 dark:text-white'
            },
            {
                color: 'warning',
                mode: 'soft',
                class: 'bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-400 dark:hover:bg-amber-950/40'
            }
        ],
        defaultVariants: {
            color: 'primary',
            mode: 'solid'
        }
    }
)

export interface CustomButtonProps
    extends Omit<React.ComponentProps<'button'>, 'variant' | 'color'>,
        VariantProps<typeof customButtonVariants> {
    asChild?: boolean
    size?: VariantProps<typeof buttonVariants>['size']
    isLoading?: boolean
}

function CustomButton({
    className,
    color,
    mode,
    size,
    asChild = false,
    isLoading = false,
    disabled,
    children,
    ...props
}: CustomButtonProps) {
    const Comp = asChild ? Slot : 'button'
    return (
        <Comp
            data-slot='button'
            className={cn(buttonVariants({ size }), customButtonVariants({ color, mode }), `rounded`, className)}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading && <Loader2Icon className='animate-spin' />}
            {children}
        </Comp>
    )
}

export { CustomButton, customButtonVariants }
