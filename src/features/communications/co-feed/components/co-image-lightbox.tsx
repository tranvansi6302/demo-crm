import { ChevronLeft, ChevronRight, Globe, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CustomAvatar, CustomAvatarFallback } from '~/components/customs/cus-avatar'
import type { PostCatalogResType } from '../../co-posts/co-post.type'
import { formatTimeAgo } from '~/utils/format'

interface ImageLightboxProps {
    post: PostCatalogResType
    initialImageIndex: number
    onClose: () => void
}

export function ImageLightbox({ post, initialImageIndex, onClose }: ImageLightboxProps) {
    const [currentIndex, setCurrentIndex] = useState(initialImageIndex)
    const images = post.postFiles || []

    const author = {
        name: `${post.employeeInfo?.empFirstName || ''} ${post.employeeInfo?.empLastName || ''}`.trim(),
        avatar: post.employeeInfo?.empImage || 'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'
    }

    const createdAt = post.postCreatedDate
        ? new Date(post.postCreatedDate * 1000).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
          })
        : ''

    const handlePrevious = () => {
        setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))
    }

    const handleNext = () => {
        setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))
    }

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
            if (e.key === 'ArrowLeft') handlePrevious()
            if (e.key === 'ArrowRight') handleNext()
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [currentIndex])

    // Prevent body scroll when lightbox is open
    useEffect(() => {
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = 'unset'
        }
    }, [])

    return (
        <div
            className='fixed inset-0 z-50 bg-black/95 flex'
            onClick={onClose} // Click backdrop to close
        >
            {/* Left Side - Image Viewer */}
            <div className='flex-1 flex items-center justify-center relative'>
                {/* Close Button - Moved to left side */}
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        onClose()
                    }}
                    className='absolute top-4 left-4 z-10 p-2 rounded-full bg-gray-800/50 hover:bg-gray-700/50 text-white transition-colors'
                    title='Đóng (Esc)'
                >
                    <X className='w-6 h-6' />
                </button>

                {/* Previous Button */}
                {images.length > 1 && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation()
                            handlePrevious()
                        }}
                        className='absolute left-4 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-gray-800/50 hover:bg-gray-700/50 text-white transition-colors'
                        title='Ảnh trước (←)'
                    >
                        <ChevronLeft className='w-6 h-6' />
                    </button>
                )}

                {/* Image */}
                <div
                    className='max-w-full max-h-full p-8 flex items-center justify-center'
                    onClick={(e) => e.stopPropagation()} // Only prevent close when clicking image itself
                >
                    <img
                        src={images[currentIndex]?.pfUrl}
                        alt={`Image ${currentIndex + 1}`}
                        className='max-w-full max-h-[90vh] object-contain rounded'
                    />
                </div>

                {/* Next Button */}
                {images.length > 1 && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation()
                            handleNext()
                        }}
                        className='absolute right-4 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-gray-800/50 hover:bg-gray-700/50 text-white transition-colors'
                        title='Ảnh tiếp (→)'
                    >
                        <ChevronRight className='w-6 h-6' />
                    </button>
                )}

                {/* Image Counter */}
                {images.length > 1 && (
                    <div className='absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-gray-800/70 text-white text-sm'>
                        {currentIndex + 1} / {images.length}
                    </div>
                )}
            </div>

            {/* Right Side - Post Content (Increased width to 500px) */}
            <div
                className='w-full lg:w-[500px] bg-white dark:bg-gray-900 flex flex-col overflow-hidden'
                onClick={(e) => e.stopPropagation()} // Prevent close when clicking content area
            >
                <div className='flex items-start justify-between p-3 border-b'>
                    <div className='flex items-center gap-3'>
                        <CustomAvatar src={post?.employeeInfo?.empImage} alt='User' className='w-10 h-10'>
                            <CustomAvatarFallback>{post?.employeeInfo?.empFirstName?.charAt(0)}</CustomAvatarFallback>
                        </CustomAvatar>
                        <div>
                            <div className='flex items-center gap-1 flex-wrap'>
                                <span className='font-bold text-gray-900 dark:text-white text-sm'>
                                    {post?.employeeInfo?.empFirstName} {post?.employeeInfo?.empLastName}
                                </span>
                                <div className='w-1 h-1 rounded-full bg-gray-400 mx-1'></div>
                                <div className='flex items-center gap-1 text-xs text-gray-500'>
                                    <span>{formatTimeAgo(post?.postCreatedDate)}</span>
                                </div>
                            </div>
                            <div className='flex  items-center gap-1 text-xs mt-0.5 text-gray-500'>
                                <Globe className='w-2.5 h-2.5' />
                                Công khai
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className='flex-1 overflow-y-auto p-4'>
                    {/* Title */}
                    {post.postTitle && <h3 className='text-lg font-bold text-green-600 mb-3 '>{post.postTitle}</h3>}

                    {/* Post Content */}
                    <div
                        className='text-gray-800 dark:text-gray-200 text-sm leading-relaxed'
                        dangerouslySetInnerHTML={{ __html: post.postContent }}
                    />
                </div>

                {/* Thumbnail Navigation */}
                {images.length > 1 && (
                    <div className='p-4 border-t border-gray-200 dark:border-gray-700'>
                        <div className='flex gap-2 overflow-x-auto scrollbar-hide'>
                            {images.map((img, idx) => (
                                <button
                                    key={img.id}
                                    onClick={() => setCurrentIndex(idx)}
                                    className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                                        idx === currentIndex
                                            ? 'border-green-500 opacity-100'
                                            : 'border-transparent opacity-50 hover:opacity-75'
                                    }`}
                                >
                                    <img src={img.pfUrl} alt={`Thumbnail ${idx + 1}`} className='w-full h-full object-cover' />
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
