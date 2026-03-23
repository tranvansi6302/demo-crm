import { cn } from '~/utils/cns'

interface CustomCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode
}

export function CustomCard({ className, children, ...props }: CustomCardProps) {
    return (
        <div className={cn('rounded  bg-white dark:bg-gray-900 ', className)} {...props}>
            {children}
        </div>
    )
}

interface CustomCardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode
}

export function CustomCardHeader({ className, children, ...props }: CustomCardHeaderProps) {
    return (
        <div className={cn('flex flex-col space-y-1.5 p-4', className)} {...props}>
            {children}
        </div>
    )
}

interface CustomCardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
    children: React.ReactNode
}

export function CustomCardTitle({ className, children, ...props }: CustomCardTitleProps) {
    return (
        <h3 className={cn('text-lg font-semibold leading-none tracking-tight', className)} {...props}>
            {children}
        </h3>
    )
}

interface CustomCardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
    children: React.ReactNode
}

export function CustomCardDescription({ className, children, ...props }: CustomCardDescriptionProps) {
    return (
        <p className={cn('text-sm text-muted-foreground', className)} {...props}>
            {children}
        </p>
    )
}

interface CustomCardContentProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode
}

export function CustomCardContent({ className, children, ...props }: CustomCardContentProps) {
    return (
        <div className={cn('p-4 pt-0', className)} {...props}>
            {children}
        </div>
    )
}

interface CustomCardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode
}

export function CustomCardFooter({ className, children, ...props }: CustomCardFooterProps) {
    return (
        <div className={cn('flex items-center p-4 pt-0', className)} {...props}>
            {children}
        </div>
    )
}
