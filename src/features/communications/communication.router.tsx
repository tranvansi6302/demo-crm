import { lazy, Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'
import { TopicList } from './co-defines/co-define-topics/co-define-topic-list/index'

const CommunicationListPage = lazy(() => import('./co-posts/co-post-list/index').then((module) => ({ default: module.PostList })))
const CommunicationCreatePage = lazy(() =>
    import('./co-posts/co-create-post/index').then((module) => ({ default: module.CreatePost }))
)
const CommunicationEditPage = lazy(() => import('./co-posts/co-edit-post/index').then((module) => ({ default: module.EditPost })))

const CommunicationTopicPage = lazy(() =>
    import('./co-defines/co-define-topics/co-define-topic-list/index').then((module) => ({ default: module.TopicList }))
)

const CommunicationFeedPage = lazy(() => import('./co-feed/index').then((module) => ({ default: module.NewsFeed })))

export const communicationsRouter = [
    {
        path: '/communications-internal',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CommunicationListPage />
            </Suspense>
        )
    },
    {
        path: '/communications-internal/create',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CommunicationCreatePage />
            </Suspense>
        )
    },
    {
        path: '/communications-internal/edit/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CommunicationEditPage />
            </Suspense>
        )
    },
    {
        path: '/communications-feeds',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CommunicationFeedPage />
            </Suspense>
        )
    },
    {
        path: '/communications-topics',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CommunicationTopicPage />
            </Suspense>
        )
    },
    {
        path: '/communications-topics',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <TopicList />
            </Suspense>
        )
    }
]
