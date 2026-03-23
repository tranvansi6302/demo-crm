import { Loader2Icon } from 'lucide-react'
import { useSidebar } from '~/components/customs/cus-sidebar'
import { useLayout } from '~/contexts/layout-provider'
import { cn } from '~/utils/cns'

interface LoadingOverlayProps {
    className?: string
    size?: 'sm' | 'md' | 'lg'
    // text?: string
    fullScreen?: boolean
    excludeSidebar?: boolean
}

export function LoadingOverlay({
    className,
    size = 'md',
    // text = t('ERP_LOADING_TX'),
    fullScreen = true,
    excludeSidebar = true
}: LoadingOverlayProps) {
    const sizeClasses = {
        sm: 'size-4',
        md: 'size-8',
        lg: 'size-12'
    }

    let sidebarLeft = '0'

    if (excludeSidebar && fullScreen) {
        const { state, isMobile } = useSidebar()
        const { collapsible } = useLayout()

        // Mobile: sidebar là sheet nên không cần trừ
        if (!isMobile) {
            // Offcanvas: sidebar ẩn hoàn toàn, không cần trừ
            if (collapsible === 'offcanvas') {
                sidebarLeft = '0'
            }
            // Expanded: trừ 16rem
            else if (state === 'expanded') {
                sidebarLeft = '16rem'
            }
            // Collapsed với icon: trừ 3rem
            else if (collapsible === 'icon') {
                sidebarLeft = '3rem'
            }
        }
    }

    const containerClasses = fullScreen
        ? 'fixed inset-0 z-50 flex items-center justify-center'
        : 'absolute inset-0 z-50 flex items-center justify-center'

    return (
        <div
            className={cn(containerClasses, 'bg-background/10 backdrop-blur-[1px]', className)}
            style={sidebarLeft !== '0' ? { marginLeft: sidebarLeft } : undefined}
        >
            <div className='flex flex-col items-center justify-center gap-4'>
                <Loader2Icon className={cn(sizeClasses[size], 'animate-spin text-primary')} aria-hidden='true' />
                {/* {text && <p className='text-sm font-medium text-muted-foreground animate-pulse'>{text}</p>} */}
            </div>
        </div>
    )
}
