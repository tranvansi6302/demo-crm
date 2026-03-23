import * as React from 'react'
import { Skeleton } from '~/shadcn/skeleton'

export interface CustomSkeletonProps extends React.ComponentProps<'div'> {}

function CustomSkeleton({ className, ...props }: CustomSkeletonProps) {
    return <Skeleton className={className} {...props} />
}

export { CustomSkeleton }
