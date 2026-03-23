import { CustomCard } from '~/components/customs/cus-card'
import { useEffect, useState, useRef } from 'react'

const AnimatedCounter = ({ value, duration = 800 }: { value: number; duration?: number }) => {
    const [displayValue, setDisplayValue] = useState(0)
    const startTimeRef = useRef<number | null>(null)
    const startValueRef = useRef(0)
    const reqRef = useRef<number | null>(null)

    useEffect(() => {
        startValueRef.current = displayValue
        startTimeRef.current = null

        const step = (timestamp: number) => {
            if (!startTimeRef.current) startTimeRef.current = timestamp
            const progress = Math.min((timestamp - startTimeRef.current) / duration, 1)

            // Ease out quart
            const ease = 1 - Math.pow(1 - progress, 4)

            const current = Math.floor(startValueRef.current + (value - startValueRef.current) * ease)
            setDisplayValue(current)

            if (progress < 1) {
                reqRef.current = requestAnimationFrame(step)
            } else {
                setDisplayValue(value)
            }
        }

        reqRef.current = requestAnimationFrame(step)

        return () => {
            if (reqRef.current) cancelAnimationFrame(reqRef.current)
        }
    }, [value])

    return <>{new Intl.NumberFormat('en-US').format(displayValue)}</>
}

export default function SummaryCard({
    label,
    value,
    icon: Icon,
    color
}: {
    label: React.ReactNode
    value: number | undefined
    icon: any
    color: string
}) {
    return (
        <CustomCard className={`p-3 text-white flex items-center justify-between ${color}`}>
            <div className='flex flex-col'>
                <div className='text-xs opacity-90 max-w-40' title={typeof label === 'string' ? label : undefined}>
                    {label}
                </div>
                <div className='text-2xl font-bold mt-1'>
                    {typeof value === 'number' ? <AnimatedCounter value={value} /> : '--'}
                </div>
            </div>
            <div className='p-2 bg-white/20 rounded-full shrink-0'>
                <Icon className='size-5 text-white' />
            </div>
        </CustomCard>
    )
}
