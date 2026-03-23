import { Skeleton } from '~/shadcn/skeleton'

export function PostSkeleton() {
    return (
        <div className='bg-white dark:bg-gray-800 rounded p-4 mb-4 border border-gray-100 dark:border-gray-700'>
            {/* Header */}
            <div className='flex items-start justify-between mb-2'>
                <div className='flex items-center gap-3'>
                    <Skeleton className='w-10 h-10 rounded-full' />
                    <div className='space-y-2'>
                        <Skeleton className='h-4 w-32' />
                        <Skeleton className='h-3 w-24' />
                    </div>
                </div>
            </div>

            {/* Title */}
            <Skeleton className='h-6 w-3/4 mb-3' />

            {/* Content */}
            <div className='space-y-2 mb-3'>
                <Skeleton className='h-4 w-full' />
                <Skeleton className='h-4 w-full' />
                <Skeleton className='h-4 w-2/3' />
            </div>

            {/* Images placeholder */}
            <Skeleton className='h-[300px] w-full rounded-lg' />
        </div>
    )
}

export function PostSkeletonList({ count = 3 }: { count?: number }) {
    return (
        <div className='flex flex-col gap-3'>
            {Array.from({ length: count }).map((_, index) => (
                <PostSkeleton key={index} />
            ))}
        </div>
    )
}
