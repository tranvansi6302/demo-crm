import { forwardRef } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '~/shadcn/dropdown-menu'
import { cn } from '~/utils/cns'

interface FilterOption {
    id: number
    name: string
}

interface FilterDropdownProps {
    keyAll?: boolean
    paramKey: string
    options?: FilterOption[]
    selectedValue?: string | null
    defaultLabel: string
    allLabel: React.ReactNode
    onChange: (key: string, value?: string) => void
    noBorder?: boolean
    className?: string
    open?: boolean
    onOpenChange?: (open: boolean) => void
}

export const CusSelectDropdown = forwardRef<HTMLButtonElement, FilterDropdownProps>(
    (
        {
            paramKey,
            options,
            selectedValue,
            defaultLabel,
            allLabel,
            onChange,
            keyAll = false,
            noBorder = false,
            className,
            open,
            onOpenChange
        },
        ref
    ) => {
        // console.log('selectedValue', selectedValue)

        const selectedName = selectedValue && options?.find((o) => String(o.id) == String(selectedValue))?.name
        const rootProps = open !== undefined ? { open, onOpenChange } : {}

        return (
            <DropdownMenu {...rootProps}>
                <DropdownMenuTrigger asChild>
                    <button
                        ref={ref}
                        className={cn(
                            'flex items-center gap-2 px-3 h-8 bg-white dark:bg-[#1E1E1E] rounded text-sm hover:bg-accent hover:text-accent-foreground min-w-[180px]',
                            !noBorder && 'border border-input',
                            className
                        )}
                    >
                        {/* icon filter */}
                        <svg className='h-4 w-4 text-muted-foreground' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                            <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={2}
                                d='M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z'
                            />
                        </svg>

                        <span className='flex-1 text-left truncate'>{selectedName || defaultLabel}</span>

                        <ChevronDown className='h-4 w-4 opacity-50 shrink-0' />
                    </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align='start' className='w-48'>
                    {/* All */}
                    <DropdownMenuItem
                        onClick={() => {
                            if (keyAll) {
                                onChange(paramKey, 'all')
                            } else {
                                onChange(paramKey)
                            }
                        }}
                    >
                        {allLabel}
                        {!selectedValue && <Check className='ml-auto h-4 w-4' />}
                    </DropdownMenuItem>

                    {options?.map((item) => (
                        <DropdownMenuItem key={item.id} onClick={() => onChange(paramKey, String(item.id))}>
                            {item.name}
                            {selectedValue === String(item.id) && <Check className='ml-auto h-4 w-4' />}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        )
    }
)
CusSelectDropdown.displayName = 'CusSelectDropdown'
