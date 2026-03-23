import * as React from 'react'
import type { RegisterOptions, UseFormRegister } from 'react-hook-form'
import { Textarea } from '~/shadcn/textarea'

export interface CustomTextareaProps extends React.ComponentProps<'textarea'> {
    register?: UseFormRegister<any>
    registerOptions?: RegisterOptions
    placeholder?: string
    rows?: number
    className?: string
    name: string
    errors?: boolean | any
    defaultValue?: string
}

function CustomTextarea({
    className,
    register,
    registerOptions,
    errors,
    name,
    placeholder,
    rows,
    defaultValue,
    ...props
}: CustomTextareaProps) {
    const registerResult = register && name ? register(name, registerOptions) : null
    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''
    return (
        <div className='w-full'>
            <Textarea
                className={`placeholder:text-sm rounded ${className} ${errorResult ? 'border-destructive' : ''}`}
                name={name}
                id={name}
                {...props}
                {...registerResult}
                placeholder={placeholder}
                defaultValue={defaultValue}
                rows={rows}
            />
            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}

export { CustomTextarea }
