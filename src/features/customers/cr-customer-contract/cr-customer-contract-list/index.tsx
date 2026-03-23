import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'

import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { useAuthStore } from '~/stores/auth.store'

import { columns } from './columns'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import { customerContractApi } from '../cr-customer-contract.api'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useMemo, useState } from 'react'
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
import LangText from '~/components/lang-text'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import { filterOptions } from '~/features/category/cate-company/mocks/filter-options'
import { formatCurrency, mapIsActivedParamContract } from '~/utils/format'
import { ContractDashboard } from './cr-customer-contract-dashboard'
import { ContractNotificationSheet } from '~/components/contract-notification-sheet'
import { saveAs } from 'file-saver'
import ExcelJS from 'exceljs'

import type { CustomerContractResType } from '../cr-customer-contract.type'
import { columnsSubTable } from './sub-table/columns-sub-table'

function formatDate(timestamp?: number | null) {
    if (!timestamp) return ''

    const date = new Date(timestamp * 1000) // vì BE trả seconds
    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()

    return `${day}/${month}/${year}`
}

export async function exportCustomerContractExcel(data: CustomerContractResType[]) {
    if (!data?.length) return

    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('THEO DÕI THANH TOÁN')

    // 1. Columns
    worksheet.columns = [
        { header: 'STT', key: 'stt', width: 8 },
        { header: 'Hàng hóa', key: 'hangHoa', width: 15 },
        { header: 'Số hợp đồng', key: 'soHD', width: 25 },
        { header: 'Ngày ký', key: 'ngayKy', width: 15 },
        { header: 'Người Phụ Trách', key: 'phuTrach', width: 20 },
        { header: 'NCC', key: 'ncc', width: 35 },
        { header: 'MST', key: 'mst', width: 15 },
        { header: 'Địa Chỉ', key: 'diaChi', width: 40 },
        { header: 'SĐT', key: 'sdt', width: 15 },
        { header: 'Người Đại Diện', key: 'daiDien', width: 25 },
        { header: 'STK', key: 'stk', width: 20 },
        { header: 'Ngân Hàng', key: 'nganHang', width: 25 },
        { header: 'TT', key: 'tt', width: 10 },
        { header: 'Thanh Toán Đợt', key: 'dotTT', width: 18 },
        { header: 'Số Tiền Thanh Toán', key: 'tienTT', width: 20 },
        { header: 'Hạn Thanh Toán', key: 'hanTT', width: 18 },
        { header: 'Ngày Thanh Toán Thực Tế', key: 'ngayTTThuc', width: 25 },
        { header: 'Số Hóa Đơn', key: 'soHD_VAT', width: 20 },
        { header: 'Ngày Hóa Đơn', key: 'ngayHD', width: 18 },
        { header: 'Ghi Chú', key: 'note', width: 30 }
    ]

    // 2. Data
    data.forEach((item, index) => {
        worksheet.addRow({
            stt: index + 1,
            hangHoa: '',
            soHD: item.contractNumber,
            ngayKy: item.startDate ? formatDate(item.startDate) : '',
            phuTrach: [item?.employee?.empFirstName, item?.employee?.empLastName].filter(Boolean).join(' '),
            ncc: item.supplierCatalog?.name || '',
            mst: '',
            diaChi: '',
            sdt: item?.employee?.empTel || '',
            daiDien: '',
            stk: '',
            nganHang: '',
            tt: '',
            dotTT: item.ctPaymentPhase ?? '',
            tienTT: item.ctPaymentAmount ? formatCurrency(item.ctPaymentAmount) : '',
            hanTT: item.endDate ? formatDate(item.endDate) : '',
            ngayTTThuc: item.ctActualPaymentDate ? formatDate(item.ctActualPaymentDate) : '',
            soHD_VAT: item.ctInvoiceNumber ?? '',
            ngayHD: item.ctInvoiceDate ? formatDate(item.ctInvoiceDate) : '',
            note: item.notes ?? ''
        })
    })

    // 3. Header style
    const headerRow = worksheet.getRow(1)
    headerRow.height = 40

    headerRow.eachCell((cell) => {
        cell.style = {
            font: { bold: true, size: 11, color: { argb: 'FF000000' }, name: 'Times New Roman' },
            alignment: {
                vertical: 'middle',
                horizontal: 'center',
                wrapText: true
            },
            border: {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            }
        }
    })

    // 4. Body style
    worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) {
            row.eachCell((cell) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                }
                cell.alignment = { vertical: 'middle', horizontal: 'left' }
                cell.font = {
                    name: 'Times New Roman'
                }
            })
        }
    })

    // 5. Tô đỏ 3 cột
    const redColumns = ['stk', 'nganHang', 'ngayTTThuc']

    redColumns.forEach((key) => {
        const colIndex = worksheet.columns.findIndex((col) => col.key === key) + 1
        const column = worksheet.getColumn(colIndex)

        column.eachCell((cell) => {
            cell.font = {
                ...cell.font,
                color: { argb: 'FFFF0000' } // đỏ
            }
        })
    })

    // 6. Export
    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })

    saveAs(blob, `hop_dong_${new Date().getTime()}.xlsx`)
}

