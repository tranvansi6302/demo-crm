import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import empty from '~/assets/imgs/empty.png'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { postApi } from '../co-posts/co-post.api'
import { CreatePostBox } from './components/co-create-post-box'
import { PostItem } from './components/co-post-item'
import { PostSkeletonList } from './components/co-post-skeleton'
import { SidebarWidget } from './components/co-sidebar-widget'
export function NewsFeed() {
    const t = useTrans()
    const [searchParams, setSearchParams] = useSearchParams()

    const keywordParam = searchParams.get('postTitle') || ''
    const topicIdParam = searchParams.get('topicId') ? Number(searchParams.get('topicId')) : undefined

    const [keyword, setKeyword] = useState(keywordParam)

    // Sync local keyword state with URL param
    useEffect(() => {
        setKeyword(keywordParam)
    }, [keywordParam])

    // Debounce search update
    useEffect(() => {
        const timer = setTimeout(() => {
            if (keyword !== keywordParam) {
                setSearchParams((prev) => {
                    if (keyword) {
                        prev.set('postTitle', keyword)
                    } else {
                        prev.delete('postTitle')
                    }
                    return prev
                })
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [keyword, keywordParam, setSearchParams])

    // Fetch posts - default to published only (isActived = 1)
    const { data: posts, isLoading } = useQuery({
        queryKey: ['feed-posts', keywordParam, topicIdParam],
        queryFn: () =>
            postApi.getFiltered({
                postTitle: keywordParam || undefined,
                topicId: topicIdParam,
                isActived: 1 // Mặc định chỉ lấy bài đã xuất bản
            })
    })

    const handleTopicClick = (topicId?: number) => {
        setSearchParams((prev) => {
            if (topicId !== undefined) {
                prev.set('topicId', String(topicId))
            } else {
                prev.delete('topicId')
            }
            return prev
        })
    }

    return (
        <div className='flex flex-col h-screen overflow-hidden '>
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

            <Main fixed className='flex-1 overflow-hidden pt-4 pb-0 px-0 sm:px-4 bg-[#f0f2f5] dark:bg-[#18191a]'>
                <div className='mx-auto w-full h-full flex flex-col lg:flex-row gap-3 overflow-hidden'>
                    {/* Left Column - Main Feed */}
                    <div className='flex-1 h-full flex flex-col overflow-hidden'>
                        {/* Posts List */}
                        <div className='overflow-y-auto flex-1 pb-4 pr-1 scrollbar-hide'>
                            {/* Create Post Box */}
                            <CreatePostBox />

                            {isLoading ? (
                                <PostSkeletonList count={3} />
                            ) : posts && posts.length > 0 ? (
                                <div className='flex flex-col gap-3'>
                                    {posts.map((post) => (
                                        <PostItem key={post.id} post={post} />
                                    ))}
                                </div>
                            ) : (
                                <div className='bg-white dark:bg-gray-800 rounded p-8 text-center border border-gray-100 dark:border-gray-700'>
                                    <div className='text-gray-500 dark:text-gray-400'>
                                        <img src={empty} alt='No data' className='w-[200px] object-cover mx-auto' />
                                        <p className='text-gray-400 dark:text-gray-400 mt-2 text-sm'>Chưa có bài viết nào</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column - Sidebar Widgets */}
                    <div className='w-full lg:w-[380px] shrink-0 h-full overflow-hidden hidden lg:block'>
                        <div className='overflow-y-auto h-full pb-4 scrollbar-hide'>
                            <SidebarWidget
                                keyword={keyword}
                                onKeywordChange={setKeyword}
                                selectedTopicId={topicIdParam}
                                onTopicClick={handleTopicClick}
                            />
                        </div>
                    </div>
                </div>
            </Main>
        </div>
    )
}
