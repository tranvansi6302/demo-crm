import * as React from 'react'
import { useController, type Control } from 'react-hook-form'
import { Check, ChevronsUpDown, X } from 'lucide-react'
import { cn } from '~/utils/cns'
import { Popover, PopoverContent, PopoverTrigger } from '~/shadcn/popover'
import { Button } from '~/shadcn/button'
import { Badge } from '~/shadcn/badge'
import { Input } from '~/shadcn/input'

/* ================= TYPES ================= */

export interface Option {
    label: string
    value: string | number
    children?: Option[]
}

interface CustomMultiSelectProps {
    control: Control<any>
    name: string
    options: Option[]
    placeholder?: string
    className?: string
    errors?: any
}

/* ================= HELPERS ================= */

// Filter tree nhưng vẫn giữ structure cha-con
const filterTree = (options: Option[], search: string): Option[] => {
    return options
        .map((option) => {
            const match = option.label.toLowerCase().includes(search.toLowerCase())

            if (option.children) {
                const filteredChildren = filterTree(option.children, search)

                if (match || filteredChildren.length > 0) {
                    return {
                        ...option,
                        children: filteredChildren
                    }
                }
            }

            return match ? option : null
        })
        .filter(Boolean) as Option[]
}

// Tìm label theo value (dùng cho badge)
const findOptionByValue = (options: Option[], value: string | number): Option | null => {
    for (const opt of options) {
        if (opt.value === value) return opt
        if (opt.children) {
            const found = findOptionByValue(opt.children, value)
            if (found) return found
        }
    }
    return null
}

/* ================= COMPONENT ================= */

export function CustomMultiSelectTree({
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

    const selectedValues = Array.isArray(field.value) ? field.value : []

    /* ===== SELECT LOGIC ===== */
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

    /* ===== FILTER ===== */
    const filteredOptions = filterTree(options, searchTerm)

    /* ===== RENDER TREE ===== */
    const renderOptions = (options: Option[], level = 0) => {
        return options.map((option) => {
            const isSelected = selectedValues.includes(option.value)

            return (
                <React.Fragment key={option.value}>
                    <div
                        className={cn(
                            'relative flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm hover:bg-accent',
                            isSelected ? 'bg-accent/50' : ''
                        )}
                        style={{ paddingLeft: 8 + level * 16 }}
                        onClick={() => handleSelect(option.value)}
                    >
                        <Check className={cn('mr-2 h-4 w-4', isSelected ? 'opacity-100' : 'opacity-0')} />
                        {option.label}
                    </div>

                    {option.children && renderOptions(option.children, level + 1)}
                </React.Fragment>
            )
        })
    }

    /* ===== ERROR ===== */
    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''

    /* ================= UI ================= */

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
                            'w-full justify-between h-auto min-h-8 rounded hover:bg-background px-3',
                            errorResult ? 'border-destructive' : ''
                        )}
                    >
                        <div className='flex flex-wrap gap-1'>
                            {selectedValues.length > 0 ? (
                                selectedValues.map((value: string | number) => {
                                    const option = findOptionByValue(options, value)

                                    return (
                                        <Badge key={value} variant='secondary' className='rounded'>
                                            {option?.label || value}

                                            <button
                                                className='ml-1 rounded-full'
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
                                renderOptions(filteredOptions)
                            )}
                        </div>
                    </div>
                </PopoverContent>
            </Popover>

            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}
