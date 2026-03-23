import * as LabelPrimitive from '@radix-ui/react-label'
import * as React from 'react'
import { Label } from '~/shadcn/label'
import { cn } from '~/utils/cns'

export interface CustomLabelProps extends React.ComponentProps<typeof LabelPrimitive.Root> {
    required?: boolean
}

function CustomLabel({ className, required, children, ...props }: CustomLabelProps & { children: React.ReactNode }) {
    return (
        <div className={cn('shrink-0', className)}>
            <Label className='text-gray-500 inline-block' {...props}>
                {children}
                {required && <span className='text-destructive text-xs ml-0.5'>*</span>}
            </Label>
        </div>
    )
}

export { CustomLabel }
