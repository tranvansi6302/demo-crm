import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown } from 'lucide-react'
import * as React from 'react'
import { useController, type UseControllerProps } from 'react-hook-form'

import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger
} from '~/shadcn/dropdown-menu'
import { cn } from '~/utils/cns'

export interface CustomDropdownMenuProps extends React.ComponentProps<typeof DropdownMenuPrimitive.Root> {}

function CustomDropdownMenu({ ...props }: CustomDropdownMenuProps) {
    return <DropdownMenu {...props} />
}

export interface CustomDropdownMenuPortalProps extends React.ComponentProps<typeof DropdownMenuPrimitive.Portal> {}

function CustomDropdownMenuPortal({ ...props }: CustomDropdownMenuPortalProps) {
    return <DropdownMenuPortal {...props} />
}

export interface CustomDropdownMenuTriggerProps extends React.ComponentProps<typeof DropdownMenuPrimitive.Trigger> {}

function CustomDropdownMenuTrigger({ ...props }: CustomDropdownMenuTriggerProps) {
    return <DropdownMenuTrigger {...props} />
}

export interface CustomDropdownMenuContentProps extends React.ComponentProps<typeof DropdownMenuPrimitive.Content> {}

function CustomDropdownMenuContent({ className, sideOffset = 4, ...props }: CustomDropdownMenuContentProps) {
    return <DropdownMenuContent className={className} sideOffset={sideOffset} {...props} />
}

export interface CustomDropdownMenuGroupProps extends React.ComponentProps<typeof DropdownMenuPrimitive.Group> {}

function CustomDropdownMenuGroup({ ...props }: CustomDropdownMenuGroupProps) {
    return <DropdownMenuGroup {...props} />
}

export interface CustomDropdownMenuLabelProps extends React.ComponentProps<typeof DropdownMenuPrimitive.Label> {
    inset?: boolean
}

function CustomDropdownMenuLabel({ className, inset, ...props }: CustomDropdownMenuLabelProps) {
    return <DropdownMenuLabel className={className} inset={inset} {...props} />
}

export interface CustomDropdownMenuItemProps extends React.ComponentProps<typeof DropdownMenuPrimitive.Item> {
    inset?: boolean
    variant?: 'default' | 'destructive'
}

function CustomDropdownMenuItem({ className, inset, variant = 'default', ...props }: CustomDropdownMenuItemProps) {
    return (
        <DropdownMenuItem
            className={cn(`cursor-pointer`, { className })}
            data-inset={inset ? '' : undefined}
            data-variant={variant}
            {...props}
        />
    )
}

export interface CustomDropdownMenuCheckboxItemProps extends React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> {}

function CustomDropdownMenuCheckboxItem({ className, children, checked, ...props }: CustomDropdownMenuCheckboxItemProps) {
    return (
        <DropdownMenuCheckboxItem className={className} checked={checked} {...props}>
            {children}
        </DropdownMenuCheckboxItem>
    )
}

export interface CustomDropdownMenuRadioGroupProps extends React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup> {}

function CustomDropdownMenuRadioGroup({ ...props }: CustomDropdownMenuRadioGroupProps) {
    return <DropdownMenuRadioGroup {...props} />
}

export interface CustomDropdownMenuRadioItemProps extends React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> {}

function CustomDropdownMenuRadioItem({ className, children, ...props }: CustomDropdownMenuRadioItemProps) {
    return (
        <DropdownMenuRadioItem className={className} {...props}>
            {children}
        </DropdownMenuRadioItem>
    )
}

export interface CustomDropdownMenuSeparatorProps extends React.ComponentProps<typeof DropdownMenuPrimitive.Separator> {}

function CustomDropdownMenuSeparator({ className, ...props }: CustomDropdownMenuSeparatorProps) {
    return <DropdownMenuSeparator className={className} {...props} />
}

export interface CustomDropdownMenuShortcutProps extends React.ComponentProps<'span'> {}

function CustomDropdownMenuShortcut({ className, ...props }: CustomDropdownMenuShortcutProps) {
    return <DropdownMenuShortcut className={className} {...props} />
}

export interface CustomDropdownMenuSubProps extends React.ComponentProps<typeof DropdownMenuPrimitive.Sub> {}

function CustomDropdownMenuSub({ ...props }: CustomDropdownMenuSubProps) {
    return <DropdownMenuSub {...props} />
}

export interface CustomDropdownMenuSubTriggerProps extends React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> {
    inset?: boolean
}

function CustomDropdownMenuSubTrigger({ className, inset, children, ...props }: CustomDropdownMenuSubTriggerProps) {
    return (
        <DropdownMenuSubTrigger className={className} data-inset={inset ? '' : undefined} {...props}>
            {children}
        </DropdownMenuSubTrigger>
    )
}

export interface CustomDropdownMenuSubContentProps extends React.ComponentProps<typeof DropdownMenuPrimitive.SubContent> {}

