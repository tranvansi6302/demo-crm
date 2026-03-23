import { type ComponentPropsWithoutRef, type ElementRef, forwardRef } from 'react'
import { Checkbox } from '~/shadcn/checkbox'
import { CustomLabel } from './cus-label'
import { cn } from '~/utils/cns'

interface CustomCheckboxProps extends ComponentPropsWithoutRef<typeof Checkbox> {
    label?: string
    required?: boolean
    error?: string
    labelClassName?: string
}

export const CustomCheckbox = forwardRef<ElementRef<typeof Checkbox>, CustomCheckboxProps>(
    ({ label, required, error, className, labelClassName, id, ...props }, ref) => {
        const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`

        return (
            <div className='flex items-center gap-1 cursor-pointer'>
                <Checkbox
                    ref={ref}
                    id={checkboxId}
                    className={cn(
                        'data-[state=checked]:bg-primary data-[state=checked]:border-primary',
                        error && 'border-red-500',
                        className
                    )}
                    {...props}
                />
                {label && (
                    <CustomLabel
                        htmlFor={checkboxId}
                        required={required}
                        className={cn('cursor-pointer mb-0 mx-1', labelClassName)}
                    >
                        {label}
                    </CustomLabel>
                )}
                {error && <span className='text-xs text-red-500'>{error}</span>}
            </div>
        )
    }
)

CustomCheckbox.displayName = 'CustomCheckbox'
