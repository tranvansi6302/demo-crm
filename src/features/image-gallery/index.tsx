// src/pages/admin/ImageManagement.tsx
import { useState, useRef } from 'react'
import { Upload, Trash2, Eye, X, Loader2 } from 'lucide-react'
import { Button } from '~/shadcn/button'
import { Input } from '~/shadcn/input'
import { CardContent } from '~/shadcn/card'
import { Checkbox } from '~/shadcn/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '~/shadcn/dialog'
import { cn } from '~/utils/cns'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { LangSwitch } from '~/components/lang-swich'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { Breadcrumb } from '~/components/bread-crumb'
// Giả lập data (thay bằng API thật khi dùng)
type ImageItem = {
    id: string
    url: string
    name: string
    size: string
    uploadedAt: string
}

const mockImages: ImageItem[] = [
    {
        id: '1',
        url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
        name: 'mountain-01.jpg',
        size: '1.2 MB',
        uploadedAt: '2026-01-15'
    },
    {
        id: '2',
        url: 'https://images.unsplash.com/photo-1518098268026-4e266b1f3cd8?w=400',
        name: 'sunset-ocean.jpg',
        size: '2.8 MB',
        uploadedAt: '2026-01-14'
    },
    {
        id: '3',
        url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400',
        name: 'forest-river.jpg',
        size: '0.9 MB',
        uploadedAt: '2026-01-12'
    }
    // ... thêm nhiều ảnh nữa nếu muốn demo
]

export default function ImageManagement() {
    const [images, setImages] = useState<ImageItem[]>(mockImages)
    const [selectedIds, setSelectedIds] = useState<string[]>([])
    const [previewImage, setPreviewImage] = useState<ImageItem | null>(null)
    const [uploading, setUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const t = useTrans()

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.length) return

        setUploading(true)

        // Giả lập upload 1.5s
        setTimeout(() => {
            const newImages = Array.from(e.target.files!).map((file, index) => ({
                id: `${Date.now()}-${index}`,
                url: URL.createObjectURL(file),
                name: file.name,
                size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
                uploadedAt: new Date().toISOString().split('T')[0]
            }))

            setImages((prev) => [...newImages, ...prev])
            setUploading(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }, 1500)
    }

    const toggleSelect = (id: string) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
    }

    const deleteSelected = () => {
        if (!selectedIds.length) return
        if (!confirm(`Xóa ${selectedIds.length} ảnh?`)) return

        setImages((prev) => prev.filter((img) => !selectedIds.includes(img.id)))
        setSelectedIds([])
    }

    const deleteSingle = (id: string) => {
        if (!confirm('Xóa ảnh này?')) return
        setImages((prev) => prev.filter((img) => img.id !== id))
        setSelectedIds((prev) => prev.filter((i) => i !== id))
    }

    return (
        <div className='min-h-screen'>
            <Header fixed>
                <div className={`ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full`}>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={[t('Thiết lập'), t('Thư viện hình ảnh')]} />

                        <div className='flex flex-wrap gap-3'>
                            <Button
                                variant='destructive'
                                size='sm'
                                className='h-8! rounded'
                                disabled={!selectedIds.length}
                                onClick={deleteSelected}
                            >
                                <Trash2 className='h-4 w-4' />
                                Xóa ({selectedIds.length})
                            </Button>

                            <div className='relative'>
                                <Input
                                    type='file'
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    multiple
                                    accept='image/*'
                                    className='hidden'
                                />
                                <Button
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploading}
                                    className='h-8! rounded'
                                >
                                    {uploading ? (
                                        <>
                                            <Loader2 className='h-4 w-4 animate-spin' />
                                            Đang tải lên...
                                        </>
                                    ) : (
                                        <>
                                            <Upload className='h-4 w-4' />
                                            Tải ảnh lên
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className='min-h-screen'>
                        <CardContent className='px-0 rounded shadow-none'>
                            {images.length === 0 ? (
                                <div className='text-center py-16 text-muted-foreground'>
                                    Chưa có ảnh nào. Hãy bắt đầu bằng cách tải lên!
                                </div>
                            ) : (
                                <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4'>
                                    {images.map((img) => {
                                        const isSelected = selectedIds.includes(img.id)

                                        return (
                                            <div
                                                key={img.id}
                                                className={cn(
                                                    'group relative rounded-lg border bg-card overflow-hidden',
                                                    'transition-all duration-200',
                                                    isSelected
                                                        ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                                                        : 'hover:ring-1 hover:ring-primary/50'
                                                )}
                                            >
                                                {/* Checkbox */}
                                                <div className='absolute top-2 left-2 z-10'>
                                                    <Checkbox
                                                        checked={isSelected}
                                                        onCheckedChange={() => toggleSelect(img.id)}
                                                        className='bg-background border-background shadow-md data-[state=checked]:bg-primary data-[state=checked]:border-primary'
                                                    />
                                                </div>

                                                {/* Image */}
                                                <div className='aspect-square relative'>
                                                    <img
                                                        src={img.url}
                                                        alt={img.name}
                                                        className='object-cover w-full h-full transition-transform group-hover:scale-105'
                                                    />
                                                </div>

                                                {/* Footer info */}
                                                <div className='p-2.5 text-xs bg-muted/40'>
                                                    <p className='font-medium truncate'>{img.name}</p>
                                                    <div className='flex justify-between text-muted-foreground mt-0.5'>
                                                        <span>{img.size}</span>
                                                        <span>{img.uploadedAt}</span>
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className='absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2'>
                                                    <Button
                                                        variant='secondary'
                                                        size='icon'
                                                        className='h-9 w-9 rounded-full'
                                                        onClick={() => setPreviewImage(img)}
                                                    >
                                                        <Eye className='h-4 w-4' />
                                                    </Button>

                                                    <Button
                                                        variant='destructive'
                                                        size='icon'
                                                        className='h-9 w-9 rounded-full'
                                                        onClick={() => deleteSingle(img.id)}
                                                    >
                                                        <Trash2 className='h-4 w-4' />
                                                    </Button>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </CardContent>

                        <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
                            <DialogContent className='max-w-4xl p-0 gap-0 bg-transparent border-none'>
                                <DialogHeader className='sr-only'>
                                    <DialogTitle>Xem ảnh</DialogTitle>
                                </DialogHeader>

                                <div className='relative'>
                                    {previewImage && (
                                        <>
                                            <img
                                                src={previewImage.url}
                                                alt={previewImage.name}
                                                className='max-h-[85vh] w-full object-contain rounded-lg'
                                            />

                                            <Button
                                                variant='ghost'
                                                size='icon'
                                                className='absolute top-4 right-4 bg-background/80 backdrop-blur-sm hover:bg-background/90'
                                                onClick={() => setPreviewImage(null)}
                                            >
                                                <X className='h-5 w-5' />
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
            </Main>
        </div>
    )
}
