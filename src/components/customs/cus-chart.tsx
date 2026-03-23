import { useState } from 'react'
import { cn } from '~/utils/cns'
import { formatCurrency } from '~/utils/format'

export interface ChartDataItem {
    id?: number | string
    name: string
    value: number
    color: string
    revenue?: number
}

interface CustomPieChartProps {
    data: ChartDataItem[]
    className?: string
    size?: number
    onSliceClick?: (item: ChartDataItem) => void
}

export function CustomPieChart({
    data,
    className,
    size = 120,
    totalLabel,
    onSliceClick
}: CustomPieChartProps & { totalLabel?: number | string }) {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
    const total = data.reduce((sum, item) => sum + item.value, 0)

    if (total === 0) {
        return (
            <div className={cn('flex items-center justify-center', className)} style={{ width: size, height: size }}>
                <div className='text-sm text-muted-foreground'>Không có dữ liệu</div>
            </div>
        )
    }

    let currentAngle = -90 // Start from top

    return (
        <div className={cn('relative flex items-center justify-center', className)}>
            {/* Pie Chart */}
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                {data.map((item, index) => {
                    const percentage = (item.value / total) * 100
                    const angle = (percentage / 100) * 360
                    const radius = size / 2 - 5
                    const centerX = size / 2
                    const centerY = size / 2

                    // Nếu chỉ có 1 item (100%), vẽ circle thay vì arc
                    if (data.length === 1 || angle >= 359.9) {
                        return (
                            <g key={index}>
                                <circle
                                    cx={centerX}
                                    cy={centerY}
                                    r={radius}
                                    fill={item.color}
                                    stroke='white'
                                    strokeWidth='2'
                                    className='transition-all cursor-pointer'
                                    style={{
                                        opacity: hoveredIndex === null || hoveredIndex === index ? 1 : 0.5,
                                        transform: hoveredIndex === index ? 'scale(1.05)' : 'scale(1)',
                                        transformOrigin: 'center'
                                    }}
                                    onMouseEnter={() => setHoveredIndex(index)}
                                    onMouseLeave={() => setHoveredIndex(null)}
                                    onClick={() => onSliceClick?.(item)}
                                />
                            </g>
                        )
                    }

                    // Calculate arc path
                    const startAngle = (currentAngle * Math.PI) / 180
                    const endAngle = ((currentAngle + angle) * Math.PI) / 180

                    const x1 = centerX + radius * Math.cos(startAngle)
                    const y1 = centerY + radius * Math.sin(startAngle)
                    const x2 = centerX + radius * Math.cos(endAngle)
                    const y2 = centerY + radius * Math.sin(endAngle)

                    const largeArcFlag = angle > 180 ? 1 : 0

                    const pathData = [
                        `M ${centerX} ${centerY}`,
                        `L ${x1} ${y1}`,
                        `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                        'Z'
                    ].join(' ')

                    currentAngle += angle

                    return (
                        <g key={index}>
                            <path
                                d={pathData}
                                fill={item.color}
                                stroke='white'
                                strokeWidth='2'
                                className='transition-all cursor-pointer'
                                style={{
                                    opacity: hoveredIndex === null || hoveredIndex === index ? 1 : 0.5,
                                    transform: hoveredIndex === index ? 'scale(1.05)' : 'scale(1)',
                                    transformOrigin: 'center'
                                }}
                                onMouseEnter={() => setHoveredIndex(index)}
                                onMouseLeave={() => setHoveredIndex(null)}
                                onClick={() => onSliceClick?.(item)}
                            />
                        </g>
                    )
                })}
                {/* Center circle for donut effect */}
                <circle cx={size / 2} cy={size / 2} r={size / 3} fill='white' className='dark:fill-gray-900' />
                {/* Total in center */}
                <text
                    x={size / 2}
                    y={size / 2}
                    textAnchor='middle'
                    dominantBaseline='middle'
                    className='text-xl font-bold fill-gray-900 dark:fill-gray-100'
                >
                    {totalLabel ?? total}
                </text>
            </svg>

            {/* Tooltip */}
            {hoveredIndex !== null && (
                <div className='absolute -top-12 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 px-2 py-1.5 rounded text-xs shadow-lg z-10 min-w-[140px]'>
                    <div className='font-semibold mb-0.5'>{data[hoveredIndex].name}</div>
                    <div>Số lượng: {data[hoveredIndex].value}</div>
                    {data[hoveredIndex].revenue !== undefined && (
                        <div className='mt-0.5 font-medium'>Doanh thu: {formatCurrency(data[hoveredIndex].revenue!)}</div>
                    )}
                </div>
            )}
        </div>
    )
}

interface CustomBarChartProps {
    data: ChartDataItem[]
    className?: string
    height?: number
    showValue?: boolean
}

// 1. Horizontal Bar Chart (List style)
export function CustomBarChart({ data, className }: CustomBarChartProps) {
    const total = data.reduce((sum, item) => sum + item.value, 0)
    const max = Math.max(...data.map((item) => item.value))

    if (total === 0) {
        return (
            <div className={cn('flex items-center justify-center p-4', className)}>
                <div className='text-sm text-muted-foreground'>Không có dữ liệu</div>
            </div>
        )
    }

    return (
        <div className={cn('w-full space-y-3', className)}>
            {data.map((item, index) => {
                const percentage = total > 0 ? (item.value / total) * 100 : 0
                const widthPercentage = max > 0 ? (item.value / max) * 100 : 0

                return (
                    <div key={index} className='group flex flex-col gap-1'>
                        <div className='flex items-center justify-between text-xs'>
                            <span className='font-medium text-gray-700 dark:text-gray-300 truncate pr-2' title={item.name}>
                                {item.name}
                            </span>
                            <span className='font-semibold text-gray-900 dark:text-gray-100 shrink-0'>
                                {item.value}{' '}
                                <span className='text-[10px] text-gray-500 font-normal'>({percentage.toFixed(1)}%)</span>
                            </span>
                        </div>
                        <div className='h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden'>
                            <div
                                className='h-full rounded-full transition-all duration-500 ease-out'
                                style={{
                                    width: `${widthPercentage}%`,
                                    backgroundColor: item.color
                                }}
                            />
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

// 2. Vertical Column Chart
export function CustomColumnChart({ data, className, height = 200 }: CustomBarChartProps) {
    const max = Math.max(...data.map((item) => item.value)) || 1

    if (data.length === 0) {
        return (
            <div className={cn('flex items-center justify-center', className)} style={{ height }}>
                <div className='text-sm text-muted-foreground'>Không có dữ liệu</div>
            </div>
        )
    }

    return (
        <div className={cn('overflow-x-auto custom-scrollbar pb-2', className)}>
            <div className='flex items-end gap-3 h-full min-w-max px-2' style={{ height }}>
                {data.map((item, index) => {
                    const percentage = (item.value / max) * 100
                    return (
                        <div key={index} className='group relative flex flex-col items-center justify-end h-full w-12'>
                            {/* Value on Hover */}
                            <div className='absolute -top-6 mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-[10px] px-1.5 py-0.5 rounded pointer-events-none z-10 whitespace-nowrap'>
                                {item.value} ({((item.value / data.reduce((s, i) => s + i.value, 0)) * 100).toFixed(0)}%)
                            </div>

                            {/* Bar */}
                            <div
                                className='w-full rounded-t transition-all duration-500 ease-out hover:opacity-80'
                                style={{
                                    height: `${percentage}%`,
                                    backgroundColor: item.color,
                                    minHeight: '4px'
                                }}
                            />

                            {/* Label */}
                            <div
                                className='mt-2 text-[10px] text-gray-500 dark:text-gray-400 w-full truncate text-center'
                                title={item.name}
                            >
                                {item.name}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

// Predefined color palettes
export const CHART_COLORS = {
    blue: ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe'],
    green: ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5'],
    purple: ['#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe'],
    orange: ['#f59e0b', '#fbbf24', '#fcd34d', '#fde68a', '#fef3c7'],
    red: ['#ef4444', '#f87171', '#fca5a5', '#fecaca', '#fee2e2']
}
