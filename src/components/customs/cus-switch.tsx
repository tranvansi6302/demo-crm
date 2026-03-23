import { useController, type UseControllerProps } from 'react-hook-form'
import { Switch } from '~/shadcn/switch'
import { cn } from '~/utils/cns'
import { CustomLabel } from './cus-label'
import LangText from '../lang-text'

interface CustomSwitchProps extends UseControllerProps<any> {
    label?: string
    className?: string
    activeText?: string
    inactiveText?: string
    onCheckedChange?: (checked: boolean) => void
}

export function CustomSwitch({
    control,
    name,
    defaultValue,
    rules,
    // label,
    className,
    activeText = 'ERP_COMMON_ACTIVE',
    inactiveText = 'ERP_COMMON_INACTIVE',
    onCheckedChange
}: CustomSwitchProps) {
    const { field } = useController({
        name,
        control,
        defaultValue,
        rules
    })

    // Handle 1 (active) / 2 (inactive) or boolean. Assuming 1 is active/true.
    const isChecked = field.value === 1 || field.value === true

    const handleCheckedChange = (checked: boolean) => {
        field.onChange(checked)
        onCheckedChange?.(checked)
    }

    return (
        <div className={cn('flex items-center gap-2', className)}>
            <Switch id={name} checked={isChecked} onCheckedChange={handleCheckedChange} />
            <CustomLabel
                htmlFor={name}
                className={cn('text-[12px] font-medium cursor-pointer', isChecked ? 'text-green-600' : 'text-red-600')}
            >
                {isChecked ? <LangText langKey={activeText} /> : <LangText langKey={inactiveText} />}
            </CustomLabel>
        </div>
    )
}
