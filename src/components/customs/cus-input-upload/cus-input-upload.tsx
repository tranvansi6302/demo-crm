import React, { useCallback, useState, useRef } from 'react'
import { FileText, X } from 'lucide-react' // Sử dụng icon file và xóa
import { useController, type FieldValues, type UseControllerProps } from 'react-hook-form'
import { cn } from '~/utils/cns'
import { CustomButton } from '../cus-button'
import { toastError } from '~/libs/toast.lib'

// Định nghĩa Props
interface FileToBase64InputProps<T extends FieldValues> extends UseControllerProps<T> {
    label: string
    accept?: string
    maxSizeMB?: number // Kích thước tối đa tính bằng Megabytes (MB)
    className?: string
}

// Hàm chuyển đổi File sang Base64 (giữ nguyên)
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => {
            const base64String = (reader.result as string).split(',')[1]
            resolve(base64String)
        }
        reader.onerror = (error) => reject(error)
    })
}

const isExternalUrl = (val: unknown): val is string => {
    if (typeof val !== 'string' || val.length === 0) return false
    // Kiểm tra không phải Base64 và trông giống một đường dẫn (có / hoặc . )
    return !val.startsWith('data:') && (val.includes('/') || val.includes('.'))
}

export function FileToBase64Input<T extends FieldValues>({
    label,
    name,
    control,
    accept = '.pdf,.doc,.docx,.xlsx,.xls,.txt',
    maxSizeMB = 5,
    className = '',
    ...props
}: FileToBase64InputProps<T>) {
    const {
        field: { onChange, value }, // value có thể là Base64 hoặc URL
        fieldState: { error }
    } = useController({ name, control, ...props })

    const [fileName, setFileName] = useState<string>('')
    // State mới để lưu URL nếu đang ở chế độ Edit (từ form data)
    const [externalUrl, setExternalUrl] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Khởi tạo trạng thái file name dựa trên giá trị đã có (nếu có)
    React.useEffect(() => {
        const hasValue = value && typeof value === 'string' && value.length > 0

        if (hasValue && fileName === '') {
            if (isExternalUrl(value)) {
                // 1. CHẾ ĐỘ EDIT: Giá trị là URL/Đường dẫn
                setFileName('Đã có tệp') // Tên hiển thị theo yêu cầu
                setExternalUrl(value) // Lưu URL để tạo thẻ <a>
            } else {
                // 2. CHẾ ĐỘ EDIT: Giá trị là Base64 cũ (hoặc sau khi upload xong)
                setFileName('Đã có file tài liệu')
                setExternalUrl(null)
            }
        } else if (!hasValue && fileName && fileName !== 'Chưa có tệp nào được chọn') {
            // Xử lý khi giá trị bị xóa từ bên ngoài
            setFileName('')
            setExternalUrl(null)
        }
    }, [value, fileName]) // Cần theo dõi cả value và fileName

    // Xử lý sự kiện khi có file được chọn
    const handleFileChange = useCallback(
        async (event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0]
            const maxSize = maxSizeMB * 1024 * 1024

            if (file) {
                if (file.size > maxSize) {
                    toastError({
                        keyLang: `Kích thước file không được vượt quá ${maxSizeMB}MB`
                    })
                    event.target.value = ''
                    setFileName('')
                    onChange('')
                    return
                }

                // Cập nhật tên file thực và xóa URL cũ (vì đang chọn file mới)
                setFileName(file.name)
                setExternalUrl(null)

                try {
                    const base64 = await fileToBase64(file)
                    onChange(base64)
                } catch (e) {
                    onChange('')
                    setFileName('Lỗi đọc file')
                    event.target.value = ''
                }
            } else {
                // Xử lý trường hợp người dùng hủy chọn file
                setFileName('')
                setExternalUrl(null)
                onChange('')
            }
        },
        [onChange, maxSizeMB]
    )

    // Xử lý xóa file đã chọn
    const handleClearFile = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
        setFileName('')
        setExternalUrl(null) // Xóa URL cũ
        onChange('')
    }

    // Xử lý nút click để mở hộp thoại chọn file
    const handleButtonClick = () => {
        fileInputRef.current?.click()
    }

    // Biến phụ để hiển thị
    const displayFileName = fileName || 'Chưa có tệp nào được chọn'
    const isFilePresent = !!fileName || !!value
    const isFileUrl = !!externalUrl // Kiểm tra xem file hiện tại có phải là URL không

    return (
        <div className={cn('space-y-1', className)}>
            <label className='text-sm font-medium leading-none'>
                {label}
                <span className='text-xs text-muted-foreground ml-2'>
                    (Tối đa {maxSizeMB}MB, định dạng: {accept})
                </span>
            </label>

            <div className='flex w-full items-center space-x-2'>
                {/* Input ẩn */}
                <input type='file' ref={fileInputRef} accept={accept} onChange={handleFileChange} className='hidden' />

                {/* Nút Chọn Tệp */}
                <CustomButton
                    type='button'
                    onClick={handleButtonClick}
                    className='shrink-0'
                    mode={'soft'}
                    color={'primary'}
                    size={'sm'}
                >
                    Chọn Tệp
                </CustomButton>

                {/* Hiển thị tên file và nút xóa */}
                <div
                    className={cn(
                        'flex-1 min-w-0 flex items-center h-8 rounded border border-input bg-background px-3 py-2 text-sm text-muted-foreground',
                        error && 'border-red-500'
                    )}
                >
                    <FileText className='w-4 h-4 mr-2 shrink-0' />

                    {/* SỬA ĐỔI: Hiển thị tên tệp như một liên kết nếu là URL */}
                    {isFileUrl ? (
                        <a
                            href={externalUrl!}
                            target='_blank'
                            rel='noopener noreferrer'
                            className='truncate text-foreground underline hover:text-blue-600 transition-colors cursor-pointer'
                        >
                            {displayFileName}
                        </a>
                    ) : (
                        <span className='truncate text-foreground max-w-60'>{displayFileName}</span>
                    )}

                    {/* Hiển thị nút xóa nếu có file (Base64/URL/Tên mới) */}
                    {isFilePresent && (
                        <CustomButton
                            type='button'
                            size='icon'
                            mode={'text'}
                            className='w-4 h-4 ml-auto shrink-0 text-gray-600 bg-gray-200 border-none'
                            onClick={handleClearFile}
                            aria-label='Xóa file'
                        >
                            <X className='w-4 h-4' />
                        </CustomButton>
                    )}
                </div>
            </div>

            {/* Hiển thị lỗi từ hook-form */}
            {error && <p className='text-sm font-medium text-red-500'>{error.message}</p>}
        </div>
    )
}
