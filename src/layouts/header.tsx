import { useEffect, useState } from 'react'
import { CustomSeparator } from '~/components/customs/cus-separator'
import { SidebarTrigger } from '~/components/customs/cus-sidebar'
import { cn } from '~/utils/cns'
import { HeaderNav } from './header-nav'
import { useLayout } from '~/contexts/layout-provider'

type HeaderProps = React.HTMLAttributes<HTMLElement> & {
    fixed?: boolean
    ref?: React.Ref<HTMLElement>
}

export function Header({ className, fixed, children, ...props }: HeaderProps) {
    const [offset, setOffset] = useState(0)
    const { menuMode } = useLayout()
    const hasHorizontalMenu = menuMode === 'horizontal'

    useEffect(() => {
        const onScroll = () => {
            setOffset(document.body.scrollTop || document.documentElement.scrollTop)
        }

        // Add scroll listener to the body
        document.addEventListener('scroll', onScroll, { passive: true })

        // Clean up the event listener on unmount
        return () => document.removeEventListener('scroll', onScroll)
    }, [])

    return (
        <header
            className={cn(
                'z-50',
                hasHorizontalMenu ? 'h-auto' : 'h-12',
                fixed && 'header-fixed peer/header sticky top-0 w-[inherit]',
                offset > 10 && fixed ? 'shadow' : 'shadow-none',
                className
            )}
            {...props}
        >
            {/* Main header row */}
            <div
                className={cn(
                    'relative flex h-12 items-center gap-3 p-4 sm:gap-4',
                    offset > 10 &&
                        fixed &&
                        'after:bg-background/20 after:absolute after:inset-0 after:-z-10 after:backdrop-blur-lg'
                )}
            >
                <SidebarTrigger mode='outline' className='max-md:scale-125 border-none' />
                <CustomSeparator orientation='vertical' className='h-6' />
                {children}
            </div>

            {/* Horizontal menu tabs row - only show when in horizontal mode */}
            {hasHorizontalMenu && (
                <div className='border-t border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60'>
                    <div className='px-0'>
                        <HeaderNav />
                    </div>
                </div>
            )}
        </header>
    )
}
