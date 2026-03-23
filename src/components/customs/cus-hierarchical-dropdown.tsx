import * as React from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useController, type UseControllerProps } from 'react-hook-form'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger
} from '~/shadcn/dropdown-menu'
import { cn } from '~/utils/cns'

export interface HierarchicalOption {
    label: string
    value: string | number | boolean
    children?: HierarchicalOption[]
}

interface CustomHierarchicalDropdownProps extends UseControllerProps<any> {
    options: HierarchicalOption[]
    placeholder?: string
    className?: string
    errors?: any
    disabled?: boolean
    triggerClassName?: string
}

const RenderOptions = ({
    options,
    onSelect,
    selectedValue
}: {
    options: HierarchicalOption[]
    onSelect: (value: any) => void
    selectedValue: any
}) => {
    return (
        <>
            {options.map((option) => {
                const hasChildren = option.children && option.children.length > 0
                const isSelected = String(selectedValue) === String(option.value)

                if (hasChildren) {
                    return (
                        <DropdownMenuSub key={String(option.value)}>
                            <DropdownMenuSubTrigger className='flex items-center justify-between gap-2'>
                                <div className='flex items-center gap-2'>
                                    {option.label}
                                    {isSelected && <Check className='h-4 w-4 shrink-0' />}
                                </div>
                            </DropdownMenuSubTrigger>
                            <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                    <DropdownMenuItem
                                        disabled
                                        className='font-bold border-b rounded-none mb-1 cursor-not-allowed opacity-60'
                                    >
                                        {option.label}
                                    </DropdownMenuItem>
                                    <RenderOptions options={option.children!} onSelect={onSelect} selectedValue={selectedValue} />
                                </DropdownMenuSubContent>
                            </DropdownMenuPortal>
                        </DropdownMenuSub>
                    )
                }

                return (
                    <DropdownMenuItem
                        key={String(option.value)}
                        onSelect={() => onSelect(option.value)}
                        className='flex items-center justify-between'
                    >
                        {option.label}
                        {isSelected && <Check className='h-4 w-4 shrink-0' />}
                    </DropdownMenuItem>
                )
            })}
        </>
    )
}

export function CustomHierarchicalDropdown({
    control,
    name,
    options,
    placeholder,
    className,
    errors,
    defaultValue,
    rules,
    triggerClassName,
    disabled = false
}: CustomHierarchicalDropdownProps) {
    const [open, setOpen] = React.useState(false)

    const { field } = useController({
        name,
        control,
        defaultValue,
        rules,
        disabled
    })

    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''

    // Function to find selected label in a tree
    const findLabel = (opts: HierarchicalOption[], val: any): string | null => {
        for (const opt of opts) {
            if (String(opt.value) === String(val)) return opt.label
            if (opt.children) {
                const label = findLabel(opt.children, val)
                if (label) return label
            }
        }
        return null
    }

    const selectedLabel = React.useMemo(() => findLabel(options, field.value), [options, field.value])

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === 'Enter' && event.shiftKey) {
            event.preventDefault()
            event.stopPropagation()
        }
    }

    return (
        <div className={cn('w-full', className)}>
            <DropdownMenu open={disabled ? false : open} onOpenChange={setOpen}>
                <DropdownMenuTrigger asChild>
                    <button
                        disabled={disabled}
                        type='button'
                        data-skip-enter
                        onKeyDown={handleKeyDown}
                        className={cn(
                            'flex w-full items-center justify-between rounded border border-input bg-transparent px-3 py-1 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 h-8',
                            errorResult ? 'border-destructive' : '',
                            triggerClassName
                        )}
                    >
                        {selectedLabel ? (
                            <span className='line-clamp-1'>{selectedLabel}</span>
                        ) : (
                            <span className='text-muted-foreground text-sm'>{placeholder}</span>
                        )}
                        <ChevronDown className='h-4 w-4 opacity-50 shrink-0' />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className='w-full min-w-[var(--radix-dropdown-menu-trigger-width)]'>
                    {options && options.length > 0 ? (
                        <RenderOptions
                            options={options}
                            onSelect={(val) => {
                                field.onChange(val)
                                setOpen(false)
                            }}
                            selectedValue={field.value}
                        />
                    ) : (
                        <div className='px-2 py-2 text-sm text-muted-foreground'>Không có dữ liệu để chọn.</div>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}
