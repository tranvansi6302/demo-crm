import React, { useEffect, useRef, useState } from 'react'
import { cn } from '~/utils/cns'

interface Props {
    /** Chuỗi options ngăn cách bởi <br>, ví dụ: "TCVN 123<br>ISO 456" */
    optionsValue: string
    /** Giá trị đang được chọn (1 option đơn) */
    selectedValue: string
    readOnly?: boolean
    className?: string
    style?: React.CSSProperties
    onChange?: (value: string) => void
}

const RadioChipSelect = ({ optionsValue, selectedValue, readOnly = false, className, style, onChange }: Props) => {
    const parseOptions = (val: string): string[] =>
        val ? val.split('<br>').map((s) => s.trim()).filter(Boolean) : []

    const options = parseOptions(optionsValue)

    const [selected, setSelected] = useState<string>(selectedValue || '')

    useEffect(() => {
        setSelected(selectedValue || '')
    }, [selectedValue])

    // Auto-check nếu chỉ có 1 option và chưa có giá trị
    useEffect(() => {
        if (options.length === 1 && !selected) {
            setSelected(options[0])
            onChange?.(options[0])
        }
    }, [optionsValue])

    const handleSelect = (opt: string) => {
        if (readOnly) return
        setSelected(opt)
        onChange?.(opt)
    }

    // --- Không có options: input text tự do ---
    if (options.length === 0) {
        return (
            <FreeInput
                value={selected}
                readOnly={readOnly}
                className={className}
                style={style}
                onChange={(v) => {
                    setSelected(v)
                    onChange?.(v)
                }}
            />
        )
    }

    // --- Có options (>= 1): hiển thị radio ---
    return (
        <div className={cn('flex flex-col gap-0.5 px-2 py-1 min-h-[32px]', className)} style={style}>
            {options.map((opt, index) => {
                const isChecked = selected === opt
                return (
                    <button
                        key={index}
                        type='button'
                        disabled={readOnly}
                        onClick={() => handleSelect(opt)}
                        className={cn(
                            'inline-flex items-start gap-1.5 text-xs text-left transition-colors w-full',
                            'cursor-pointer select-none',
                            isChecked ? 'text-primary font-medium' : 'text-gray-700 hover:text-blue-600',
                            readOnly && 'cursor-default pointer-events-none'
                        )}
                    >
                        <span
                            className={cn(
                                'inline-flex items-center justify-center size-3 rounded-full border flex-shrink-0 mt-[1px]',
                                isChecked ? 'border-primary' : 'border-gray-400'
                            )}
                        >
                            {isChecked && <span className='block size-1.5 rounded-full bg-primary' />}
                        </span>
                        <span className='whitespace-normal break-words leading-snug'>{opt}</span>
                    </button>
                )
            })}
        </div>
    )
}

/** Input text tự do với debounce nhẹ */
const FreeInput = ({
    value,
    readOnly = false,
    className,
    style,
    onChange
}: {
    value: string
    readOnly?: boolean
    className?: string
    style?: React.CSSProperties
    onChange: (v: string) => void
}) => {
    const [local, setLocal] = useState(value)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        setLocal(value)
    }, [value])

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const v = e.target.value
        setLocal(v)
        if (timerRef.current) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => onChange(v), 300)
    }

    if (readOnly) {
        return (
            <div
                className={cn('px-2 py-1.5 min-h-[32px] text-sm text-gray-700 whitespace-pre-wrap break-words w-full', className)}
                style={style}
            >
                {local || ''}
            </div>
        )
    }

    return (
        <textarea
            value={local}
            onChange={handleChange}
            rows={1}
            placeholder=''
            className={cn(
                'w-full resize-none text-sm bg-transparent outline-none border-none focus:ring-0 px-2 py-1 min-h-[32px] leading-snug text-gray-700',
                className
            )}
            style={style}
        />
    )
}

export default RadioChipSelect
