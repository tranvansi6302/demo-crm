import { Check, ChevronDown, Search } from 'lucide-react'
import { useEffect, useState, useRef, useMemo } from 'react'
import { type Control, useController } from 'react-hook-form'
import { cn } from '~/utils/cns'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '~/shadcn/dropdown-menu'
import { Input } from '~/shadcn/input'

interface CustomSearchableDropdownProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: Control<any>
    name: string
    options: { label: string; value: string | number }[]
    placeholder?: string
    searchPlaceholder?: string
    className?: string
    errors?: any
    defaultValue?: string | number
    disabled?: boolean
}

export function CustomSearchableDropdown({
    control,
    name,
    options,
    placeholder = 'Chọn...',
    searchPlaceholder = 'Tìm kiếm...',
    className,
    errors,
    defaultValue,
    disabled = false
}: CustomSearchableDropdownProps) {
    const { field } = useController({
        control,
        name,
        defaultValue,
        disabled
    })

    const [searchQuery, setSearchQuery] = useState('')
    const [open, setOpen] = useState(false)
    const searchInputRef = useRef<HTMLInputElement>(null)
    const [activeIndex, setActiveIndex] = useState(0)
    const listRef = useRef<HTMLDivElement>(null)

    // Auto-focus search input when dropdown opens
    useEffect(() => {
        if (open && searchInputRef.current) {
            setTimeout(() => {
                searchInputRef.current?.focus()
            }, 0)
            setActiveIndex(0) // Reset active index
        } else if (!open) {
            setSearchQuery('')
        }
    }, [open])

    // Reset active index when search changes
    useEffect(() => {
        setActiveIndex(0)
    }, [searchQuery])

    // Scroll active item into view
    useEffect(() => {
        if (open && listRef.current) {
            const activeElement = listRef.current.children[activeIndex] as HTMLElement
            if (activeElement) {
                // simple scrollIntoView might be enough, or custom logic to avoid jump
                activeElement.scrollIntoView({ block: 'nearest' })
            }
        }
    }, [activeIndex, open])

    // Helper to remove accents for better Vietnamese search
    const removeAccents = (str: string) => {
        return str
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D')
    }

    // Client-side filtering - instant search without API call
    const filteredOptions = useMemo(() => {
        if (!searchQuery.trim()) return options

        const search = removeAccents(searchQuery.toLowerCase())
        return options.filter((option) => {
            const label = removeAccents(option.label.toLowerCase())
            return label.includes(search)
        })
    }, [options, searchQuery])

    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''

    // Use original options to find selected value (not filtered)
    const selectedOption = options?.find((opt) => String(opt.value) === String(field.value))

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!filteredOptions || filteredOptions.length === 0) return

        if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActiveIndex((prev) => (prev + 1) % filteredOptions.length)
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActiveIndex((prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length)
        } else if (e.key === 'Enter') {
            e.preventDefault()
            const option = filteredOptions[activeIndex]
            if (option) {
                field.onChange(option.value)
                setOpen(false)
                setSearchQuery('')
            }
        }
    }

    const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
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
                        type='button'
                        disabled={disabled}
                        data-skip-enter
                        onKeyDown={handleTriggerKeyDown}
                        className={cn(
                            'flex  w-full items-center justify-between rounded border border-input bg-transparent px-3 py-1 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 h-8',
                            errorResult ? 'border-destructive' : ''
                        )}
                    >
                        {selectedOption ? (
                            <span className='line-clamp-1'>{selectedOption.label}</span>
                        ) : (
                            <span className='text-muted-foreground text-sm'>{placeholder}</span>
                        )}
                        <ChevronDown className='h-4 w-4 opacity-50 shrink-0' />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className='w-full min-w-[--radix-dropdown-menu-trigger-width] p-0'>
                    <div className='p-2 border-b'>
                        <div className='relative'>
                            <Search className='absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                            <Input
                                ref={searchInputRef}
                                placeholder={searchPlaceholder}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className='pl-8 h-8'
                                onClick={(e) => e.stopPropagation()}
                                onKeyDown={handleKeyDown}
                                autoFocus
                            />
                        </div>
                    </div>
                    <div ref={listRef} className='max-h-[200px] overflow-y-auto'>
                        {filteredOptions?.length > 0 ? (
                            filteredOptions.map((option, index) => {
                                const isSelected = String(field.value) === String(option.value)
                                return (
                                    <DropdownMenuItem
                                        key={`${index}_${String(option.value)}`}
                                        onSelect={() => {
                                            field.onChange(option.value)
                                            setOpen(false)
                                            setSearchQuery('')
                                        }}
                                        className={cn(
                                            'flex items-center justify-between cursor-pointer',
                                            index === activeIndex && 'bg-accent text-accent-foreground'
                                        )}
                                        onMouseEnter={() => setActiveIndex(index)}
                                    >
                                        {option.label}
                                        {isSelected && <Check className='h-4 w-4' />}
                                    </DropdownMenuItem>
                                )
                            })
                        ) : (
                            <div className='py-6 text-center text-sm text-muted-foreground'>Không tìm thấy kết quả</div>
                        )}
                    </div>
                </DropdownMenuContent>
            </DropdownMenu>
            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}
