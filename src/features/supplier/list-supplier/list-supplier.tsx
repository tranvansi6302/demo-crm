import { useCallback, useState } from 'react'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { FileDown } from 'lucide-react'
import { Button } from '~/shadcn/button'
import { Header } from '~/layouts/header'
import { Search } from '~/layouts/search'
import { LangSwitch } from '~/components/lang-swich'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { Main } from '~/layouts/main'
import { Breadcrumb } from '~/components/bread-crumb'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import { DataTable } from '~/components/customs/data-table'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { supplierApi } from '../supplier.api'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTrans } from '~/hooks/use-trans'
import { createColumns } from './columns'
import { toastSuccess } from '~/libs/toast.lib'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import SupplierForm from '../add-supplier'
import SupplierEditForm from '../edit-supplier/edit-supllier'

export default function ListSupplier() {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const [openAdd, setOpenAdd] = useState(false)
    const [idEdit, setIdEdit] = useState<number | null>(null)

    const { data: items, refetch } = useQuery({
        queryKey: ['suplliers'],
        queryFn: () => supplierApi.getAll({})
    })

    const handleLinkEdit = useCallback((id: number) => {
        setIdEdit(id)
    }, [])

    const updateStatus = useMutation({
        mutationFn: (data: { id: number; data: any }) => supplierApi.update(String(data.id), data?.data),
        onSuccess: () => {
            // toastSuccess({ keyLang: config.success })
            // queryClient.invalidateQueries({ queryKey: ['customer-quotation-api'] })
            refetch()
            toastSuccess({
                keyLang: 'Cập nhật thành công'
            })
        },
        onError: () => {
            // toastError({ keyLang: config.fail })
        }
    })

    const handleUpdateStatus = (item: { isActived: boolean; id: number }) => {
        openConfirm({
            title: t('Xác nhận'),
            actionText: t('Xác nhận'),
            cancelText: t('Hủy'),
            description: (
                <div>
                    {item.isActived === true && (
                        <p>
                            Bạn có chắc chắn muốn <strong className='text-destructive'>Kích hoạt</strong> nhà cung cấp này?.
                        </p>
                    )}
                    {item.isActived === false && (
                        <p>
                            Bạn có chắc chắn muốn chuyển về<strong className='text-destructive'> Ngừng hoạt động</strong> nhà cung
                            cấp này?.
                        </p>
                    )}
                </div>
            ),

            onConfirm: () => {
                updateStatus.mutate({
                    data: {
                        isActived: item.isActived ? 1 : 0
                    },
                    id: item.id
                })
            }
        })
    }

    const handleExportExcel = async () => {
        if (!items || items.length === 0) {
            return
        }

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('DS NCC')

        // Định nghĩa cột
        worksheet.columns = [
            { header: 'STT', key: 'stt', width: 5 },
            { header: 'Mã NCC', key: 'code', width: 15 },
            { header: 'Viết tắt', key: 'shortName', width: 15 },
            { header: 'NCC', key: 'name', width: 30 },
            { header: 'ĐỊA CHỈ', key: 'address', width: 40 },
            { header: 'MST', key: 'tax', width: 15 },
            { header: 'STK', key: 'bankAccount', width: 20 },
            { header: 'SĐT', key: 'tel', width: 15 }
        ]

        // Thêm dữ liệu
        items.forEach((item, index) => {
            worksheet.addRow({
                stt: index + 1,
                code: item.supplierCode || '',
                shortName: item.supShortName || '',
                name: item.name || '',
                address: item.address || '',
                tax: item.tax || '',
                bankAccount: item.bankAccount || '',
                tel: item.tel || ''
            })
        })

        // Style header (Row 1)
        const headerRow = worksheet.getRow(1)
        headerRow.font = { bold: true }
        headerRow.eachCell((cell) => {
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            }
            cell.alignment = {
                vertical: 'middle',
                horizontal: 'center'
            }
        })

        // Style các ô dữ liệu
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber > 1) {
                row.eachCell((cell) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    }
                })
            }
        })

        // Xuất file
        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        saveAs(blob, `Danh_sach_nha_cung_cap_${new Date().toISOString().split('T')[0]}.xlsx`)
    }

    const columns = createColumns((val) => handleLinkEdit(val), handleUpdateStatus)

    return (
        <div className='flex flex-col min-h-screen'>
            <WrapDialogForm
                width='600px'
                open={openAdd}
                setOpen={setOpenAdd}
                titleKey={t('Thêm mới nhà cung cấp')}
                descriptionKey={t('Nhập thông tin nhà cung cấp')}
            >
                <SupplierForm onClose={() => setOpenAdd(false)} />
            </WrapDialogForm>

            {idEdit && (
                <WrapDialogForm
                    width='600px'
                    open={true}
                    setOpen={() => setIdEdit(null)}
                    titleKey={t('Thêm mới nhà cung cấp')}
                    descriptionKey={t('Nhập thông tin nhà cung cấp')}
                >
                    <SupplierEditForm id={idEdit} onClose={() => setIdEdit(null)} />
                </WrapDialogForm>
            )}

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
                        <Breadcrumb paths={[t('Thiết lập'), t('Nhà cung cấp')]} />
                        <div className='flex items-center gap-2'>
                            <Button onClick={handleExportExcel} className='gap-2 bg-green-600 text-white hover:bg-green-700'>
                                <FileDown size={16} />
                                {t('Xuất excel')}
                            </Button>
                            <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />
                        </div>
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
