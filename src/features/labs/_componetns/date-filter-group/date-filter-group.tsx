import { useEffect, useMemo, useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/shadcn/select'

const getDaysInMonth = (year: number, month: number) => {
    // month: 1–12
    return new Date(year, month, 0).getDate()
}

export interface DateFilterGroupProps {
    title?: string
    subtitle?: string
    isDot?: boolean
    isHiddenDate?: boolean
    isHideSelectDay?: boolean
    defaultToCurrentMonth?: boolean
    onChange?: (start: number, end: number) => void

    /** Custom text hiển thị UI */
    getTitle?: (displayText: string) => void
}

const DateFilterGroup = ({
    title = 'Dữ liệu hệ thống',
    subtitle = '',
    isDot = false,
    isHiddenDate = false,
    isHideSelectDay = false,
    defaultToCurrentMonth = false,
    onChange,
    getTitle
}: DateFilterGroupProps) => {
    const now = new Date()

    /* ---------- State ---------- */
    const currentDay = now.getDate().toString().padStart(2, '0')

    const [year, setYear] = useState(now.getFullYear().toString())
    const [month, setMonth] = useState((now.getMonth() + 1).toString().padStart(2, '0'))
    const [day, setDay] = useState(defaultToCurrentMonth ? '00' : currentDay)

    /* ---------- Options ---------- */
    const years = Array.from({ length: 10 }, (_, i) => (now.getFullYear() - i).toString())

    const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'))

    const days = useMemo(() => {
        if (month === '00') return []

        const maxDay = getDaysInMonth(parseInt(year), parseInt(month))

        return Array.from({ length: maxDay }, (_, i) => (i + 1).toString().padStart(2, '0'))
    }, [year, month])

    /* ---------- Validate day ---------- */
    useEffect(() => {
        if (month === '00' || day === '00') return

        const maxDay = getDaysInMonth(parseInt(year), parseInt(month))

        if (parseInt(day) > maxDay) {
            setDay('00')
        }
    }, [year, month])

    useEffect(() => {
        if (isHideSelectDay && day !== '00') {
            setDay('00')
        }
    }, [isHideSelectDay])

    /* ---------- Emit timestamp ---------- */
    useEffect(() => {
        if (!onChange) return

        let start: Date
        let end: Date

        const y = parseInt(year)
        const m = parseInt(month)
        const d = parseInt(day)

        if (month === '00') {
            // YEAR
            start = new Date(y, 0, 1, 0, 0, 0, 0)
            end = new Date(y, 11, 31, 23, 59, 59, 999)
        } else if (day === '00' || isHideSelectDay) {
            // MONTH (force nếu hide day)
            start = new Date(y, m - 1, 1, 0, 0, 0, 0)
            const lastDay = new Date(y, m, 0).getDate()
            end = new Date(y, m - 1, lastDay, 23, 59, 59, 999)
        } else {
            // DAY
            start = new Date(y, m - 1, d, 0, 0, 0, 0)
            end = new Date(y, m - 1, d, 23, 59, 59, 999)
        }

        onChange(Math.floor(start.getTime() / 1000), Math.floor(end.getTime() / 1000))
    }, [year, month, day, isHideSelectDay])

    /* ---------- Display text ---------- */
    const isToday =
        year === now.getFullYear().toString() && month === (now.getMonth() + 1).toString().padStart(2, '0') && day === currentDay

    const displayText = useMemo(() => {
        // Fallback mặc định
        if (month === '00') return `NĂM ${year}`
        if (day === '00') return `THÁNG ${month}/${year}`
        if (isToday) return `HÔM NAY ${day}/${month}/${year}`
        return `NGÀY ${day}/${month}/${year}`
    }, [year, month, day, isToday, getTitle])

    useEffect(() => {
        if (!getTitle) return
        getTitle(displayText)
    }, [displayText, getTitle])

    /* ---------- Handlers ---------- */
    const handleYearChange = (val: string) => {
        setYear(val)
        setMonth('00')
        setDay('00')
    }

    const handleMonthChange = (val: string) => {
        setMonth(val)
        setDay('00')
    }

    /* ---------- Render ---------- */
    return (
        <div className='flex items-center justify-between w-full'>
            <div className='flex items-center gap-3'>
                {isDot && (
                    <div className='relative flex h-3 w-3'>
                        <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75' />
                        <span className='relative inline-flex rounded-full h-3 w-3 bg-green-500' />
                    </div>
                )}

                <div className='flex flex-col'>
                    <h3 className='font-bold text-[15px] text-gray-600 uppercase flex items-center'>
                        {title}
                        <span className='mx-2 text-2xl text-green-600 animate-pulse'>•</span>
                        <span className='text-green-600'>{displayText}</span>
                    </h3>

                    {subtitle && <p className='text-[10px] text-slate-500 font-medium mt-1'>{subtitle}</p>}
                </div>
            </div>

            {!isHiddenDate && (
                <div className='items-center gap-2 hidden md:flex'>
                    {/* Year */}
                    <Select value={year} onValueChange={handleYearChange}>
                        <SelectTrigger className='w-[120px] h-8'>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {years.map((y) => (
                                <SelectItem key={y} value={y}>
                                    Năm {y}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Month */}
                    <Select value={month} onValueChange={handleMonthChange}>
                        <SelectTrigger className='w-[115px] h-8'>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value='00'>Tất cả</SelectItem>
                            {months.map((m) => (
                                <SelectItem key={m} value={m}>
                                    Tháng {m}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Day */}
                    {!isHideSelectDay && (
                        <Select value={day} onValueChange={setDay}>
                            <SelectTrigger className='w-[100px] h-8'>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value='00'>Tất cả</SelectItem>
                                {days.map((d) => (
                                    <SelectItem key={d} value={d}>
                                        Ngày {d}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </div>
            )}
        </div>
    )
}

export default DateFilterGroup
