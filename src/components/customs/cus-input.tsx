import * as React from 'react'
import type { RegisterOptions, UseFormRegister } from 'react-hook-form'
import { Input } from '~/shadcn/input'

export interface CustomInputProps extends React.ComponentProps<'input'> {
    register?: UseFormRegister<any>
    registerOptions?: RegisterOptions
    type?: 'text' | 'password' | 'email' | 'number' | 'date' | 'url' | 'file'
    placeholder?: string
    className?: string
    name: string
    errors?: boolean | any
    defaultValue?: string
}

function CustomInput({
    className,
    type,
    register,
    registerOptions,
    errors,
    name,
    placeholder,
    defaultValue,
    ...props
}: CustomInputProps) {
    const registerResult = register && name ? register(name, registerOptions) : null
    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''
    return (
        <div className='w-full'>
            <Input
                className={`placeholder:text-sm rounded h-8 ${className} ${errorResult ? 'border-destructive ' : ''}`}
                name={name}
                type={type}
                id={name}
                // maxLength={300}
                {...props}
                {...registerResult}
                placeholder={placeholder}
                defaultValue={defaultValue}
            />
            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}

export { CustomInput }
