import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Textarea } from '~/shadcn/textarea'

const DebouceTextarea = ({
    defaultValue,
    readOnly = false,
    className,
    style,
    onChange,
    onKeyDown
}: {
    defaultValue: string
    readOnly?: boolean
    className?: string
    style?: React.CSSProperties
    onChange?: (value: string) => void
    onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void
}) => {
    const [value, setValue] = useState(defaultValue)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const adjustHeight = () => {
        const element = textareaRef.current
        if (element) {
            element.style.height = 'auto'
            element.style.height = element.scrollHeight + 'px'
        }
    }

    useLayoutEffect(() => {
        adjustHeight()
    }, [value])

    // Removed ResizeObserver for performance optimization with large lists
    // const element = textareaRef.current
    // if (!element) return
    // const resizeObserver = new ResizeObserver((entries) => { ... })
    // resizeObserver.observe(element)
    // return () => resizeObserver.disconnect()

    useEffect(() => {
        const handler = setTimeout(() => {
            if (onChange && value !== defaultValue) {
                onChange(value)
            }
        }, 300)

        return () => clearTimeout(handler) // Clear timeout nếu user tiếp tục gõ
    }, [value, onChange, defaultValue])

    useEffect(() => {
        setValue(defaultValue)
    }, [defaultValue])

    return (
        <Textarea
            ref={textareaRef}
            value={value}
            readOnly={readOnly}
            className={`${className} min-h-10 resize-none overflow-hidden focus-visible:ring-0! text-gray-700 disabled:opacity-90! border-none shadow-none rounded-none`}
            style={style}
            rows={1}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    if (onChange && value !== defaultValue) {
                        onChange(value)
                    }
                }
                onKeyDown?.(e)
            }}
            onInput={() => {
                adjustHeight()
            }}
            onChange={(e) => setValue(e.target.value)}
        />
    )
}

export default DebouceTextarea
