import { useEffect, useState } from 'react'
import { Input } from '~/shadcn/input'

function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value)
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay)
        return () => clearTimeout(handler)
    }, [value, delay])
    return debouncedValue
}

export const QuotationInputs = ({
    node,
    disabled = false,
    onUpdateField,
    className
}: {
    node: any
    onUpdateField: (id: number, field: string, value: any) => void
    disabled?: boolean
    className?: string
}) => {
    const [name, setName] = useState(node.qdContractorName || '')

    const dName = useDebounce(name, 400)

    useEffect(() => {
        if (disabled) return
        if (dName !== (node.qdContractorName || '')) onUpdateField(node.id, 'qdContractorName', dName)
    }, [dName])

    useEffect(() => {
        setName(node.qdContractorName || '')
    }, [node.qdContractorName, node.qdContractorPrice])

    return (
        <>
            <Input
                className={`h-6 w-30 text-xs border px-0 outline-none border-l-0 border-r-0 border-t-0 rounded-none
                focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 focus:border-transparent shadow-none
                disabled:90 ${className}`}
                placeholder='Nhập tên...'
                disabled={disabled}
                value={name}
                onChange={(e) => {
                    if (disabled) return
                    setName(e.target.value)
                }}
            />
        </>
    )
}
