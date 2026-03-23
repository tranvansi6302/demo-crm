import * as React from 'react'
import { Calendar } from '~/shadcn/calendar'
import { cn } from '~/utils/cns'

export type CustomCalendarProps = React.ComponentProps<typeof Calendar>

function CustomCalendar({ className, ...props }: CustomCalendarProps) {
    return (
        <Calendar
            // formatters={{
            //     formatCaption: (date) => `Tháng ${date.getMonth() + 1} ${date.getFullYear()}`
            // }}
            className={cn('p-3', className)}
            {...props}
        />
    )
}

export { CustomCalendar }
