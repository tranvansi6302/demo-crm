import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, Search as SearchIcon, X, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomPagination } from '~/components/customs/cus-pagination'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '~/shadcn/dropdown-menu'
import { Input } from '~/shadcn/input'
import { useSidebar } from '~/components/customs/cus-sidebar'
import { columns } from './columns'
import { postApi } from '../co-post.api'
import { toastSuccess, toastError } from '~/libs/toast.lib'
import {
    CustomAlertDialog,
    CustomAlertDialogAction,
    CustomAlertDialogCancel,
    CustomAlertDialogContent,
    CustomAlertDialogDescription,
    CustomAlertDialogFooter,
    CustomAlertDialogHeader,
    CustomAlertDialogTitle
} from '~/components/customs/cus-dialog-alert'
import { topicApi } from '../../co-defines/co-define-topics/co-define-topic.api'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import { SendEmailSelectPopup } from '../send-email-select-popup'

const STATUS_OPTIONS = [
    { value: 0, label: 'Bản nháp' },
    { value: 1, label: 'Đã xuất bản' },
    { value: 2, label: 'Đã xóa' }
]

export function PostList() {
    type PostActionType = 'delete' | 'publish' | 'draft' | 'republish'

    const t = useTrans()
    const { canAdd } = usePermission()
    const queryClient = useQueryClient()
    const [searchParams, setSearchParams] = useSearchParams()
    const navigate = useNavigate()

    const page = Number(searchParams.get('page')) || 1
    const pageSize = Number(searchParams.get('pageSize')) || 50
    const keywordParam = searchParams.get('postTitle') || ''
    const topicIdParam = searchParams.get('topicId') ? Number(searchParams.get('topicId')) : undefined
    const isActivedParam = searchParams.get('isActived') !== null ? Number(searchParams.get('isActived')) : undefined

    const [keyword, setKeyword] = useState(keywordParam)
    const [rowSelection, setRowSelection] = useState({})
    const [actionDialogOpen, setActionDialogOpen] = useState(false)
    const [actionType, setActionType] = useState<PostActionType | null>(null)
    const [selectedPost, setSelectedPost] = useState<{ id: number; title: string; content?: string } | null>(null)

    // Trạng thái cho popup gửi email
    const [emailPopupOpen, setEmailPopupOpen] = useState(false)

    const { state: sidebarState } = useSidebar()
    const sidebarOffset = sidebarState === 'expanded' ? 128 : 24

    // Fetch topics from API
    const { data: topics } = useQuery({
        queryKey: ['topics-active'],
        queryFn: () => topicApi.getAll(true) // Only get active topics
    })

    // Transform topics to dropdown options
    const topicOptions =
        topics?.map((topic) => ({
            value: topic.id,
            label: topic.tpName
        })) || []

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
                    prev.set('page', '1')
                    return prev
                })
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [keyword, keywordParam, setSearchParams])

    const { data: postList, isLoading } = useQuery({
        queryKey: ['post-list', page, pageSize, keywordParam, topicIdParam, isActivedParam],
        queryFn: () =>
            postApi.getFiltered({
                postTitle: keywordParam || undefined,
                topicId: topicIdParam,
                isActived: isActivedParam,
                pageNumber: page,
                pageSize: pageSize
            })
    })

    const updateStatusMutation = useMutation({
        mutationFn: ({ id, isActived }: { id: number; isActived: number }) => postApi.updateStatus(id, isActived),
        onSuccess: (_, variables) => {
            const messages: Record<Exclude<PostActionType, 'republish'>, string> = {
                delete: 'Chuyển vào thùng rác thành công',
                publish: 'Xuất bản bài viết thành công',
                draft: 'Chuyển thành bản nháp thành công'
            }
            if (actionType && actionType !== 'republish') {
                toastSuccess({ keyLang: messages[actionType] })
            }
            queryClient.invalidateQueries({ queryKey: ['post-list'] })
            setActionDialogOpen(false)

            if (variables.isActived === 1) {
                // If published, keep selectedPost and open email popup
                setEmailPopupOpen(true)
            } else {
                setSelectedPost(null)
                setActionType(null)
            }
        },
        onError: () => {
            toastError({ keyLang: 'Thao tác thất bại' })
        }
    })

    const handleAction = (id: number, title: string, type: PostActionType) => {
        const post = postList?.items.find((p) => p.id === id)
        setSelectedPost({ id, title, content: post?.postContent })
        setActionType(type)
        setActionDialogOpen(true)
    }

    const confirmAction = () => {
        if (selectedPost && actionType) {
            if (actionType === 'republish') {
                setActionDialogOpen(false)
                setEmailPopupOpen(true)
                return
            }
            const statusMap = {
                delete: 2,
                publish: 1,
                draft: 0
            }
            updateStatusMutation.mutate({
                id: selectedPost.id,
                isActived: statusMap[actionType]
            })
        }
    }

    const handlePageChange = (newPage: number) => {
        setSearchParams((prev) => {
            prev.set('page', String(newPage))
            return prev
        })
    }

    const handleFilterChange = (key: string, value?: number) => {
        setSearchParams((prev) => {
            if (value !== undefined) {
                prev.set(key, String(value))
            } else {
                prev.delete(key)
            }
            prev.set('page', '1')
            return prev
        })
    }

    const clearAllFilters = () => {
        setSearchParams((prev) => {
            prev.delete('postTitle')
            prev.delete('topicId')
            prev.delete('isActived')
            prev.set('page', '1')
            return prev
        })
        setKeyword('')
    }

    const hasActiveFilters = keywordParam || topicIdParam !== undefined || isActivedParam !== undefined

    return (
        <div className='flex flex-col h-screen'>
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
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1E1E1E]'>
                <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={['Truyền thông nội bộ', 'Quản lý bài viết']} />
                        {canAdd && <ButtonAddShortCut onShortcutTriggered={() => navigate('/communications-internal/create')} />}
                    </div>

                    <DataTable
                        columns={columns}
                        data={postList?.items || []}
                        isLoading={isLoading}
                        meta={{
                            onAction: handleAction
                        }}
                        rowSelection={rowSelection}
                        onRowSelectionChange={setRowSelection}
                    >
                        <div className='flex items-center justify-between gap-3 p-3'>
                            <div className='flex items-center gap-3 flex-1 flex-wrap'>
                                {/* Search Input */}
                                <div className='relative w-full max-w-xs'>
                                    <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                                    <Input
                                        placeholder='Tìm kiếm tiêu đề...'
                                        className='pl-9 bg-white h-8 rounded'
                                        value={keyword}
                                        onChange={(e) => setKeyword(e.target.value)}
                                    />
                                </div>

                                {/* Topic Filter */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className='flex items-center gap-2 px-3 h-8 bg-white dark:bg-[#1E1E1E] border border-input rounded text-sm hover:bg-accent hover:text-accent-foreground min-w-[140px]'>
                                            <svg
                                                className='h-4 w-4 text-muted-foreground'
                                                fill='none'
                                                stroke='currentColor'
                                                viewBox='0 0 24 24'
                                            >
                                                <path
                                                    strokeLinecap='round'
                                                    strokeLinejoin='round'
                                                    strokeWidth={2}
                                                    d='M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z'
                                                />
                                            </svg>
                                            <span className='flex-1 text-left truncate'>
                                                {topicIdParam
                                                    ? topicOptions.find((t) => t.value === topicIdParam)?.label || 'Chủ đề'
                                                    : 'Chủ đề'}
                                            </span>
                                            <ChevronDown className='h-4 w-4 opacity-50 shrink-0' />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align='start' className='w-48'>
                                        <DropdownMenuItem onClick={() => handleFilterChange('topicId')}>
                                            Tất cả chủ đề
                                            {topicIdParam === undefined && <Check className='ml-auto h-4 w-4' />}
                                        </DropdownMenuItem>
                                        {topicOptions.map((topic) => (
                                            <DropdownMenuItem
                                                key={topic.value}
                                                onClick={() => handleFilterChange('topicId', topic.value)}
                                            >
                                                {topic.label}
                                                {topicIdParam === topic.value && <Check className='ml-auto h-4 w-4' />}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {/* Status Filter */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className='flex items-center gap-2 px-3 h-8 bg-white dark:bg-[#1E1E1E] border border-input rounded text-sm hover:bg-accent hover:text-accent-foreground min-w-[140px]'>
                                            <svg
                                                className='h-4 w-4 text-muted-foreground'
                                                fill='none'
                                                stroke='currentColor'
                                                viewBox='0 0 24 24'
                                            >
                                                <path
                                                    strokeLinecap='round'
                                                    strokeLinejoin='round'
                                                    strokeWidth={2}
                                                    d='M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z'
                                                />
                                            </svg>
                                            <span className='flex-1 text-left truncate'>
                                                {isActivedParam !== undefined
                                                    ? STATUS_OPTIONS.find((s) => s.value === isActivedParam)?.label ||
                                                      'Trạng thái'
                                                    : 'Trạng thái'}
                                            </span>
                                            <ChevronDown className='h-4 w-4 opacity-50 shrink-0' />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align='start' className='w-48'>
                                        <DropdownMenuItem onClick={() => handleFilterChange('isActived')}>
                                            Tất cả trạng thái
                                            {isActivedParam === undefined && <Check className='ml-auto h-4 w-4' />}
                                        </DropdownMenuItem>
                                        {STATUS_OPTIONS.map((status) => (
                                            <DropdownMenuItem
                                                key={status.value}
                                                onClick={() => handleFilterChange('isActived', status.value)}
                                            >
                                                {status.label}
                                                {isActivedParam === status.value && <Check className='ml-auto h-4 w-4' />}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {/* Clear Filters Button */}
                                {hasActiveFilters && (
                                    <CustomButton mode='soft' size='sm' color='error' onClick={clearAllFilters} className='gap-2'>
                                        <svg className='h-4 w-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M6 18L18 6M6 6l12 12'
                                            />
                                        </svg>
                                        <LangText langKey='ERP_CR_COMMON_CLEAR_FILTER' />
                                    </CustomButton>
                                )}
                            </div>
                        </div>
                    </DataTable>

                    {/* Pagination */}
                    <div className='w-full mt-4 flex justify-end items-center gap-2 flex-nowrap'>
                        <div className='flex items-center gap-1.5 shrink-0'>
                            <span className='text-sm text-muted-foreground whitespace-nowrap'>
                                <LangText langKey='ERP_CR_COMMON_SHOW' />
                            </span>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className='flex items-center gap-1 px-2 py-1 bg-white dark:bg-[#1E1E1E] border border-input rounded-md text-sm hover:bg-accent hover:text-accent-foreground min-w-[60px] justify-between'>
                                        <span>{pageSize}</span>
                                        <ChevronDown className='h-3 w-3 opacity-50' />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align='end'>
                                    {[5, 10, 15, 20, 25, 30].map((size) => (
                                        <DropdownMenuItem
                                            key={size}
                                            onClick={() => {
                                                setSearchParams((prev) => {
                                                    prev.set('pageSize', String(size))
                                                    prev.set('page', '1')
                                                    return prev
                                                })
                                            }}
                                        >
                                            {size}
                                            {pageSize === size && <Check className='ml-auto h-4 w-4' />}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <span className='text-sm text-muted-foreground whitespace-nowrap'>
                                <LangText langKey='ERP_CR_COMMON_PAGE' />
                            </span>
                        </div>
                        <CustomPagination
                            page={page}
                            pageSize={pageSize}
                            totalItems={postList?.totalItems || 0}
                            onPageChange={handlePageChange}
                        />
                    </div>
                </div>
            </Main>

            {/* Floating Action Bar */}
            {Object.keys(rowSelection)?.length > 0 && (
                <div
                    className='fixed bottom-6 z-50 animate-in slide-in-from-bottom duration-300 -translate-x-1/2'
                    style={{
                        left: `calc(50% + ${sidebarOffset}px)`
                    }}
                >
                    <div className='bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl rounded-full px-4 py-2 flex items-center gap-3 whitespace-nowrap'>
                        <button
                            onClick={() => setRowSelection({})}
                            className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors'
                            title='Đóng'
                        >
                            <X className='size-4' />
                        </button>
                        <div className='flex items-center gap-2'>
                            <div className='bg-blue-600 text-white px-2.5 py-0.5 rounded-full text-sm font-medium'>
                                {Object.keys(rowSelection)?.length}
                            </div>
                            <span className='text-sm text-muted-foreground whitespace-nowrap'>đã chọn</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Action Confirmation Dialog */}
            <CustomAlertDialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
                <CustomAlertDialogContent>
                    <CustomAlertDialogHeader>
                        <CustomAlertDialogTitle>
                            {actionType === 'delete' && 'Xác nhận chuyển vào thùng rác'}
                            {actionType === 'publish' && 'Xác nhận xuất bản'}
                            {actionType === 'draft' && 'Xác nhận chuyển thành bản nháp'}
                            {actionType === 'republish' && 'Xác nhận tái xuất bản'}
                        </CustomAlertDialogTitle>
                        <CustomAlertDialogDescription>
                            Bạn có chắc chắn muốn {actionType === 'delete' && 'chuyển vào thùng rác'}
                            {actionType === 'publish' && 'xuất bản'}
                            {actionType === 'draft' && 'chuyển thành bản nháp'}
                            {actionType === 'republish' && 'tái xuất bản'} bài viết{' '}
                            <span className='font-semibold text-foreground'>{selectedPost?.title}</span>?
                        </CustomAlertDialogDescription>
                    </CustomAlertDialogHeader>
                    <CustomAlertDialogFooter className='mt-5'>
                        <CustomAlertDialogCancel>
                            <LangText langKey='ERP_DIA_CANCEL_BTN' />
                        </CustomAlertDialogCancel>
                        <CustomAlertDialogAction
                            onClick={confirmAction}
                            className={actionType === 'delete' ? 'bg-red-600 hover:bg-red-700 text-white' : ''}
                            disabled={updateStatusMutation.isPending}
                        >
                            {updateStatusMutation.isPending ? 'Đang xử lý...' : 'Xác nhận'}
                        </CustomAlertDialogAction>
                    </CustomAlertDialogFooter>
                </CustomAlertDialogContent>
            </CustomAlertDialog>

            {selectedPost && (
                <SendEmailSelectPopup
                    isOpen={emailPopupOpen}
                    onOpenChange={setEmailPopupOpen}
                    postId={selectedPost.id}
                    postTitle={selectedPost.title}
                    postContent={selectedPost.content || ''}
                    onSuccess={() => {
                        setSelectedPost(null)
                        setActionType(null)
                    }}
                />
            )}
        </div>
    )
}
