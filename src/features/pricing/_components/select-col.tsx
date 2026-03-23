import React, { useCallback, useEffect, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '~/shadcn/dropdown-menu'
import { debounce } from './price-col'

interface FilterDropdownProps {
    options?: {
        id: number
        name: string
    }[]
    disabled?: boolean
    selectedValue?: number | null
    defaultLabel: string
    allLabel: React.ReactNode
    onChange: (value: number) => void
}

export function ColSelect({ options, selectedValue, defaultLabel, allLabel, onChange, disabled = false }: FilterDropdownProps) {
    const [internalValue, setInternalValue] = useState<string | undefined>(selectedValue ? String(selectedValue) : undefined)

    useEffect(() => {
        setInternalValue(selectedValue ? String(selectedValue) : undefined)
    }, [selectedValue])

    const debouncedOnChange = useCallback(
        debounce((value?: number) => {
            if (onChange) {
                onChange(value as number)
            }
        }, 500),
        [onChange]
    )

    const handleSelect = (value?: string) => {
        if (disabled) return
        setInternalValue(value)

        const numericValue = value ? Number(value) : undefined
        debouncedOnChange(numericValue)
    }

    const selectedName = internalValue ? options?.find((o) => o.id === Number(internalValue))?.name : null

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    disabled={disabled}
                    className={`flex items-center gap-2 px-0 h-6 bg-transparent dark:bg-[#1E1E1E] border border-l-0 border-r-0 border-t-0 border-input text-sm w-[100px] 
                        ${
                            disabled
                                ? 'opacity-50 cursor-not-allowed grayscale-[0.5]'
                                : 'hover:bg-accent hover:text-accent-foreground'
                        }`}
                >
                    <span className='flex-1 text-left truncate'>{selectedName || defaultLabel}</span>

                    <ChevronDown className='h-4 w-4 opacity-50 shrink-0' />
                </button>
            </DropdownMenuTrigger>

            {!disabled && (
                <DropdownMenuContent align='start' className='w-48'>
                    <DropdownMenuItem onClick={() => handleSelect(undefined)}>
                        {allLabel}
                        {!internalValue && <Check className='ml-auto h-4 w-4' />}
                    </DropdownMenuItem>

                    {options?.map((item) => (
                        <DropdownMenuItem key={item.id} onClick={() => handleSelect(String(item.id))}>
                            {item.name}
                            {internalValue === String(item.id) && <Check className='ml-auto h-4 w-4' />}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            )}
        </DropdownMenu>
    )
}
