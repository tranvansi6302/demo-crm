import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Breadcrumb } from '~/components/bread-crumb'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'

import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'

import { ArrowDownAZ, ArrowUpAZ, Calendar } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import { CustomButton } from '~/components/customs/cus-button'
import { CusSelectDropdown } from '~/components/customs/cus-select/cus-select'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import { Input } from '~/shadcn/input'
import { Popover, PopoverContent, PopoverTrigger } from '~/shadcn/popover'
import { Calendar as CalendarComponent } from '~/shadcn/calendar'
import { format, parse, isValid, endOfDay, startOfDay } from 'date-fns'
import { materialApi } from '../material-catalog.api'
import type { PurchaseOrderResType } from '../material-catalog.type'
import { createPurchaseOrderColumns } from './purchase-order-columns'
import { supplierApi } from '~/features/supplier/supplier.api'

export function MaterialList() {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const navigate = useNavigate()
    const { canAdd } = usePermission()

    const [searchParams, setSearchParams] = useSearchParams()

    const keywordParam = searchParams.get('keyword') || ''
    const startDateParam = searchParams.get('startDate') ? Number(searchParams.get('startDate')) : undefined
    const endDateParam = searchParams.get('endDate') ? Number(searchParams.get('endDate')) : undefined
    const supplierIdParam = searchParams.get('supplierId') ? Number(searchParams.get('supplierId')) : undefined

    // Mặc định là true (mới nhất lên trước) nếu không có param
    const isDescendingParam = searchParams.get('isDescending') === null ? true : searchParams.get('isDescending') === 'true'

    const isActivedParam = searchParams.get('isActived')
    // Mặc định là 1 (Hoạt động) nếu không có param, nếu là 'all' thì undefined
    const defaultIsActived = isActivedParam === 'all' ? undefined : isActivedParam ? Number(isActivedParam) : 1

    const [keyword, setKeyword] = useState(keywordParam)
    const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
        from: startDateParam ? new Date(startDateParam) : undefined,
        to: endDateParam ? new Date(endDateParam) : undefined
    })

    // Fetch suppliers
    const { data: suppliers = [] } = useQuery({
        queryKey: ['suppliers-active'],
        queryFn: () => supplierApi.getAll({ isActived: 1 })
    })

    // Fetch purchase orders from API
    const { data: items } = useQuery({
        queryKey: [
            'purchase-orders-list',
            keywordParam,
            isDescendingParam,
            defaultIsActived,
            startDateParam,
            endDateParam,
            supplierIdParam
        ],
        queryFn: () =>
            materialApi.getAllPurchaseOrders({
                orderCode: keywordParam || undefined,
                isDescending: isDescendingParam,
                isActived: defaultIsActived,
                // Convert milliseconds to seconds (Unix timestamp)
                startDate: startDateParam
                    ? Math.floor(
                          (startOfDay(startDateParam).getTime() - startOfDay(startDateParam).getTimezoneOffset() * 60000) / 1000
                      )
                    : undefined,
                endDate: endDateParam
                    ? Math.floor((endOfDay(endDateParam).getTime() - endOfDay(endDateParam).getTimezoneOffset() * 60000) / 1000)
                    : undefined,
                supplierId: supplierIdParam
            })
    })

    const deleteMutation = useMutation({
        mutationFn: (item: PurchaseOrderResType) => {
            // Chuyển đổi purchaseDetails thành insertPurchaseDetails format
            const insertPurchaseDetails = (item.purchaseDetails || []).map((detail) => ({
                detailId: detail.id,
                orderId: detail.orderId,
                productId: detail.productId,
                odQuantity: detail.odQuantity,
                odImportPrice: detail.odImportPrice,
                odDiscountPrice: detail.odDiscountPrice,
                proCode: detail.proCode || '',
                proName: detail.proName || '',
                typName: detail.typName || '',
                untName: detail.untName || '',
                odTotal: detail.odTotal || 0,
                taxValues: detail.taxValues || 0,
                taxAmount: detail.taxAmount || 0,
                odTotalAmount: detail.odTotalAmount || 0,
                isActived: 2 // Đánh dấu tất cả sản phẩm là đã xóa
            }))

            return materialApi.updatePurchaseOrder(item.id, {
                supplierId: item.supplierId,
                orderDate: item.orderDate,
                payMedId: item.payMedId || 1,
                ordShippingCost: item.ordShippingCost,
                ordDiscountPayment: item.ordDiscountPayment,
                taxId: item.taxId,
                ordTotalPayment: item.ordTotalPayment,
                ordPaySupplier: item.ordPaySupplier,
                ordInvoice: item.ordInvoice,
                ordContract: item.ordContract,
                employeeId: item.employeeId,
                ordNote: item.ordNote,
                isActived: 2, // Đánh dấu đơn hàng là đã xóa
                orderCode: item.orderCode,
                insertPurchaseDetails: insertPurchaseDetails
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['purchase-orders-list'] })
            toastSuccess({ keyLang: 'Xóa đơn nhập hàng thành công' })
        },
        onError: () => toastError({ keyLang: 'Xóa đơn nhập hàng thất bại' })
    })

    const handleDelete = (item: PurchaseOrderResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.orderCode}</strong>
                    ? <LangText langKey='ERP_DIA_CANNOT_UNDO' />
                </div>
            ),
            actionText: t('ERP_COMMON_DELETE'),
            cancelText: t('ERP_DIA_CANCEL_BTN'),
            onConfirm: () => deleteMutation.mutate(item)
        })
    }

    const handleEdit = (item: PurchaseOrderResType) => {
        // Sử dụng id thực từ purchase order
        navigate(`/crm/materials/edit/${item.id}`)
    }

    const columns = createPurchaseOrderColumns(handleDelete, handleEdit)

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

    const queryClient = useQueryClient()

    const handleFilterChange = (key: string, value?: string) => {
        setSearchParams((prev) => {
            if (value) {
                prev.set(key, value)
            } else {
                prev.delete(key)
            }
            prev.set('page', '1')
            return prev
        })
    }

    const toggleSort = () => {
        setSearchParams((prev) => {
            prev.set('isDescending', String(!isDescendingParam))
            return prev
        })
    }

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

            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={[t('Quản lý vật liệu'), t('Danh sách đơn nhập hàng')]} />
                        {canAdd && <ButtonAddShortCut onShortcutTriggered={() => navigate('/crm/materials/add')} />}
                    </div>

                    {/* <MaterialSummaryRow /> */}

                    <DataTable columns={columns} data={items || []}>
                        <div className='flex items-center justify-between gap-3 p-3'>
                            <div className='flex items-center gap-3 flex-1 flex-wrap'>
                                {/* Search Input */}
                                {/* <div className='relative w-full max-w-xs'>
                                    <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                                    <Input
                                        placeholder={t('Tìm kiếm mã đơn nhập hàng')}
                                        className='pl-9 bg-white h-8 rounded'
                                        value={keyword}
                                        onChange={(e) => setKeyword(e.target.value)}
                                    />
                                </div> */}

                                {/* Supplier Filter */}
                                <CusSelectDropdown
                                    keyAll={true}
                                    allLabel='Tất cả nhà cung cấp'
                                    defaultLabel='Nhà cung cấp'
                                    options={suppliers.map((s) => ({ id: s.id, name: s.name }))}
                                    paramKey='supplierId'
                                    selectedValue={supplierIdParam}
                                    onChange={handleFilterChange}
                                />

                                {/* Date Range Picker */}
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <CustomButton
                                            mode='soft'
                                            size='sm'
                                            className='gap-2 bg-white dark:bg-[#1E1E1E] border border-input'
                                        >
                                            <Calendar className='h-4 w-4' />
                                            {dateRange.from ? (
                                                dateRange.to ? (
                                                    <>
                                                        {format(dateRange.from, 'dd/MM/yyyy')} -{' '}
                                                        {format(dateRange.to, 'dd/MM/yyyy')}
                                                    </>
                                                ) : (
                                                    format(dateRange.from, 'dd/MM/yyyy')
                                                )
                                            ) : (
                                                <span>Chọn ngày</span>
                                            )}
                                        </CustomButton>
                                    </PopoverTrigger>
                                    <PopoverContent className='w-auto p-0' align='end'>
                                        <div className='flex items-center gap-2 p-3 border-b'>
                                            <div className='grid gap-1'>
                                                <span className='text-[10px] uppercase font-bold text-gray-500'>Từ ngày</span>
                                                <Input
                                                    className='h-8 w-[120px] text-xs'
                                                    placeholder='dd/MM/yyyy'
                                                    key={`from-${dateRange.from ? dateRange.from.getTime() : 'empty'}`}
                                                    defaultValue={dateRange.from ? format(dateRange.from, 'dd/MM/yyyy') : ''}
                                                    maxLength={10}
                                                    onChange={(e) => {
                                                        let val = e.target.value.replace(/\D/g, '')
                                                        if (val.length > 8) val = val.slice(0, 8)
                                                        if (val.length >= 5) {
                                                            val = `${val.slice(0, 2)}/${val.slice(2, 4)}/${val.slice(4)}`
                                                        } else if (val.length >= 3) {
                                                            val = `${val.slice(0, 2)}/${val.slice(2)}`
                                                        }
                                                        e.target.value = val

                                                        if (val.length === 10) {
                                                            const date = parse(val, 'dd/MM/yyyy', new Date())
                                                            if (isValid(date)) {
                                                                const newRange = { ...dateRange, from: date }
                                                                setDateRange(newRange)
                                                                if (newRange.from && newRange.to) {
                                                                    setSearchParams((prev) => {
                                                                        prev.set('startDate', String(newRange.from!.getTime()))
                                                                        prev.set('endDate', String(newRange.to!.getTime()))
                                                                        prev.set('page', '1')
                                                                        return prev
                                                                    })
                                                                }
                                                            }
                                                        }
                                                    }}
                                                />
                                            </div>
                                            <div className='grid gap-1'>
                                                <span className='text-[10px] uppercase font-bold text-gray-500'>Đến ngày</span>
                                                <Input
                                                    className='h-8 w-[120px] text-xs'
                                                    placeholder='dd/MM/yyyy'
                                                    key={`to-${dateRange.to ? dateRange.to.getTime() : 'empty'}`}
                                                    defaultValue={dateRange.to ? format(dateRange.to, 'dd/MM/yyyy') : ''}
                                                    maxLength={10}
                                                    onChange={(e) => {
                                                        let val = e.target.value.replace(/\D/g, '')
                                                        if (val.length > 8) val = val.slice(0, 8)
                                                        if (val.length >= 5) {
                                                            val = `${val.slice(0, 2)}/${val.slice(2, 4)}/${val.slice(4)}`
                                                        } else if (val.length >= 3) {
                                                            val = `${val.slice(0, 2)}/${val.slice(2)}`
                                                        }
                                                        e.target.value = val

                                                        if (val.length === 10) {
                                                            const date = parse(val, 'dd/MM/yyyy', new Date())
                                                            if (isValid(date)) {
                                                                const newRange = { ...dateRange, to: date }
                                                                setDateRange(newRange)
                                                                if (newRange.from && newRange.to) {
                                                                    setSearchParams((prev) => {
                                                                        prev.set('startDate', String(newRange.from!.getTime()))
                                                                        prev.set('endDate', String(newRange.to!.getTime()))
                                                                        prev.set('page', '1')
                                                                        return prev
                                                                    })
                                                                }
                                                            }
                                                        }
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <CalendarComponent
                                            mode='range'
                                            selected={dateRange}
                                            onSelect={(range) => {
                                                setDateRange(range || {})
                                                if (range?.from && range?.to) {
                                                    setSearchParams((prev) => {
                                                        prev.set('startDate', String(range.from!.getTime()))
                                                        prev.set('endDate', String(range.to!.getTime()))
                                                        prev.set('page', '1')
                                                        return prev
                                                    })
                                                } else if (!range?.from && !range?.to) {
                                                    setSearchParams((prev) => {
                                                        prev.delete('startDate')
                                                        prev.delete('endDate')
                                                        prev.set('page', '1')
                                                        return prev
                                                    })
                                                }
                                            }}
                                            numberOfMonths={2}
                                        />
                                    </PopoverContent>
                                </Popover>

                                {/* Status Filter - có Tất cả, Hoạt động (1) và Không hoạt động (2) */}
                                <CusSelectDropdown
                                    keyAll={true}
                                    allLabel='Tất cả'
                                    defaultLabel='Trạng thái'
                                    options={[
                                        { id: 1, name: 'Hoạt động' },
                                        { id: 2, name: 'Không hoạt động' }
                                    ]}
                                    paramKey='isActived'
                                    selectedValue={
                                        isActivedParam === 'all' ? undefined : isActivedParam ? Number(isActivedParam) : 1
                                    } // Mặc định là 1 (Hoạt động)
                                    onChange={handleFilterChange}
                                />

                                {/* Clear All Filters Button - Show when any filter is active */}
                                {(isActivedParam !== '1' || keyword || supplierIdParam || startDateParam || endDateParam) && (
                                    <CustomButton
                                        mode='soft'
                                        size='sm'
                                        color='error'
                                        onClick={() => {
                                            setKeyword('')
                                            setDateRange({})
                                            setSearchParams({})
                                        }}
                                        className='gap-2'
                                    >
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
                                {/* Sort Button */}
                            </div>
                            <CustomButton
                                mode='soft'
                                size='sm'
                                onClick={toggleSort}
                                className='gap-2 bg-white dark:bg-[#1E1E1E] border border-input hover:bg-accent text-foreground'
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
                    </DataTable>
                </div>
            </Main>
        </div>
    )
}
