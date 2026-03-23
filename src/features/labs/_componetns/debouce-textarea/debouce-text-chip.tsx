import React, { useEffect, useState } from 'react'

interface Props {
    defaultValue: string
    readOnly?: boolean
    className?: string
    style?: React.CSSProperties
    onChange?: (value: string) => void
}

const DebounceChipInput = ({ defaultValue, readOnly = false, className, style, onChange }: Props) => {
    const [chips, setChips] = useState<string[]>([])
    const [input, setInput] = useState('')

    // parse defaultValue -> chips
    useEffect(() => {
        setChips(parseValue(defaultValue))
    }, [defaultValue])

    const parseValue = (val: string) => (val ? val.split('<br>').filter(Boolean) : [])

    const emitChange = (next: string[]) => {
        onChange?.(next.join('<br>'))
    }

    const addChip = () => {
        const value = input.trim()
        if (!value) return

        const next = [...chips, value]
        setChips(next)
        setInput('')
        emitChange(next)
    }

    const removeChip = (index: number) => {
        const next = chips.filter((_, i) => i !== index)
        setChips(next)
        emitChange(next)
    }

    return (
        <div className={`flex flex-wrap gap-2 border px-2 py-1 rounded ${className}`} style={style}>
            {chips.map((chip, index) => (
                <div key={index} className='flex items-center bg-gray-200 px-2 py-1 rounded text-xs'>
                    <span className='max-w-[120px] truncate'>{chip}</span>
                    {!readOnly && (
                        <button className='ml-1 text-gray-500 hover:text-red-500' onClick={() => removeChip(index)} type='button'>
                            ×
                        </button>
                    )}
                </div>
            ))}

            {!readOnly && (
                <input
                    placeholder='Nhập nội dung và ấn Enter'
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className='flex-1 min-w-full outline-none border-none'
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault()
                            addChip()
                        }
                    }}
                />
            )}
        </div>
    )
}

// interface ChipValue {
//     list: string[]
//     selected: string
// }

// interface Props {
//     defaultValue: ChipValue
//     readOnly?: boolean
//     className?: string
//     style?: React.CSSProperties
//     onChange?: (value: ChipValue) => void
// }

// const DebounceChipInput = ({ defaultValue, readOnly = false, className, style, onChange }: Props) => {
//     const [chips, setChips] = useState<string[]>([])
//     const [selected, setSelected] = useState<string>('')
//     const [input, setInput] = useState('')

//     // sync từ ngoài vào
//     useEffect(() => {
//         setChips(defaultValue?.list || [])
//         setSelected(defaultValue?.selected || '')
//     }, [defaultValue])

//     const emitChange = (list: string[], selected: string) => {
//         onChange?.({ list, selected })
//     }

//     const addChip = () => {
//         const value = input.trim()
//         if (!value) return

//         // tránh duplicate (optional)
//         if (chips.includes(value)) {
//             setInput('')
//             return
//         }

//         const next = [...chips, value]
//         setChips(next)
//         setInput('')
//         emitChange(next, selected)
//     }

//     const removeChip = (index: number) => {
//         const removed = chips[index]
//         const next = chips.filter((_, i) => i !== index)

//         const nextSelected = selected === removed ? '' : selected

//         setChips(next)
//         setSelected(nextSelected)
//         emitChange(next, nextSelected)
//     }

//     const handleSelect = (value: string) => {
//         setSelected(value)
//         emitChange(chips, value)
//     }

//     return (
//         <div className={`flex flex-wrap gap-2 border px-2 py-1 rounded ${className}`} style={style}>
//             {chips.map((chip, index) => (
//                 <div key={index} className='flex items-center bg-gray-200 px-2 py-1 rounded text-xs gap-1'>
//                     {/* RADIO */}
//                     <input type='radio' checked={selected === chip} onChange={() => handleSelect(chip)} disabled={readOnly} />

//                     <span className='max-w-[120px] truncate'>{chip}</span>

//                     {!readOnly && (
//                         <button className='ml-1 text-gray-500 hover:text-red-500' onClick={() => removeChip(index)} type='button'>
//                             ×
//                         </button>
//                     )}
//                 </div>
//             ))}

//             {!readOnly && (
//                 <input
//                     placeholder='Nhập nội dung và ấn Enter'
//                     value={input}
//                     onChange={(e) => setInput(e.target.value)}
//                     className='flex-1 min-w-full outline-none border-none'
//                     onKeyDown={(e) => {
//                         if (e.key === 'Enter') {
//                             e.preventDefault()
//                             addChip()
//                         }
//                     }}
//                 />
//             )}
//         </div>
//     )
// }

export default DebounceChipInput
