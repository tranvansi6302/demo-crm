/* eslint-disable @typescript-eslint/no-explicit-any */
import { useController, type Control } from 'react-hook-form'
import { useRef, useState, useEffect } from 'react'
import { ImagePlus } from 'lucide-react'
import { toast } from 'sonner'
import { useTrans } from '~/hooks/use-trans'
import LangText from '~/components/lang-text'

const MAX_SIZE_UPLOAD = 1 * 1024 * 1024 // 1MB

export default function UploadImagePreview({
    name,
    control,
    errors,
    width = 'w-full',
    aspect = 'aspect-[3/1]',
    isDisableLabel,
    circle
}: {
    name: string
    control: Control<any>
    errors?: any
    width?: string
    aspect?: string
    isDisableLabel?: boolean
    circle?: boolean
}) {
    const { field } = useController({ name, control })
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const t = useTrans()

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (file && file.size > MAX_SIZE_UPLOAD) {
            toast.warning(t('w_ps_file_too_large') ?? '')
            return
        }

        const reader = new FileReader()
        reader.onload = () => {
            const result = reader.result as string
            const base64Data = result.split(',')[1]

            field.onChange(base64Data) // chỉ lưu phần base64
            setPreviewUrl(result) // hiển thị ảnh có tiền tố data:image
        }
        reader.readAsDataURL(file)
    }

    useEffect(() => {
        if (!field.value) return

        if (typeof field.value === 'string') {
            if (field.value.startsWith('http')) {
                // Trường hợp là URL
                setPreviewUrl(field.value)
            } else if (field.value.length > 50) {
                // Trường hợp là base64
                setPreviewUrl('data:image/jpeg;base64,' + field.value)
            }
        }
    }, [field.value])

    return (
        <div className='space-y-1'>
            <div
                className={`relative ${width} ${aspect} border border-dashed ${
                    errors?.[name] ? 'border-destructive' : 'border-gray-300'
                }   cursor-pointer group overflow-hidden
        ${circle ? 'rounded-full' : 'rounded-md'} 
        `}
                onClick={() => fileInputRef.current?.click()}
            >
                {previewUrl ? (
                    <>
                        <img src={previewUrl} alt='Preview' className='w-full h-full' />
                        <div className='absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center'>
                            <ImagePlus className='text-white w-8 h-8' />
                        </div>
                    </>
                ) : (
                    <div className='flex flex-col items-center justify-center h-full text-gray-400'>
                        <div className='border border-dashed border-green-300 rounded-full p-2 bg-gray-100'>
                            <ImagePlus className='w-10 h-10' strokeWidth={1} />
                        </div>

                        {!isDisableLabel && <LangText langKey='w_ps_click_upload_img' className='text-main text-gray-700 mt-2' />}
                    </div>
                )}
            </div>

            <input
                type='file'
                accept='image/jpeg, image/jpg, image/png'
                ref={fileInputRef}
                className='hidden'
                onChange={handleImageChange}
            />

            {errors?.[name] && <p className='text-red-500 text-xs'>{errors[name]?.message}</p>}
        </div>
    )
}
