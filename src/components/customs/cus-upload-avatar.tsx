import { CameraIcon, UploadIcon } from 'lucide-react'
import { type ChangeEvent, useEffect, useState, useRef } from 'react'
import { type Control, useController } from 'react-hook-form'
import { cn } from '~/utils/cns'
import { toastError } from '~/libs/toast.lib'
import LangText from '../lang-text'

interface CustomUploadAvatarProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: Control<any>
    name: string
    defaultValue?: string
    className?: string
    rounded?: 'full' | 'md'
    avatarDefault?: string
    borderNone?: boolean
    size?: number
    mode?: 'employee' | 'customer' | 'default'
    disabled?: boolean
}

export function CustomUploadAvatar({
    control,
    name,
    defaultValue,
    className,
    size,
    rounded = 'full',
    avatarDefault = 'https://cdn-icons-png.flaticon.com/128/5530/5530933.png',
    borderNone = false,
    mode,
    disabled = false
}: CustomUploadAvatarProps) {
    const { field } = useController({
        control,
        name,
        disabled
    })
    const [preview, setPreview] = useState<string | undefined>(defaultValue || field.value)
    const fileInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (
            field.value &&
            typeof field.value === 'string' &&
            (field.value.startsWith('http') || field.value.startsWith('data:image'))
        ) {
            setPreview(field.value)
        }
    }, [field.value])

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        // Validate actual file content by checking magic bytes
        const isValidImage = await validateImageFile(file)
        if (!isValidImage) {
            toastError({ keyLang: 'File không phải là ảnh hợp lệ. Vui lòng chọn file ảnh thực sự.' })
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
            return
        }
        // Check file size (5MB max)
        const maxSize = 1 * 1024 * 1024 // 1MB in bytes
        if (file.size > maxSize) {
            toastError({ keyLang: 'Kích thước file không được vượt quá 1MB' })
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
            return
        }

        // Validate declared MIME type
        if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
            toastError({ keyLang: 'Chỉ chấp nhận file ảnh có định dạng png, jpg, jpeg' })
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
            return
        }

        const reader = new FileReader()
        reader.onloadend = () => {
            const result = reader.result as string
            setPreview(result)
            // Remove base64 header (e.g., "data:image/png;base64,")
            const base64Data = result.split(',')[1]
            field.onChange(base64Data)
        }
        reader.readAsDataURL(file)
    }

    // Validate image file by checking magic bytes (file signature)
    const validateImageFile = (file: File): Promise<boolean> => {
        return new Promise((resolve) => {
            const reader = new FileReader()
            reader.onloadend = (e) => {
                const arr = new Uint8Array(e.target?.result as ArrayBuffer).subarray(0, 4)
                let header = ''
                for (let i = 0; i < arr.length; i++) {
                    header += arr[i].toString(16).padStart(2, '0')
                }

                // Check magic bytes for common image formats
                // PNG: 89504e47
                // JPEG: ffd8ffe0, ffd8ffe1, ffd8ffe2, ffd8ffe3, ffd8ffe8
                // GIF: 47494638
                const isPNG = header.startsWith('89504e47')
                const isJPEG = header.startsWith('ffd8ff')
                const isGIF = header.startsWith('47494638')

                resolve(isPNG || isJPEG || isGIF)
            }
            reader.readAsArrayBuffer(file.slice(0, 4))
        })
    }

    return (
        <div className={cn('flex flex-col items-center', className)}>
            <div
                className={`relative shrink-0 w-${size || 30} h-${size || 30} rounded-${rounded} ${
                    borderNone ? '' : `${mode === 'employee' ? 'border-2' : 'border-3'} border-teal-500`
                } p-1 flex items-center justify-center group`}
                style={{ width: size ? `${size}px` : '100px', height: size ? `${size}px` : '100px' }}
            >
                <input
                    ref={fileInputRef}
                    type='file'
                    disabled={disabled}
                    accept='image/png, image/jpeg, image/jpg'
                    className={cn(
                        'absolute inset-0 w-full h-full shrink-0 opacity-0 z-20 rounded-full',
                        !disabled && 'cursor-pointer'
                    )}
                    onChange={handleFileChange}
                />

                <img className={`w-full h-full object-contain rounded-${rounded}`} src={preview || avatarDefault} alt='Avatar' />

                <div
                    className={`absolute cursor-pointer bottom-0  bg-teal-600 rounded-full ${
                        mode === 'employee' ? 'p-1 -right-1' : 'p-2 right-0'
                    } border-2 border-white z-10 pointer-events-none group-hover:scale-110 transition-all`}
                >
                    <CameraIcon className={` ${mode === 'employee' ? 'w-3 h-3' : 'w-4 h-4'} text-white`} />
                </div>
            </div>

            <div className=''>
                <p className='text-sm text-center mt-3 text-gray-500'>
                    <LangText langKey='ERP_COMMON_UPLOAD_ACCEPT' />
                </p>
                {mode === 'employee' && (
                    <button
                        type='button'
                        disabled={disabled}
                        onClick={() => fileInputRef.current?.click()}
                        className={cn(
                            'mt-3 px-4 py-1 flex items-center gap-2 text-xs font-medium rounded transition-colors',
                            disabled
                                ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
                                : 'text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/30'
                        )}
                    >
                        <UploadIcon className='w-3.5 h-3.5' />
                        <LangText langKey='ERP_COMMON_UPLOAD_BUTTON' />
                    </button>
                )}
            </div>
        </div>
    )
}
