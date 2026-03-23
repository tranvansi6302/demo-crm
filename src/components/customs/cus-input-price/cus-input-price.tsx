import type { RegisterOptions, UseFormRegister } from 'react-hook-form'
import { Input } from '~/shadcn/input'

export const formatNumberInput = (value: string) => {
    if (!value) return ''
    const onlyNumber = value.replace(/\D/g, '')
    return onlyNumber.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

const unformatNumber = (value: string) => {
    return value.replace(/\./g, '')
}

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

export function CustomInputPrice({
    className,
    type = 'text',
    register,
    registerOptions,
    errors,
    name,
    placeholder,
    defaultValue,
    setValue,
    ...props
}: CustomInputProps & { setValue?: any }) {
    const registerResult = register && name ? register(name, registerOptions) : null
    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = unformatNumber(e.target.value)
        const formatted = formatNumberInput(raw)

        if (setValue && name) {
            setValue(name, raw, { shouldValidate: true })
        }

        e.target.value = formatted
    }

    return (
        <div className='w-full'>
            <Input
                {...props}
                {...registerResult}
                name={name}
                type={type}
                id={name}
                placeholder={placeholder}
                defaultValue={defaultValue ? formatNumberInput(String(defaultValue)) : ''}
                onChange={handleChange}
                className={`placeholder:text-sm rounded h-8 ${className} ${errorResult ? 'border-destructive' : ''}`}
            />
            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}
