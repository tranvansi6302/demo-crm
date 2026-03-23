'use client'

import * as React from 'react'
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react'
import { cn } from '~/utils/cns'
import { Button } from '~/shadcn/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '~/shadcn/command'
import { Popover, PopoverContent, PopoverTrigger } from '~/shadcn/popover'

interface EmployeeComboboxProps {
    value?: number
    onChange: (value: number) => void
    options: { value: number; label: string }[]
    onSearchChange?: (search: string) => void
    placeholder?: string
    searchPlaceholder?: string
    className?: string
    disabled?: boolean
    isLoading?: boolean
}

export function EmployeeCombobox({
    value,
    onChange,
    options,
    onSearchChange,
    placeholder = 'Chọn nhân viên...',
    searchPlaceholder = 'Tìm kiếm...',
    className,
    disabled = false,
    isLoading = false
}: EmployeeComboboxProps) {
    const [open, setOpen] = React.useState(false)
    const [searchValue, setSearchValue] = React.useState('')

    const selectedOption = options.find((option) => option.value === value)

    const handleSearchChange = (search: string) => {
        setSearchValue(search)
        if (onSearchChange) {
            onSearchChange(search)
        }
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant='outline'
                    role='combobox'
                    aria-expanded={open}
                    className={cn(
                        'w-full justify-between h-8 font-normal',
                        !selectedOption && 'text-muted-foreground',
                        className
                    )}
                    disabled={disabled}
                >
                    <span className='truncate'>{selectedOption ? selectedOption.label : placeholder}</span>
                    <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
                </Button>
            </PopoverTrigger>
            <PopoverContent className='w-(--radix-popover-trigger-width) p-0' align='start'>
                <Command shouldFilter={false}>
                    <CommandInput placeholder={searchPlaceholder} value={searchValue} onValueChange={handleSearchChange} />
                    <CommandList>
                        {isLoading ? (
                            <div className='flex items-center justify-center py-6'>
                                <Loader2 className='h-4 w-4 animate-spin text-muted-foreground' />
                                <span className='ml-2 text-sm text-muted-foreground'>Đang tìm kiếm...</span>
                            </div>
                        ) : (
                            <>
                                <CommandEmpty>Không tìm thấy nhân viên.</CommandEmpty>
                                <CommandGroup>
                                    {options.map((option) => (
                                        <CommandItem
                                            key={option.value}
                                            value={String(option.value)}
                                            onSelect={() => {
                                                onChange(option.value)
                                                setOpen(false)
                                            }}
                                        >
                                            <Check
                                                className={cn(
                                                    'mr-2 h-4 w-4',
                                                    value === option.value ? 'opacity-100' : 'opacity-0'
                                                )}
                                            />
                                            {option.label}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </>
                        )}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
