/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from 'react'
import { CalendarIcon } from 'lucide-react'

import { CustomButton } from './cus-button'
import { CustomCalendar } from './cus-calendar'
import { CustomInput } from './cus-input'
import { CustomLabel } from './cus-label'
import { CustomPopover, CustomPopoverContent, CustomPopoverTrigger } from './cus-popover'
import type { Control } from 'react-hook-form'
import { useController } from 'react-hook-form'
import { cn } from '~/utils/cns'
import { vi } from 'date-fns/locale'

function formatDate(date: Date | undefined) {
    if (!date) {
        return ''
    }

    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    })
}

function isValidDate(date: Date | undefined) {
    if (!date) {
        return false
    }
    return !isNaN(date.getTime())
}

// Hàm parse date từ string (dd/mm/yyyy) sang Date object
function parseDateString(dateStr?: string): Date | undefined {
    // Kiểm tra format dd/mm/yyyy
    if (!dateStr) return undefined
    const parts = dateStr.split('/')
    if (parts.length !== 3) return undefined

    const day = parseInt(parts[0] as string, 10)
    const month = parseInt(parts[1] as string, 10) - 1 // Month is 0-based
    const year = parseInt(parts[2] as string, 10)

    const date = new Date(year, month, day)

    // Validate các giá trị ngày tháng
    if (
        date.getDate() !== day ||
        date.getMonth() !== month ||
        date.getFullYear() !== year ||
        year < 1900 || // Thêm ràng buộc năm hợp lý
        year > 2100
    ) {
        return undefined
    }

    return date
}

interface DatepickerInputProps {
    control?: Control<any>
    name: string
    placeholder?: string
    label?: string
    fullWidth?: boolean
    pd?: string // padding
    errors?: boolean | any
    isDisabled?: boolean
    className?: string
}

export function DatepickerInput({
    control,
    name,
    placeholder = 'Chọn ngày',
    label,
    errors,
    pd,
    isDisabled,
    className,
    ...props
}: DatepickerInputProps) {
    const [open, setOpen] = React.useState(false)
    const [month, setMonth] = React.useState<Date | undefined>(new Date())
    const [inputValue, setInputValue] = React.useState('')

    const {
        field: { value, onChange },
        fieldState: { error }
    } = useController({
        name,
        control,
        defaultValue: ''
    })

    const errorResult = error || (errors && name ? Boolean(errors[name]) : false)

    // Convert value to Date object for calendar
    let dateValue: Date | undefined
    let isValidDateValue = false

    if (typeof value === 'number') {
        // Value là timestamp (Unix timestamp)
        dateValue = new Date(value * 1000)
        isValidDateValue = isValidDate(dateValue)
    } else if (typeof value === 'string' && value.trim()) {
        // Value là string, thử parse
        dateValue = new Date(value)
        isValidDateValue = isValidDate(dateValue)
    }

    // Update input value when value changes
    React.useEffect(() => {
        if (isValidDateValue && dateValue) {
            setInputValue(formatDate(dateValue))
        }
    }, [value, isValidDateValue, dateValue])

    const handleDateSelect = (selectedDate: Date | undefined) => {
        if (selectedDate) {
            // Output timestamp / 1000 (Unix timestamp)
            const timestamp = Math.floor(selectedDate.getTime() / 1000)
            onChange(timestamp)
            setMonth(selectedDate)
            setInputValue(formatDate(selectedDate))
        } else {
            onChange('')
            setInputValue('')
        }
        setOpen(false)
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let newValue = e.target.value

        // 1. Lọc ký tự: Chỉ cho phép số (0-9) và dấu gạch chéo (/)
        // Loại bỏ tất cả các ký tự khác
        const filteredValue = newValue.replace(/[^0-9/]/g, '')

        // 2. Giới hạn độ dài: Chỉ cho phép tối đa 10 ký tự (DD/MM/YYYY)
        let finalValue = filteredValue.substring(0, 10)

        // 3. Tự động thêm dấu gạch chéo (Tùy chọn, để định dạng khi người dùng nhập)
        if (finalValue.length > 2 && finalValue.charAt(2) !== '/') {
            // Chèn '/' sau ngày (DD)
            finalValue = finalValue.substring(0, 2) + '/' + finalValue.substring(2)
        }
        if (finalValue.length > 5 && finalValue.charAt(5) !== '/') {
            // Chèn '/' sau tháng (MM)
            finalValue = finalValue.substring(0, 5) + '/' + finalValue.substring(5)
        }

        // Đảm bảo không có dấu '/' kép và giữ nguyên 10 ký tự
        finalValue = finalValue.replace(/\/\//g, '/')

        // Cập nhật giá trị hiển thị trong input
        setInputValue(finalValue)

        // Xử lý giá trị ngày tháng để lưu vào form (logic cũ)
        const parsedDate = parseDateString(finalValue)
        if (parsedDate) {
            const timestamp = Math.floor(parsedDate.getTime() / 1000)
            onChange(timestamp)
            setMonth(parsedDate)
        } else {
            onChange('')
        }
    }

    return (
        <React.Fragment>
            {label && (
                <CustomLabel htmlFor={name} className='px-1'>
                    {label}
                </CustomLabel>
            )}
            <div className='flex flex-col w-full'>
                <div className={cn('relative flex  gap-2 mb-0 w-full', className)}>
                    <CustomInput
                        name={name}
                        value={inputValue}
                        disabled={isDisabled}
                        placeholder={placeholder}
                        className={cn(` pr-10  w-full ${pd}`, errorResult && 'border-destructive')}
                        onChange={handleInputChange}
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowDown') {
                                e.preventDefault()
                                setOpen(true)
                            }
                        }}
                        errors={null}
                        {...props}
                    />
                    <CustomPopover open={open} onOpenChange={setOpen}>
                        <CustomPopoverTrigger asChild>
                            <CustomButton
                                type='button'
                                mode='soft'
                                color={'info'}
                                className='absolute top-1/2 right-2 size-6 -translate-y-1/2 p-0 text-muted-foreground '
                            >
                                {!isDisabled && <CalendarIcon className='size-3.5' />}
                                <span className='sr-only'>Chọn ngày</span>
                            </CustomButton>
                        </CustomPopoverTrigger>
                        <CustomPopoverContent className='w-auto overflow-hidden p-0' align='end' alignOffset={-8} sideOffset={10}>
                            <CustomCalendar
                                locale={vi}
                                mode='single'
                                selected={isValidDateValue ? dateValue : undefined}
                                captionLayout='dropdown'
                                month={month}
                                onMonthChange={setMonth}
                                onSelect={handleDateSelect}
                            />
                        </CustomPopoverContent>
                    </CustomPopover>
                </div>

                {(error || (errors && errors[name])) && (
                    <p className='text-destructive text-xs px-2 mt-1'>{error?.message || errors[name]?.message}</p>
                )}
            </div>
        </React.Fragment>
    )
}