export interface CustomerContractGroupType extends CustomerContractResType {
    children?: CustomerContractResType[]
}

function groupByContractNumber(data: CustomerContractResType[]): CustomerContractGroupType[] {
    const map = new Map<string, CustomerContractResType[]>()

    // gom group trước
    data.forEach((item) => {
        const key = item.contractNumber

        if (!map.has(key)) {
            map.set(key, [])
        }

        map.get(key)!.push(item)
    })

    // build lại data
    return Array.from(map.entries()).map(([_, items]) => {
        const first = items[0]

        return {
            ...first,
            ...(items.length > 1 ? { children: items } : {})
        }
    })
}

export default function CustomerContract() {
    const t = useTrans()
    const { info } = useAuthStore()
    const navigate = useNavigate()

    const [searchParams, setSearchParams] = useSearchParams()
    const isActivedParam = searchParams.get('isActived')

    const filterActive = isActivedParam ?? 'true'
    const setFilterActive = (value: string) => {
        searchParams.set('isActived', value)
        setSearchParams(searchParams)
    }

    const { data: customerCatalog, isLoading } = useQuery({
        queryKey: ['customer-catalog', filterActive],
        queryFn: () =>
            customerContractApi.getAll({
                isActived: mapIsActivedParamContract(filterActive)
            }),
        enabled: !!info?.companyId
    })

    const groupedData = useMemo(() => {
        return groupByContractNumber(customerCatalog || [])
    }, [customerCatalog])

    console.log('groupedData', groupedData)

    const [rowSelection, setRowSelection] = useState({})

    const queryClient = useQueryClient()
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [selectedEmployee, setSelectedEmployee] = useState<{ id: number; name: string; isActived: 1 | 2 } | null>(null)

    const toggleActivationMutation = useMutation({
        mutationFn: ({ id, isActived }: { id: number; isActived: 1 | 2 }) => customerContractApi.toggleStatus(id, { isActived }),
        onSuccess: () => {
            const wasActive = selectedEmployee?.isActived === 1
            toastSuccess({
                keyLang: wasActive ? 'Vô hiệu hóa hợp đồng thành công' : 'Kích hoạt lại hợp đồng thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['customer-catalog'] })
            queryClient.invalidateQueries({ queryKey: ['customer-catalog-statistical'] })
            setDeleteDialogOpen(false)
            setSelectedEmployee(null)
        },
        onError: () => {
            const wasActive = selectedEmployee?.isActived === 1
            toastError({
                keyLang: wasActive ? 'Vô hiệu hóa hợp đồng thất bại' : 'Kích hoạt lại hợp đồng thất bại'
            })
        }
    })

    const handleDelete = (id: number, name: string, isActived: 1 | 2) => {
        setSelectedEmployee({ id, name, isActived })
        setDeleteDialogOpen(true)
    }

    const confirmDelete = () => {
        if (selectedEmployee) {
            // Toggle status: 1 -> 2 (deactivate), 2 -> 1 (activate)
            const newStatus: 1 | 2 = selectedEmployee.isActived === 1 ? 2 : 1
            toggleActivationMutation.mutate({
                id: selectedEmployee.id,
                isActived: newStatus
            })
        }
    }

    console.log('customerCatalog', customerCatalog)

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
                <div className='space-y-2'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), 'Hợp đồng khách hàng']} />

                        <div className='flex items-center gap-2'>
                            <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                            <ButtonAddShortCut
                                onExportExcel={() => exportCustomerContractExcel(customerCatalog || [])}
                                onShortcutTriggered={() => navigate('/crm/contract/add')}
                            />
                        </div>
                    </div>

                    <ContractDashboard />

                    <DataTable
                        meta={{
                            onDelete: handleDelete
                        }}
                        rowSelection={rowSelection}
                        onRowSelectionChange={setRowSelection}
                        isLoading={isLoading}
                        columns={columns}
                        data={groupedData || []}
                        renderSubComponent={({ row }) => {
                            if (!row.original.children?.length) return <></>
                            return (
                                <div className='p-3 bg-gray-100 rounded'>
                                    <p className='uppercase font-bold mb-1'>Các hợp đồng</p>
                                    <DataTable
                                        meta={{
                                            onDelete: handleDelete
                                        }}
                                        rowSelection={rowSelection}
                                        onRowSelectionChange={setRowSelection}
                                        isLoading={isLoading}
                                        columns={columnsSubTable}
                                        data={row?.original?.children || []}
                                    />
                                </div>
                            )
                        }}
                        getRowCanExpand={(row) => !!row.original.children?.length}
                    ></DataTable>
                </div>
            </Main>

            <CustomAlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <CustomAlertDialogContent>
                    <CustomAlertDialogHeader>
                        <CustomAlertDialogTitle>
                            {selectedEmployee?.isActived === 2
                                ? t('Xác nhận kích hoạt lại hợp đồng')
                                : t('Xác nhận vô hiệu hóa hợp đồng')}
                        </CustomAlertDialogTitle>
                        <CustomAlertDialogDescription>
                            {selectedEmployee?.isActived === 2 ? (
                                <>
                                    <LangText langKey='Bạn có chắc chắn muốn kích hoạt lại hợp đồng' />{' '}
                                    <span className='font-semibold text-foreground'>{selectedEmployee?.name}</span>?{' '}
                                    <LangText langKey='hợp đồng sẽ có thể hoạt động trở lại trong hệ thống.' />
                                </>
                            ) : (
                                <>
                                    <LangText langKey='Bạn có chắc chắn muốn vô hiệu hóa' />{' '}
                                    <span className='font-semibold text-foreground'>{selectedEmployee?.name}</span>?
                                </>
                            )}
                        </CustomAlertDialogDescription>
                    </CustomAlertDialogHeader>
                    <CustomAlertDialogFooter className='mt-5'>
                        <CustomAlertDialogCancel>
                            <LangText langKey='ERP_COMMON_CANCEL' />
                        </CustomAlertDialogCancel>
                        <CustomAlertDialogAction
                            onClick={confirmDelete}
                            className={
                                selectedEmployee?.isActived === 2
                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                    : 'bg-red-600 hover:bg-red-700 text-white'
                            }
                            disabled={toggleActivationMutation.isPending}
                        >
                            {toggleActivationMutation.isPending
                                ? selectedEmployee?.isActived === 2
                                    ? t('ERP_DIA_ACTIVATING_LOADING')
                                    : t('ERP_DIA_DEACTIVATING_LOADING')
                                : selectedEmployee?.isActived === 2
                                  ? t('ERP_CR_ACTION_ACTIVE_AGAIN')
                                  : t('ERP_DIA_DEACTIVATE_BTN')}
                        </CustomAlertDialogAction>
                    </CustomAlertDialogFooter>
                </CustomAlertDialogContent>
            </CustomAlertDialog>

            <ContractNotificationSheet />
        </div>
    )
}
