import * as AvatarPrimitive from '@radix-ui/react-avatar'
import * as React from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '~/shadcn/avatar'

export interface CustomAvatarProps extends React.ComponentProps<typeof AvatarPrimitive.Root> {
    src?: string
    alt?: string
    fallback?: string
}

function CustomAvatar({ className, src, alt, fallback, children, ...props }: CustomAvatarProps) {
    if (src || fallback) {
        return (
            <Avatar className={className} {...props}>
                <AvatarImage src={src} alt={alt} />
                <AvatarFallback>{fallback}</AvatarFallback>
                {children}
            </Avatar>
        )
    }
    return (
        <Avatar className={className} {...props}>
            {children}
        </Avatar>
    )
}

export interface CustomAvatarImageProps extends React.ComponentProps<typeof AvatarPrimitive.Image> {}

function CustomAvatarImage({ className, ...props }: CustomAvatarImageProps) {
    return <AvatarImage className={className} {...props} />
}

export interface CustomAvatarFallbackProps extends React.ComponentProps<typeof AvatarPrimitive.Fallback> {}

function CustomAvatarFallback({ className, ...props }: CustomAvatarFallbackProps) {
    return <AvatarFallback className={className} {...props} />
}

export { CustomAvatar, CustomAvatarFallback, CustomAvatarImage }
