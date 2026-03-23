import React, { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Button } from '~/shadcn/button'

interface QuantityInputProps {
    initialValue?: number
    min?: number
    max?: number
    onChange?: (value: number) => void
}

const QuantityInputCol: React.FC<QuantityInputProps> = ({ initialValue = 1, min = 1, max = 999, onChange }) => {
    const [quantity, setQuantity] = useState<number>(initialValue)

    const updateValue = (newValue: number) => {
        const validatedValue = Math.max(min, Math.min(max, newValue))
        setQuantity(validatedValue)
        if (onChange) onChange(validatedValue)
    }

    return (
        <div className='flex items-center  h-8 bg-white overflow-hidden w-[98px]'>
            <Button
                variant='ghost'
                size='icon'
                className='h-full w-7 rounded-none hover:bg-gray-100 border-r border-gray-200'
                onClick={() => updateValue(quantity - 1)}
                disabled={quantity <= min}
            >
                <Minus className='h-3 w-3' />
            </Button>

            <input
                type='number'
                value={quantity}
                onChange={(e) => updateValue(parseInt(e.target.value) || 0)}
                className='w-10 text-center text-sm font-medium focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none'
            />

            <Button
                variant='ghost'
                size='icon'
                className='h-full w-7 rounded-none hover:bg-gray-100 border-l border-gray-200'
                onClick={() => updateValue(quantity + 1)}
                disabled={quantity >= max}
            >
                <Plus className='h-3 w-3' />
            </Button>
        </div>
    )
}

export default QuantityInputCol
