import * as SeparatorPrimitive from '@radix-ui/react-separator'
import * as React from 'react'
import { Separator } from '~/shadcn/separator'

export interface CustomSeparatorProps extends React.ComponentProps<typeof SeparatorPrimitive.Root> {}

function CustomSeparator({ className, orientation = 'horizontal', decorative = true, ...props }: CustomSeparatorProps) {
    return <Separator className={className} orientation={orientation} decorative={decorative} {...props} />
}

export { CustomSeparator }
