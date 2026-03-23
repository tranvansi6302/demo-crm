import { useController } from 'react-hook-form'
import { RadioGroup, RadioGroupItem } from '~/shadcn/radio-group'
import { CustomLabel } from './cus-label'

interface CustomRadioGroupProps {
    name: string
    control: any // Thay thế any bằng Control<TFieldValues>
    options: { label: string; value: boolean | string }[] // options chứa giá trị boolean/string
    className?: string
}
export const CustomRadioGroupV2 = ({ name, control, options, className }: CustomRadioGroupProps) => {
    const { field } = useController({ name, control })

    return (
        <RadioGroup
            className={`flex gap-4 ${className ?? ''}`}
            value={String(field.value)} // giữ string để khớp RadioGroup
            onValueChange={(val) => {
                field.onChange(Number(val))
            }}
            onBlur={field.onBlur}
        >
            {options.map((option) => {
                const valueStr = String(option.value)
                return (
                    <div key={valueStr} className='flex items-center gap-2'>
                        <RadioGroupItem value={valueStr} id={`${name}-${valueStr}`} />
                        <CustomLabel htmlFor={`${name}-${valueStr}`} className='cursor-pointer text-sm'>
                            {option.label}
                        </CustomLabel>
                    </div>
                )
            })}
        </RadioGroup>
    )
}
