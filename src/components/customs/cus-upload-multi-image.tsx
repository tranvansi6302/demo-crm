import { ImagePlus, X } from 'lucide-react'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { type Control, useController } from 'react-hook-form'
import { toast } from 'sonner'
import { cn } from '~/utils/cns'
import { CustomLabel } from './cus-label'
import { toastError } from '~/libs/toast.lib'

interface CustomUploadMultiImageProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: Control<any>
    name: string
    maxFiles?: number
    label?: string
    required?: boolean
    error?: string
    onAdd?: (base64: string, preview: string) => void | Promise<void>
    onRemove?: (index: number, value: string, preview: string) => void | Promise<void>
}

export function CustomUploadMultiImage({
    control,
    name,
    maxFiles = 5,
    label,
    required,
    error,
    onAdd,
    onRemove
}: CustomUploadMultiImageProps) {
    const { field } = useController({
        control,
        name
    })

    const [previews, setPreviews] = useState<string[]>([])
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Sync field value with previews when loaded or changed
    useEffect(() => {
        if (Array.isArray(field.value) && field.value.length > 0) {
            // Assuming field.value are base64 strings without prefix for API,
            // we need prefix for preview. Or if they are full URLs/DataURLs
            const validPreviews = field.value.map((val: string) => {
                if (val?.startsWith('http') || val?.startsWith('data:image')) {
                    return val
                }
                // Determine mime type if possible, otherwise assume png/jpeg
                return `data:image/jpeg;base64,${val}`
            })

            // Only update if previews actually changed to avoid infinite loop
            if (JSON.stringify(validPreviews) !== JSON.stringify(previews)) {
                setPreviews(validPreviews)
            }
        } else if ((!field.value || field.value.length === 0) && previews.length > 0) {
            setPreviews([])
        }
    }, [field.value]) // Watch field.value changes

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        if (files.length === 0) return

        const currentCount = field.value?.length || 0
        if (currentCount + files.length > maxFiles) {
            toastError({
                keyLang: `Bạn chỉ được tải lên tối đa ${maxFiles} ảnh`
            })
            return
        }

        const maxSize = 5 * 1024 * 1024 // 5MB
        const newBase64s: string[] = []
        const newPreviews: string[] = []
        let processedCount = 0

        for (const file of files) {
            // Check file size
            if (file.size > maxSize) {
                toastError({ keyLang: `File "${file.name}" vượt quá 5MB` })
                continue
            }

            // Check declared MIME type
            if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
                toast.error('Chỉ chấp nhận file ảnh (png, jpg, jpeg, webp)')
                continue
            }

            // Validate actual file content by checking magic bytes
            const isValidImage = await validateImageFile(file)
            if (!isValidImage) {
                toastError({ keyLang: `File "${file.name}" không phải là ảnh hợp lệ` })
                continue
            }

            const reader = new FileReader()
            await new Promise<void>((resolve) => {
                reader.onloadend = async () => {
                    const result = reader.result as string
                    newPreviews.push(result)
                    const base64Data = result.split(',')[1] // Remove header
                    newBase64s.push(base64Data)

                    // Call onAdd callback if provided
                    if (onAdd) {
                        await onAdd(base64Data, result)
                    }

                    processedCount++
                    if (processedCount === files.length) {
                        // Update state and form field
                        const updatedPreviews = [...previews, ...newPreviews]
                        const updatedValue = [...(field.value || []), ...newBase64s]

                        setPreviews(updatedPreviews)
                        field.onChange(updatedValue)
                    }
                    resolve()
                }
                reader.readAsDataURL(file)
            })
        }

        // Reset input to allow selecting same file again if needed
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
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
                // WebP: 52494646 (RIFF) + WebP signature
                const isPNG = header.startsWith('89504e47')
                const isJPEG = header.startsWith('ffd8ff')
                const isGIF = header.startsWith('47494638')
                const isWebP = header.startsWith('52494646') // Basic check, WebP needs more validation

                resolve(isPNG || isJPEG || isGIF || isWebP)
            }
            reader.readAsArrayBuffer(file.slice(0, 4))
        })
    }

    const removeImage = async (index: number) => {
        const valueToRemove = field.value?.[index]
        const previewToRemove = previews[index]

        // Call onRemove callback if provided
        if (onRemove) {
            await onRemove(index, valueToRemove, previewToRemove)
        }

        const updatedPreviews = previews.filter((_, i) => i !== index)
        const updatedValue = (field.value || []).filter((_: string, i: number) => i !== index)

        setPreviews(updatedPreviews)
        field.onChange(updatedValue)
    }

    return (
        <div className='flex flex-col gap-2'>
            {label && <CustomLabel required={required}>{label}</CustomLabel>}

            <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                {previews.map((preview, index) => (
                    <div key={index} className='relative group aspect-square rounded-lg border overflow-hidden bg-gray-50'>
                        <img src={preview} alt={`Upload ${index}`} className='w-full h-full object-cover' />
                        <button
                            type='button'
                            onClick={() => removeImage(index)}
                            className='absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity'
                            title='Xóa ảnh'
                        >
                            <X className='w-4 h-4' />
                        </button>
                    </div>
                ))}

                {previews.length < maxFiles && (
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className={cn(
                            'aspect-square rounded-lg border border-dashed border-gray-300 hover:border-blue-500 cursor-pointer flex flex-col items-center justify-center gap-2 transition-colors bg-gray-50 hover:bg-blue-50/50',
                            error && 'border-red-500'
                        )}
                    >
                        <ImagePlus className='w-8 h-8 text-gray-400' />
                        <span className='text-xs text-gray-500 text-center px-2'>
                            Thêm ảnh
                            <br />({previews.length}/{maxFiles})
                        </span>
                    </div>
                )}
            </div>

            <input
                ref={fileInputRef}
                type='file'
                accept='image/png, image/jpeg, image/jpg, image/webp'
                multiple
                className='hidden'
                onChange={handleFileChange}
            />
            {error && <span className='text-xs text-red-500'>{error}</span>}
        </div>
    )
}
