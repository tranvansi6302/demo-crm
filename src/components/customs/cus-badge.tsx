import * as React from 'react'
import { Badge, badgeVariants } from '~/shadcn/badge'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '~/utils/cns'

const customBadgeVariants = cva('', {
    variants: {},
    defaultVariants: {}
})

export interface CustomBadgeProps
    extends React.ComponentProps<'span'>,
        VariantProps<typeof badgeVariants>,
        VariantProps<typeof customBadgeVariants> {
    asChild?: boolean
}

function CustomBadge({ className, variant, asChild = false, ...props }: CustomBadgeProps) {
    return <Badge className={cn(customBadgeVariants(), className)} variant={variant} asChild={asChild} {...props} />
}

export { CustomBadge, customBadgeVariants }

