import { Globe } from 'lucide-react'
import { useState } from 'react'
import { CustomAvatar, CustomAvatarFallback } from '~/components/customs/cus-avatar'
import { CustomButton } from '~/components/customs/cus-button'
import { cn } from '~/utils/cns'
import { formatTimeAgo } from '~/utils/format'
import type { PostCatalogResType } from '../../co-posts/co-post.type'
import { ImageLightbox } from './co-image-lightbox'

export function PostItem({ post }: { post: PostCatalogResType }) {
    const [isExpanded, setIsExpanded] = useState(false)
    const [lightboxOpen, setLightboxOpen] = useState(false)
    const [lightboxImageIndex, setLightboxImageIndex] = useState(0)

    const handleImageClick = (index: number) => {
        setLightboxImageIndex(index)
        setLightboxOpen(true)
    }

    // Map API data to component
    const images = post.postFiles || []

    const createdAt = post.postCreatedDate
        ? new Date(post.postCreatedDate * 1000).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
          })
        : ''

    // Logic for Image Grid
    const renderImages = () => {
        if (!images || images.length === 0) return null

        const count = images.length

        if (count === 1) {
            return (
                <div className='w-full mt-3 cursor-pointer' onClick={() => handleImageClick(0)}>
                    <img src={images[0].pfUrl} alt='Post' className='w-full h-auto rounded-lg object-cover max-h-[500px]' />
                </div>
            )
        }

        if (count === 2) {
            return (
                <div className='grid grid-cols-2 gap-1 mt-3'>
                    {images.map((img, idx) => (
                        <img
                            key={img.id}
                            src={img.pfUrl}
                            alt='Post'
                            onClick={() => handleImageClick(idx)}
                            className='w-full h-[300px] object-cover first:rounded-l last:rounded-r cursor-pointer hover:opacity-90 transition-opacity'
                        />
                    ))}
                </div>
            )
        }

        if (count === 3) {
            return (
                <div className='grid grid-cols-3 gap-1 mt-3'>
                    {images.map((img, idx) => (
                        <img
                            key={img.id}
                            src={img.pfUrl}
                            alt='Post'
                            onClick={() => handleImageClick(idx)}
                            className={cn(
                                'w-full h-[200px] object-cover cursor-pointer hover:opacity-90 transition-opacity',
                                idx === 0 && 'rounded-l',
                                idx === 2 && 'rounded-r'
                            )}
                        />
                    ))}
                </div>
            )
        }

        // 4+ images
        return (
            <div className='grid grid-cols-3 gap-1 mt-3'>
                {images.slice(0, 3).map((img, idx) => (
                    <div key={img.id} className='relative cursor-pointer' onClick={() => handleImageClick(idx)}>
                        <img
                            src={img.pfUrl}
                            alt='Post'
                            className={cn(
                                'w-full h-[200px] object-cover rounded-lg hover:opacity-90 transition-opacity',
                                idx === 0 && 'rounded-l',
                                idx === 2 && 'rounded-r'
                            )}
                        />
                        {idx === 2 && (
                            <div
                                className={cn(
                                    'absolute inset-0 bg-black/50 flex items-center justify-center cursor-pointer hover:bg-black/60 transition-colors rounded-lg',
                                    'rounded-lg'
                                )}
                            >
                                <span className='text-white text-2xl font-bold'>+{count - 3}</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        )
    }
    console.log('post', post)
    return (
        <div className='bg-white dark:bg-gray-800 rounded  p-4  border border-gray-100 dark:border-gray-700'>
            {/* Header */}
            <div className='flex items-start justify-between mb-2'>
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

            {/* Title */}
            {post.postTitle && <h3 className='text-lg font-bold text-green-600 mb-2'>{post.postTitle}</h3>}

            {/* Content */}
            <div className='mb-2 relative'>
                <style>{`
                    .post-content ul {
                        list-style-type: disc !important;
                        padding-left: 1.5rem !important;
                    }
                    .post-content ol {
                        list-style-type: decimal !important;
                        padding-left: 1.5rem !important;
                    }
                    .post-content blockquote {
                        border-left: 4px solid #e5e7eb;
                        padding-left: 1rem;
                        margin-left: 0;
                        margin-right: 0;
                        font-style: italic;
                        color: #4b5563;
                    }
                    .post-content a {
                        color: #2563eb !important;
                        text-decoration: underline !important;
                        cursor: pointer !important;
                    }
                    .post-content h1 {
                        font-size: 2.25em !important;
                        font-weight: bold !important;
                        line-height: 1.1;
                        margin-top: 0.5rem;
                        margin-bottom: 0.5rem;
                    }
                    .post-content h2 {
                        font-size: 1.875em !important;
                        font-weight: bold !important;
                        margin-top: 0.5rem;
                        margin-bottom: 0.5rem;
                    }
                    .post-content h3 {
                        font-size: 1.5em !important;
                        font-weight: bold !important;
                        margin-top: 0.5rem;
                        margin-bottom: 0.5rem;
                    }
                    .post-content h4 {
                        font-size: 1.25em !important;
                        font-weight: bold !important;
                        margin-top: 0.5rem;
                        margin-bottom: 0.5rem;
                    }
                    .post-content h5 {
                        font-size: 1.125em !important;
                        font-weight: bold !important;
                        margin-top: 0.5rem;
                        margin-bottom: 0.5rem;
                    }
                    .post-content h6 {
                        font-size: 1em !important;
                        font-weight: bold !important;
                        margin-top: 0.5rem;
                        margin-bottom: 0.5rem;
                    }
                    .post-content p {
                        margin-bottom: 0.5rem;
                    }
                    .post-content img {
                        max-width: 100%;
                        height: auto;
                        border-radius: 0.5rem;
                        margin: 0.5rem 0;
                    }
                    .post-content strong {
                        font-weight: bold;
                    }
                    .post-content em {
                        font-style: italic;
                    }
                    .post-content u {
                        text-decoration: underline;
                    }
                    .post-content s {
                        text-decoration: line-through;
                    }
                    .post-content mark {
                        background-color: #fef08a;
                        padding: 0.125rem 0.25rem;
                        border-radius: 0.125rem;
                    }
                `}</style>
                <div
                    className={cn(
                        'post-content text-gray-800 dark:text-gray-200 text-sm leading-relaxed overflow-hidden',
                        isExpanded ? 'max-h-none' : 'max-h-[150px]'
                    )}
                    dangerouslySetInnerHTML={{ __html: post.postContent }}
                />

                {/* Blur / Expander Overlay */}
                {!isExpanded && post.postContent && post.postContent.length > 200 && (
                    <div className='absolute bottom-0 left-0 right-0 h-20 bg-linear-to-t from-white via-white/80 to-transparent dark:from-gray-800 dark:via-gray-800/80 flex items-end justify-center'>
                        <CustomButton
                            size={'sm'}
                            mode={'soft'}
                            className='bg-transparent text-primary rounded-full font-semibold'
                            onClick={() => setIsExpanded(true)}
                        >
                            Xem thêm...
                        </CustomButton>
                    </div>
                )}

                {isExpanded && (
                    <div className='flex justify-center mt-2'>
                        <CustomButton
                            size={'sm'}
                            mode={'soft'}
                            color={'warning'}
                            className='font-semibold bg-transparent rounded-full'
                            onClick={() => setIsExpanded(false)}
                        >
                            Thu gọn
                        </CustomButton>
                    </div>
                )}
            </div>

            {/* Images */}
            {renderImages()}

            {/* Image Lightbox */}
            {lightboxOpen && (
                <ImageLightbox post={post} initialImageIndex={lightboxImageIndex} onClose={() => setLightboxOpen(false)} />
            )}
        </div>
    )
}
