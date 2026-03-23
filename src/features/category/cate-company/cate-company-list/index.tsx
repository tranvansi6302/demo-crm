import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowDownAZ, ArrowUpAZ, Check, ChevronDown, Search as SearchIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import { CustomPagination } from '~/components/customs/cus-pagination'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { queryClient } from '~/config/query-client.config'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { Input } from '~/shadcn/input'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { cn } from '~/utils/cns'
import { companyApi } from '../company.api'
import { columns } from './columns'
import LangText from '~/components/lang-text'
import { useAuthStore } from '~/stores/auth.store'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'

export default function CateCompanyList() {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const { info } = useAuthStore()
    const page = Number(searchParams.get('page')) || 1
    const pageSize = Number(searchParams.get('pageSize')) || 50
    const keywordParam = searchParams.get('keyword') || ''
    const isDescendingParam = searchParams.get('isDescending') === 'true'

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
                        prev.set('keyword', keyword)
                    } else {
                        prev.delete('keyword')
                    }
                    prev.set('page', '1') // Reset to page 1 on search
                    return prev
                })
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [keyword, keywordParam, setSearchParams])

    // Footer visibility state
    const [showFooter, setShowFooter] = useState(false)
    const lastScrollY = useRef(0)

    const { data: companies, isLoading } = useQuery({
        queryKey: ['companies', page, pageSize, keywordParam, isDescendingParam],
        queryFn: () =>
            companyApi.getAll({
                pageNumber: page,
                pageSize: pageSize,
                companyName: keywordParam.trim(),
                isActived: true,
                isDescending: isDescendingParam
            })
    })

    const deleteCompanyMutation = useMutation({
        mutationFn: (id: number) => companyApi.delete(id),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Xóa doanh nghiệp thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['companies'] })
        },
        onError: () => {
            toastError({
                keyLang: 'Xóa doanh nghiệp thất bại'
            })
        }
    })

    const handleDelete = (id: number) => {
        const company = companies?.items?.find((c) => c.id === id)
        const companyName = company?.name || ''

        openConfirm({
            mode: 'DELETE',
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <span>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' />{' '}
                    <strong className='font-bold text-red-600'>{companyName}</strong> ? <LangText langKey='ERP_DIA_CANNOT_UNDO' />
                </span>
            ),
            actionText: t('ERP_COMMON_DELETE'),
            cancelText: t('ERP_DIA_CANCEL_BTN'),
            onConfirm: () => {
                deleteCompanyMutation.mutate(id)
            }
        })
    }

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY
            const hasPagination = (companies?.totalItems || 0) > pageSize

            // Only show footer if there is pagination and scrolling down
            if (hasPagination) {
                if (currentScrollY > lastScrollY.current) {
                    setShowFooter(true)
                } else if (currentScrollY < lastScrollY.current) {
                    setShowFooter(false)
                }
            } else {
                setShowFooter(false)
            }

            lastScrollY.current = currentScrollY
        }

        window.addEventListener('scroll', handleScroll, { passive: true })
        return () => window.removeEventListener('scroll', handleScroll)
    }, [companies?.totalItems, pageSize])

    const handlePageChange = (newPage: number) => {
        setSearchParams((prev) => {
            prev.set('page', String(newPage))
            return prev
        })
    }

    const toggleSort = () => {
        setSearchParams((prev) => {
            prev.set('isDescending', String(!isDescendingParam))
            return prev
        })
    }
    console.log('info', info)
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
            <Main className='flex-1 pb-14 bg-[#f9f9f9]'>
                <div className='space-y-2'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={[t('Thiết lập'), t('ERP_CPN_LIST')]} />
                        {info?.empCode == 'erp.nimda' && (
                            <ButtonAddShortCut onShortcutTriggered={() => navigate('/defines/company-add')} />
                        )}
                    </div>

                    {/* Content */}

                    <DataTable
                        columns={columns}
                        data={companies?.items || []}
                        isLoading={isLoading}
                        meta={{
                            onDelete: handleDelete
                        }}
                    >
                        {/* Filters and Search Row */}
                        <div className='flex items-center justify-between gap-3 p-3'>
                            <div className='flex items-center gap-3 flex-1 flex-wrap'>
                                {/* Search Input */}
                                <div className='relative w-full max-w-xs'>
                                    <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                                    <Input
                                        placeholder={t('ERP_CPN_TB_SEARCH_PLACEHOLDER')}
                                        className='pl-9 bg-white'
                                        value={keyword.trim()}
                                        onChange={(e) => setKeyword(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className='flex items-center gap-2'>
                                {/* Sort Button */}
                                <CustomButton
                                    mode='soft'
                                    size='sm'
                                    onClick={toggleSort}
                                    className='gap-2 bg-white border border-input hover:bg-accent text-foreground'
                                    title={isDescendingParam ? 'Sắp xếp cũ nhất' : 'Sắp xếp mới nhất'}
                                >
                                    {isDescendingParam ? (
                                        <>
                                            <ArrowDownAZ className='h-4 w-4' />
                                            <span className='hidden sm:inline'>
                                                <LangText langKey='ERP_CR_COMMON_SHOW_NEWEST' />
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <ArrowUpAZ className='h-4 w-4' />
                                            <span className='hidden sm:inline'>
                                                <LangText langKey='ERP_CR_COMMON_SHOW_OLDEST' />
                                            </span>
                                        </>
                                    )}
                                </CustomButton>
                            </div>
                        </div>
                    </DataTable>

                    {/* Pagination - Moved to footer */}
                </div>
                <footer
                    className={cn(
                        'z-50 h-12 fixed bottom-0 w-full shadow border-t border-gray-200 bg-background transition-transform duration-300',
                        showFooter ? 'translate-y-0' : 'translate-y-full'
                    )}
                >
                    <div
                        className={cn(
                            'relative flex h-full items-center gap-3 px-4 sm:gap-4 after:bg-background/95 after:absolute after:inset-0 after:-z-10 after:backdrop-blur-sm'
                        )}
                    >
                        <div className='w-full flex justify-end items-center gap-2 flex-nowrap'>
                            <div className='flex items-center gap-1.5 shrink-0'>
                                <span className='text-sm text-muted-foreground whitespace-nowrap'>
                                    <LangText langKey='ERP_CR_COMMON_SHOW' />
                                </span>
                                <CustomDropdownMenu>
                                    <CustomDropdownMenuTrigger asChild>
                                        <button className='flex items-center gap-1 px-2 py-1 bg-white border border-input rounded-md text-sm hover:bg-accent hover:text-accent-foreground min-w-[60px] justify-between'>
                                            <span>{pageSize}</span>
                                            <ChevronDown className='h-3 w-3 opacity-50' />
                                        </button>
                                    </CustomDropdownMenuTrigger>
                                    <CustomDropdownMenuContent>
                                        {[5, 10, 15, 20, 25, 30].map((size) => (
                                            <CustomDropdownMenuItem
                                                key={size}
                                                onClick={() => {
                                                    setSearchParams((prev) => {
                                                        prev.set('pageSize', String(size))
                                                        prev.set('page', '1') // Reset to page 1 when changing page size
                                                        return prev
                                                    })
                                                }}
                                            >
                                                {size}
                                                {pageSize === size && <Check className='ml-auto h-4 w-4' />}
                                            </CustomDropdownMenuItem>
                                        ))}
                                    </CustomDropdownMenuContent>
                                </CustomDropdownMenu>
                                <span className='text-sm text-muted-foreground whitespace-nowrap'>
                                    / <LangText langKey='ERP_CR_COMMON_PAGE' />
                                </span>
                            </div>
                            <CustomPagination
                                page={page}
                                pageSize={pageSize}
                                totalItems={companies?.totalItems || 0}
                                onPageChange={handlePageChange}
                            />
                        </div>
                    </div>
                </footer>
            </Main>
        </div>
    )
}
