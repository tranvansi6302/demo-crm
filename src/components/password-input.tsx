import { Eye, EyeOff } from 'lucide-react'
import * as React from 'react'
import type { UseFormRegister } from 'react-hook-form'
import { Button } from '~/shadcn/button'
import { cn } from '~/utils/cns'

export interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
    register?: UseFormRegister<any>
    name?: string
    errors?: boolean | any
    defaultValue?: string
    ref?: React.Ref<HTMLInputElement>
}

export function PasswordInput({ className, disabled, ref, register, name, errors, defaultValue, ...props }: PasswordInputProps) {
    const [showPassword, setShowPassword] = React.useState(false)
    const registerResult = register && name ? register(name) : null
    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''

    return (
        <div className=''>
            <div className={cn('relative rounded-md', className)}>
                <input
                    type={showPassword ? 'text' : 'password'}
                    className={`${className} ${
                        errorResult ? 'border-destructive' : 'border-input'
                    } placeholder:text-muted-foreground focus-visible:ring-ring flex h-8 w-full rounded border bg-transparent px-3 py-1 text-sm shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-1 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50`}
                    id={name}
                    ref={ref}
                    disabled={disabled}
                    name={name}
                    defaultValue={defaultValue}
                    {...props}
                    {...registerResult}
                />
                <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    disabled={disabled}
                    className='text-muted-foreground absolute end-1 top-1/2 h-6 w-6 -translate-y-1/2 rounded-md'
                    onClick={() => setShowPassword((prev) => !prev)}
                >
                    {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </Button>
            </div>
            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}
