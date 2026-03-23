import React, { useEffect, useRef, useState } from 'react'
import { Textarea } from '~/shadcn/textarea'
import { cn } from '~/utils/cns'

interface DebouncedInputOptions {
    prefix?: string // ví dụ: '1234'
    prefixColor?: string // tailwind class, ví dụ: 'text-blue-600'
    lockPrefix?: boolean // có cho sửa / xóa prefix hay không
}

interface DebouncedInputProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
    value: string
    onChange: (value: string | number) => void
    debounce?: number
    options?: DebouncedInputOptions
    disabled?: boolean
    placeholder?: string
}

const DebouncedInput = ({
    value,
    onChange,
    debounce = 500,
    options,
    disabled,
    placeholder = '',
    className,
    ...props
}: DebouncedInputProps) => {
    const textareaRef = useRef<HTMLTextAreaElement | null>(null)
    const { prefix = '', prefixColor = '', lockPrefix = true } = options ?? {}
    const [innerValue, setInnerValue] = useState(prefix && !value?.startsWith(prefix) ? prefix : value)

    useEffect(() => {
        if (prefix && lockPrefix) {
            if (!value || !value.startsWith(prefix)) {
                setInnerValue(prefix)
            } else {
                setInnerValue(value)
            }
        } else {
            setInnerValue(value)
        }
    }, [value, prefix, lockPrefix])

    useEffect(() => {
        if (disabled) return
        const id = setTimeout(() => {
            if (innerValue !== value) {
                onChange(innerValue)
            }
        }, debounce)

        return () => clearTimeout(id)
    }, [innerValue, debounce, disabled])

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (disabled) return
        let val = e.target.value

        if (prefix && lockPrefix && !val.startsWith(prefix)) {
            val = prefix + val.slice(prefix.length)
        }

        setInnerValue(val)
    }

    const handleSelect = () => {
        if (disabled || !lockPrefix || !prefix) return

        const el = textareaRef.current
        if (!el) return

        if (el.selectionStart < prefix.length) {
            el.setSelectionRange(prefix.length, prefix.length)
        }
    }

    useEffect(() => {
        const el = textareaRef.current
        if (!el) return

        if (el.style.height === 'auto') return // Avoid loop if already auto
        el.style.height = 'auto'
        el.style.height = `${el.scrollHeight}px`
    }, [innerValue])

    return (
        <Textarea
            {...props}
            ref={textareaRef}
            value={innerValue}
            onChange={handleChange}
            onSelect={handleSelect}
            disabled={disabled}
            style={{
                border: 'none',
                boxShadow: 'none',
                background: 'transparent'
            }}
            placeholder={placeholder}
            className={cn(
                'w-full border-none shadow-none rounded-none px-2 py-1.5 text-sm bg-transparent',
                'focus-visible:ring-0 text-gray-700 min-h-5 resize-none disabled:opacity-90!',
                prefixColor,
                disabled && 'cursor-not-allowed opacity-80 text-gray-500',
                className
            )}
        ></Textarea>
    )
}

export default DebouncedInput
