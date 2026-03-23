import { Copy, Eye, EyeOff, RefreshCw } from 'lucide-react'
import * as React from 'react'
import { useController, type UseControllerProps } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '~/shadcn/button'
import { cn } from '~/utils/cns'

export interface CustomPasswordInputProps extends UseControllerProps<any> {
    className?: string
    placeholder?: string
    hiddenRandom?: boolean
    errors?: any
}

export function CustomPasswordInput({
    className,
    control,
    name,
    rules,
    defaultValue,
    placeholder,
    hiddenRandom,
    errors,
    ...props
}: CustomPasswordInputProps) {
    const [showPassword, setShowPassword] = React.useState(false)
    const { field } = useController({
        name,
        control,
        defaultValue,
        rules
    })

    const errorResult = errors && name ? Boolean(errors[name]) : false
    const errorText = errors && name ? errors[name]?.message : ''

    const generatePassword = () => {
        const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
        let password = ''
        for (let i = 0; i < 8; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length))
        }
        field.onChange(password)
    }

    const copyToClipboard = () => {
        if (field.value) {
            navigator.clipboard.writeText(field.value)
            toast.success('Đã sao chép mật khẩu')
        }
    }

    return (
        <div className='w-full'>
            <div className={cn('relative rounded-md', className)}>
                <input
                    type={showPassword ? 'text' : 'password'}
                    className={cn(
                        'flex h-8 w-full rounded border bg-transparent px-3 py-1 text-sm  transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
                        errorResult ? 'border-destructive' : 'border-input',
                        className
                    )}
                    placeholder={placeholder}
                    {...field}
                    {...props}
                />
                <div className='absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1'>
                    <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        className='h-6 w-6 text-muted-foreground hover:text-foreground'
                        onClick={() => setShowPassword((prev) => !prev)}
                        title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                        {showPassword ? <Eye size={14} /> : <EyeOff size={14} />}
                    </Button>
                    {!hiddenRandom && (
                        <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            className='h-6 w-6 text-muted-foreground hover:text-foreground'
                            onClick={generatePassword}
                            title='Tạo mật khẩu ngẫu nhiên'
                        >
                            <RefreshCw size={14} />
                        </Button>
                    )}
                    <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        className='h-6 w-6 text-muted-foreground hover:text-foreground'
                        onClick={copyToClipboard}
                        title='Sao chép mật khẩu'
                    >
                        <Copy size={14} />
                    </Button>
                </div>
            </div>
            {errorResult && <p className='text-destructive text-xs mt-1'>{errorText}</p>}
        </div>
    )
}
