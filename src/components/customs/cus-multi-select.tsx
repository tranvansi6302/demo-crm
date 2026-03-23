import { Check, ChevronsUpDown, X } from 'lucide-react'
import * as React from 'react'
import { useController, type Control } from 'react-hook-form'

import { Badge } from '~/shadcn/badge'
import { Button } from '~/shadcn/button'
import { Input } from '~/shadcn/input'
import { Popover, PopoverContent, PopoverTrigger } from '~/shadcn/popover'
import { cn } from '~/utils/cns'

export interface Option {
    label: string
    value: string | number
}

interface CustomMultiSelectProps {
    control: Control<any>
    name: string
    options: Option[]
    placeholder?: string
    className?: string
    errors?: any
}

export function CustomMultiSelect({
    control,
    name,
    options,
    placeholder = 'Select items...',
    className,
    errors
}: CustomMultiSelectProps) {
    const { field } = useController({
        name,
        control
    })

    const [open, setOpen] = React.useState(false)
    const [searchTerm, setSearchTerm] = React.useState('')

    // Ensure selectedValues is always an array
    const selectedValues = Array.isArray(field.value) ? field.value : []

    const handleSelect = (value: string | number) => {
        const newSelectedValues = selectedValues.includes(value)
            ? selectedValues.filter((item: string | number) => item !== value)
            : [...selectedValues, value]
        field.onChange(newSelectedValues)
    }

    const handleRemove = (value: string | number) => {
        const newSelectedValues = selectedValues.filter((item: string | number) => item !== value)
        field.onChange(newSelectedValues)
    }

    const filteredOptions = options.filter((option) => option.label.toLowerCase().includes(searchTerm.toLowerCase()))

    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''

    return (
        <div className={cn('w-full', className)}>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant='outline'
                        size='sm'
                        role='combobox'
                        aria-expanded={open}
                        className={cn(
                            'w-full justify-between h-auto min-h-8 rounded hover:bg-background px-3 ',
                            errorResult ? 'border-destructive' : ''
                        )}
                    >
                        <div className='flex flex-wrap'>
                            {selectedValues.length > 0 ? (
                                selectedValues.map((value: string | number) => {
                                    const option = options.find((opt) => opt.value === value)
                                    return (
                                        <Badge
                                            key={value}
                                            variant='secondary'
                                            className='rounded'
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleRemove(value)
                                            }}
                                        >
                                            {option?.label || value}
                                            <button
                                                className='ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        handleRemove(value)
                                                    }
                                                }}
                                                onMouseDown={(e) => {
                                                    e.preventDefault()
                                                    e.stopPropagation()
                                                }}
                                                onClick={(e) => {
                                                    e.preventDefault()
                                                    e.stopPropagation()
                                                    handleRemove(value)
                                                }}
                                            >
                                                <X className='h-3 w-3 text-muted-foreground hover:text-foreground' />
                                            </button>
                                        </Badge>
                                    )
                                })
                            ) : (
                                <span className='text-muted-foreground font-normal'>{placeholder}</span>
                            )}
                        </div>
                        <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className='w-[var(--radix-popover-trigger-width)] p-0' align='start'>
                    <div className='flex flex-col'>
                        <div className='px-3 py-2 border-b'>
                            <Input
                                placeholder='Search...'
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className='h-8'
                            />
                        </div>
                        <div className='max-h-64 overflow-y-auto p-1'>
                            {filteredOptions.length === 0 ? (
                                <div className='py-6 text-center text-sm text-muted-foreground'>No item found.</div>
                            ) : (
                                filteredOptions.map((option) => (
                                    <div
                                        key={option.value}
                                        className={cn(
                                            'relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                                            selectedValues.includes(option.value) ? 'bg-accent/50' : ''
                                        )}
                                        onClick={() => handleSelect(option.value)}
                                    >
                                        <Check
                                            className={cn(
                                                'mr-2 h-4 w-4',
                                                selectedValues.includes(option.value) ? 'opacity-100' : 'opacity-0'
                                            )}
                                        />
                                        {option.label}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}
