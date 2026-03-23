import { Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'
import { MenuCatalogList } from './sys-menu-catalog/menu-catalog-list'

export const sysRouter = [
    {
        path: '/sys/defines/menus',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <MenuCatalogList />
            </Suspense>
        )
    }
]
