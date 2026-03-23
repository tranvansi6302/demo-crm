import { type Control, useController } from 'react-hook-form'
import { Input } from '~/shadcn/input'
import { cn } from '~/utils/cns'

interface CustomTimePickerProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: Control<any>
    name: string
    placeholder?: string
    className?: string
    errors?: any
    defaultValue?: string
}

export function CustomTimePicker({
    control,
    name,
    placeholder = 'HH:mm:ss',
    className,
    errors,
    defaultValue
}: CustomTimePickerProps) {
    const { field } = useController({
        control,
        name,
        defaultValue
    })

    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/[^0-9:]/g, '')

        // Auto-format as user types
        if (value.length === 2 && !value.includes(':')) {
            value = value + ':'
        } else if (value.length === 5 && value.split(':').length === 2) {
            value = value + ':'
        }

        field.onChange(value)
    }

    return (
        <div className={cn('w-full', className)}>
            <Input
                {...field}
                type='text'
                placeholder={placeholder}
                onChange={handleChange}
                maxLength={8}
                className={cn(errorResult ? 'border-destructive' : '')}
            />
            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}
