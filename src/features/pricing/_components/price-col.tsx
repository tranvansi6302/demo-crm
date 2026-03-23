import React, { useCallback, useEffect, useState } from 'react'
import { Input } from '~/shadcn/input'

interface PriceColProps {
    initialPrice?: number
    disabled?: boolean
    onChange?: (value: number) => void
    className?: string
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void
    autoFocus?: boolean
    onCommit?: () => void
    colorDigit?: string
    width?: string
}

const MAX_PRICE = 1000000000

const PriceCol: React.FC<PriceColProps> = ({
    initialPrice = 0,
    onChange,
    disabled = false,
    className,
    autoFocus = false,
    onCommit,
    colorDigit = 'text-gray-600',
    width = 'w-[120px]'
}) => {
    const [displayValue, setDisplayValue] = useState<string>('')

    useEffect(() => {
        if (initialPrice !== undefined) {
            // Giới hạn cả giá trị khởi tạo nếu cần
            const val = Math.min(initialPrice, MAX_PRICE)
            setDisplayValue(formatNumber(val.toString()))
        }
    }, [initialPrice])

    function formatNumber(value: string) {
        if (!value) return ''
        const cleanValue = value.replace(/\D/g, '')
        return cleanValue.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    }

    const debouncedOnChange = useCallback(
        debounce((val: number) => {
            if (onChange) onChange(val)
        }, 500), // Delay 500ms
        [onChange]
    )

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputVal = e.target.value
        let numericValue = Number(inputVal.replace(/\D/g, ''))

        if (numericValue > MAX_PRICE) {
            numericValue = MAX_PRICE
        }

        const formatted = formatNumber(numericValue.toString())
        setDisplayValue(formatted)

        console.log('numericValue', numericValue)
        debouncedOnChange(numericValue)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            debouncedOnChange.flush() // BẮT BUỘC
            onCommit?.() // báo là giá đã xong
        }
    }

    return (
        <div className={`flex items-center gap-2 animate-in fade-in duration-300 ${width}`}>
            <div className='relative w-full'>
                <Input
                    disabled={disabled}
                    type='text'
                    value={displayValue}
                    onChange={handleChange}
                    autoFocus={autoFocus}
                    className={`h-6 w-full text-right pr-5 font-medium rounded-none border-l-0 border-r-0 border-t-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 focus:border-transparent shadow-none ${className}`}
                    placeholder='0'
                    onKeyDown={handleKeyDown}
                />
                <span className={`absolute right-2 top-1/2 -translate-y-1/2 font-bold ${colorDigit}`}>₫</span>
            </div>
        </div>
    )
}

// Hàm helper debounce đơn giản
export function debounce<T extends (...args: any[]) => void>(fn: T, ms: number) {
    let timeoutId: ReturnType<typeof setTimeout> | null = null
    let lastArgs: Parameters<T>
    let lastThis: any

    const debounced = function (this: any, ...args: Parameters<T>) {
        lastArgs = args
        lastThis = this

        if (timeoutId) clearTimeout(timeoutId)

        timeoutId = setTimeout(() => {
            fn.apply(lastThis, lastArgs)
            timeoutId = null
        }, ms)
    }

    debounced.flush = () => {
        if (timeoutId) {
            clearTimeout(timeoutId)
            fn.apply(lastThis, lastArgs)
            timeoutId = null
        }
    }

    debounced.cancel = () => {
        if (timeoutId) {
            clearTimeout(timeoutId)
            timeoutId = null
        }
    }

    return debounced
}

export default PriceCol