function CustomDropdownMenuSubContent({ className, ...props }: CustomDropdownMenuSubContentProps) {
    return <DropdownMenuSubContent className={className} {...props} />
}

export {
    CustomDropdownInput,
    CustomDropdownMenu,
    CustomDropdownMenuCheckboxItem,
    CustomDropdownMenuContent,
    CustomDropdownMenuGroup,
    CustomDropdownMenuItem,
    CustomDropdownMenuLabel,
    CustomDropdownMenuPortal,
    CustomDropdownMenuRadioGroup,
    CustomDropdownMenuRadioItem,
    CustomDropdownMenuSeparator,
    CustomDropdownMenuShortcut,
    CustomDropdownMenuSub,
    CustomDropdownMenuSubContent,
    CustomDropdownMenuSubTrigger,
    CustomDropdownMenuTrigger
}

interface CustomDropdownInputProps extends UseControllerProps<any> {
    options: { label: string; value: string | number | boolean }[]
    placeholder?: string
    className?: string
    errors?: any
    disabled?: boolean
    triggerClassName?: string
}

function CustomDropdownInput({
    control,
    name,
    options,
    placeholder,
    className,
    errors,
    defaultValue,
    rules,
    triggerClassName,
    disabled = false
}: CustomDropdownInputProps) {
    const [open, setOpen] = React.useState(false)

    const { field } = useController({
        name,
        control,
        defaultValue,
        rules,
        disabled
    })

    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''

    const selectedOption = options?.find((opt) => String(opt?.value) === String(field?.value))

    const hasOptions = React.useMemo(() => {
        return options && options.length > 0
    }, [options])

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === 'Enter' && event.shiftKey) {
            event.preventDefault()
            event.stopPropagation()
        }
    }

    return (
        <div className={cn('w-full', className)}>
            <DropdownMenu open={disabled ? false : open} onOpenChange={setOpen}>
                <DropdownMenuTrigger asChild>
                    <button
                        disabled={disabled}
                        type='button'
                        // add attribute để hook useEnterAsTab nhận biết và bỏ qua khi nhấn Enter
                        data-skip-enter
                        onKeyDown={handleKeyDown}
                        className={cn(
                            'flex w-full items-center justify-between rounded border border-input bg-transparent px-3 py-1 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 h-8',
                            errorResult ? 'border-destructive' : '',
                            triggerClassName
                        )}
                    >
                        {selectedOption ? (
                            <span className='line-clamp-1'>{selectedOption.label}</span>
                        ) : (
                            <span className='text-muted-foreground text-sm'>{placeholder}</span>
                        )}
                        <ChevronDown className='h-4 w-4 opacity-50 shrink-0' />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className='w-full min-w-(--radix-dropdown-menu-trigger-width)'>
                    {hasOptions ? (
                        <>
                            {options?.map((option) => {
                                const isSelected = String(field.value) === String(option.value)
                                return (
                                    <DropdownMenuItem
                                        key={String(option.value)}
                                        onSelect={() => {
                                            field.onChange(option.value)
                                        }}
                                        className='flex items-center justify-between'
                                    >
                                        {option.label}
                                        {isSelected && <Check className='h-4 w-4' />}
                                    </DropdownMenuItem>
                                )
                            })}
                        </>
                    ) : (
                        <div className='px-2 py-2 text-sm text-muted-foreground'>Không có dữ liệu để chọn.</div>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}

export interface CustomFilterDropdownProps {
    value: string | number | boolean
    onChange: (value: any) => void
    options: { label: string; value: string | number | boolean }[]
    placeholder?: string
    className?: string
    triggerClassName?: string
}

export function CustomFilterDropdown({
    value,
    onChange,
    options,
    placeholder,
    className,
    triggerClassName
}: CustomFilterDropdownProps) {
    const selectedOption = options?.find((opt) => String(opt?.value) === String(value))

    return (
        <div className={cn('', className)}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        type='button'
                        className={cn(
                            'flex h-9 w-full items-center justify-between rounded border border-input bg-background px-3 py-1 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
                            triggerClassName
                        )}
                    >
                        {selectedOption ? (
                            <span className='line-clamp-1'>{selectedOption.label}</span>
                        ) : (
                            <span className='text-muted-foreground text-sm'>{placeholder}</span>
                        )}
                        <ChevronDown className='h-4 w-4 opacity-50 shrink-0' />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className='w-full min-w-[var(--radix-dropdown-menu-trigger-width)] bg-background'>
                    {options?.map((option) => {
                        const isSelected = String(value) === String(option.value)
                        return (
                            <DropdownMenuItem
                                key={String(option.value)}
                                onSelect={() => {
                                    onChange(option.value)
                                }}
                                className='flex items-center justify-between cursor-pointer'
                            >
                                {option.label}
                                {isSelected && <Check className='h-4 w-4' />}
                            </DropdownMenuItem>
                        )
                    })}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
