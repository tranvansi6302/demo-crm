import { Plus, Minus } from 'lucide-react'
import { useState, useEffect } from 'react'
import { Button } from '~/shadcn/button'
import { cn } from '~/utils/cns'

interface QuantityInputProps {
    value: number
    onChange: (newValue: number) => void
    disabled?: boolean
}

export const QuantityInput = ({ value, onChange, disabled = false }: QuantityInputProps) => {
    const currentQty = value || 1
    const [inputValue, setInputValue] = useState(String(currentQty))

    // Sync internal state when external value changes (e.g., from increment/decrement buttons)
    useEffect(() => {
        setInputValue(String(currentQty))
    }, [currentQty])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value

        // Allow empty string or valid numbers
        if (newValue === '' || /^\d+$/.test(newValue)) {
            setInputValue(newValue)

            // If it's a valid number, update parent immediately
            if (newValue !== '' && !isNaN(parseInt(newValue, 10))) {
                const numValue = parseInt(newValue, 10)
                // Limit to range 1-100
                if (numValue >= 1 && numValue <= 100) {
                    onChange(numValue)
                } else if (numValue > 100) {
                    // Cap at 100
                    onChange(100)
                    setInputValue('100')
                }
            }
        }
    }

    const handleBlur = () => {
        // If empty or invalid, reset to minimum value of 1
        if (inputValue === '' || parseInt(inputValue, 10) < 1) {
            onChange(1)
            setInputValue('1')
        } else {
            // Ensure the value is synced and within range
            let numValue = parseInt(inputValue, 10)
            // Cap at 100 if exceeds
            if (numValue > 100) {
                numValue = 100
            }
            onChange(numValue)
            setInputValue(String(numValue))
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        // Allow: backspace, delete, tab, escape, enter, arrows
        if (
            ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(e.key) ||
            // Allow Ctrl/Cmd+A, Ctrl/Cmd+C, Ctrl/Cmd+V, Ctrl/Cmd+X
            ((e.ctrlKey || e.metaKey) && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase()))
        ) {
            return
        }
        // Prevent non-numeric input
        if (!/^\d$/.test(e.key)) {
            e.preventDefault()
        }
    }

    return (
        <div className={`flex items-center gap-1 h-7 px-1 }`}>
            {!disabled && (
                <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    disabled={disabled}
                    className={cn(
                        'h-5 w-5 rounded-full text-gray-500',
                        disabled ? 'bg-gray-100 opacity-50 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200'
                    )}
                    onClick={(e) => {
                        e.stopPropagation()
                        if (disabled) return
                        onChange(Math.max(1, currentQty - 1))
                    }}
                >
                    <Minus size={12} />
                </Button>
            )}

            <input
                type='text'
                value={inputValue}
                onChange={handleInputChange}
                onBlur={handleBlur}
                maxLength={100}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                className={cn(
                    'min-w-5 w-8 py-[4px] text-center text-xs font-medium bg-transparent outline-none focus:ring-0',
                    'border-b border-gray-400',
                    disabled ? 'cursor-not-allowed opacity-50' : 'cursor-text'
                )}
                onClick={(e) => {
                    e.stopPropagation()
                    // Select all text when clicking on input for easier editing
                    e.currentTarget.select()
                }}
            />

            {!disabled && (
                <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    disabled={disabled}
                    className={cn(
                        'h-5 w-5 rounded-full text-gray-500',
                        disabled ? 'bg-gray-100 opacity-50 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200'
                    )}
                    onClick={(e) => {
                        e.stopPropagation()
                        if (disabled) return
                        onChange(currentQty + 1)
                    }}
                >
                    <Plus size={12} />
                </Button>
            )}
        </div>
    )
}
