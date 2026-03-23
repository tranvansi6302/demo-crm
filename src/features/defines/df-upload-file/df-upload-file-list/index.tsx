import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Breadcrumb } from '~/components/bread-crumb'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'

import { format } from 'date-fns'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import {
    Check,
    Copy,
    Download,
    Edit,
    File,
    FileSpreadsheet,
    FileText,
    Info,
    Plus,
    Search as SearchIcon,
    Trash2
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { CustomDialog, CustomDialogContent, CustomDialogDescription, CustomDialogTitle } from '~/components/customs/cus-dialog'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import LangText from '~/components/lang-text'
import { queryClient } from '~/config/query-client.config'
import { filterOptions } from '~/features/category/cate-company/mocks/filter-options'
import { usePermission } from '~/hooks/use-permissions'
import { Button } from '~/shadcn/button'
import { Input } from '~/shadcn/input'
import { useAuthStore } from '~/stores/auth.store'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { mapIsActivedParam } from '~/utils/format'
import DefineUploadFileForm from '../df-upload-file-form'
import { defineUploadFileApi } from '../df-upload-file.api'
import type { DefineUploadFileFormType, DefineUploadFileReqType, DefineUploadFileResType } from '../df-upload-file.type'

const placeholdersMap: Record<number, { key: string; desc: string }[]> = {
    2: [
        { key: '{SrCode}', desc: 'Mã số dịch vụ hoặc mã giao dịch của khách hàng.' },
        { key: '{CusFullName}', desc: 'Tên đầy đủ của khách hàng.' },
        { key: '{CusAddress}', desc: 'Địa chỉ của khách hàng.' },
        { key: '{CusTaxCode}', desc: 'Mã số thuế của khách hàng.' },
        { key: '{CusEmail}', desc: 'Địa chỉ email của khách hàng.' },
        { key: '{CusContactPerson}', desc: 'Người liên hệ tại tổ chức của khách hàng.' },
        { key: '{CusTelContact}', desc: 'Số điện thoại liên hệ của khách hàng.' },
        { key: '{CusCompanyName}', desc: 'Tên công ty của khách hàng.' },
        { key: '{CusCompanyAddress}', desc: 'Địa chỉ công ty của khách hàng.' },
        { key: '{CusCompanyTaxCode}', desc: 'Mã số thuế của công ty khách hàng.' },
        { key: '{CusCompanyEmail}', desc: 'Địa chỉ email của công ty khách hàng.' },
        { key: '{TABLE_SAMPLE_RECEIPT}', desc: 'Placeholder cho bảng biên nhận mẫu.' },
        { key: '{SrMinistryName}', desc: 'Tên bộ ngành chỉ định phương pháp thử nghiệm.' },
        { key: '{SrReceivedDateFormat}', desc: 'Ngày nhận mẫu.' },
        { key: '{SrIssueDateFormat}', desc: 'Ngày hẹn trả kết quả.' }
    ],
    3: [{ key: '{TABLE_SAMPLE_RETURN}', desc: 'Placeholder cho bảng chuyển mẫu.' }],
    4: [{ key: '{TABLE_SAMPLE_RETURN}', desc: 'Placeholder cho bảng chuyển kết quả.' }],
    5: [
        { key: '{SrCode}', desc: 'Mã số dịch vụ hoặc mã giao dịch của khách hàng.' },
        { key: '{SrdCode}', desc: 'Mã số mẫu.' },
        { key: '{CusFullName}', desc: 'Tên đầy đủ của khách hàng.' },
        { key: '{CusAddress}', desc: 'Địa chỉ của khách hàng.' },
        { key: '{SrReceivedDateFormat}', desc: 'Ngày nhận mẫu.' },
        { key: '{SrIssueDateFormat}', desc: 'Ngày trả kết quả.' },
        { key: '{SrdName}', desc: 'Tên mẫu.' },
        { key: '{StdState}', desc: 'Tình trạng mẫu.' },
        { key: '{TABLE_SAMPLE_RETURN_DETAIL}', desc: 'Placeholder cho bảng chi tiết trả mẫu.' }
    ]
}

export function DefineUploadFile() {
    const t = useTrans()
    const { info } = useAuthStore()
    const { canAdd, canEdit, canDelete } = usePermission()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)

    // Updated: State for selected file type (default 1)
    const [selectedTypeId, setSelectedTypeId] = useState<number>(1)
    const [openGuide, setOpenGuide] = useState(false)
    const [guideSearch, setGuideSearch] = useState('')
    const [copiedMap, setCopiedMap] = useState<Record<string, boolean>>({})

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text)
        setCopiedMap((prev) => ({ ...prev, [text]: true }))
        setTimeout(() => {
            setCopiedMap((prev) => ({ ...prev, [text]: false }))
        }, 2000)
    }

    const currentPlaceholders = placeholdersMap[selectedTypeId] || []

    const filteredPlaceholders = currentPlaceholders.filter(
        (p) => p.key.toLowerCase().includes(guideSearch.toLowerCase()) || p.desc.toLowerCase().includes(guideSearch.toLowerCase())
    )

    const handleDownloadExcel = async () => {
        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('Danh sách placeholder')

        worksheet.columns = [
            { header: 'Mã placeholder', key: 'key', width: 30 },
            { header: 'Mô tả', key: 'desc', width: 50 }
        ]

        worksheet.getRow(1).font = { bold: true }

        filteredPlaceholders.forEach((p) => {
            worksheet.addRow(p)
        })

        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        saveAs(blob, `Dữ liệu in.xlsx`)
    }

    const { openConfirm } = useDialogConfirmStore()

    const [searchParams, setSearchParams] = useSearchParams()
    const isActivedParam = searchParams.get('isActived')

    const filterActive = isActivedParam ?? 'true'
    const setFilterActive = (value: string) => {
        searchParams.set('isActived', value)
        setSearchParams(searchParams)
    }

    // Define the 6 fixed types as requested
    const fileTypes = [
        { id: 1, name: 'Báo giá mẫu' },
        { id: 2, name: 'Nhận mẫu' },
        { id: 3, name: 'Chuyển mẫu' },
        { id: 4, name: 'Chuyển kết quả' },
        { id: 5, name: 'Kết quả' },
        { id: 6, name: 'Báo giá môi trường' }
    ]

    const { data: items, refetch } = useQuery({
        queryKey: ['define-upload-file', filterActive],
        queryFn: () =>
            defineUploadFileApi.getAll({
                isActived: mapIsActivedParam(filterActive)
            })
    })

    // Updated: Filter items by selected type ID (assuming fileCategoryId matches type ID) and sort by Date Desc
    const filteredItems = (items?.filter((item) => item.fileCategoryId === selectedTypeId) || []).sort(
        (a, b) => (b.fileUploadDate || 0) - (a.fileUploadDate || 0)
    )

    const latestActiveItem = filteredItems.find((item) => item.isActived === 1)

    const createMutation = useMutation({
        mutationFn: defineUploadFileApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-upload-file'] })
            toastSuccess({ keyLang: 'Thêm tài liệu thành công' })
            setOpenAdd(false)
            refetch()
        },
        onError: () => toastError({ keyLang: 'Thêm tài liệu thất bại' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: DefineUploadFileReqType }) => defineUploadFileApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-upload-file'] })
            toastSuccess({ keyLang: 'Cập nhật tài liệu thành công' })
            setOpenEdit(false)
            setSelectedId(null)
            refetch()
        },
        onError: () => toastError({ keyLang: 'Cập nhật tài liệu thất bại' })
    })

    const deleteMutation = useMutation({
        mutationFn: defineUploadFileApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-upload-file'] })
            toastSuccess({ keyLang: 'Xóa tài liệu thành công' })
            refetch()
        },
        onError: ({ message }) => {
            console.log('message', message)
            toastError({ keyLang: 'Xóa tài liệu thất bại' })
        }
    })

    const handleAdd = (data: DefineUploadFileFormType) =>
        createMutation.mutate({
            ...data,
            isActived: data.isActived ? 1 : 0,
            fileUploadedBy: info.id
        })

    const handleEdit = (item: DefineUploadFileResType) => {
        setSelectedId(String(item.id))
        setOpenEdit(true)
    }
    const handleUpdate = (data: DefineUploadFileFormType) => {
        if (selectedId)
            updateMutation.mutate({
                id: selectedId,
                data: {
                    ...data,
                    isActived: data.isActived ? 1 : 0
                }
            })
    }

    const handleDelete = (item: DefineUploadFileResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> tài liệu của{' '}
                    <strong className='text-destructive'>{item.fileCategory?.name}</strong>?{' '}
                    <LangText langKey='ERP_DIA_CANNOT_UNDO' />
                </div>
            ),

            onConfirm: () => deleteMutation.mutate(String(item.id))
        })
    }

    // Define the sample files mapping
    const sampleFiles: Record<number, string> = {
        1: 'PHIEUBAOGIA.xlsx',
        2: 'PHIEUNHANMAU.docx',
        3: 'PHIEUCHUYENMAU.docx',
        4: 'PHIEUCHUYENKETQUA.docx',
        5: 'PHIEUKETQUATHEOMAU.docx',
        6: 'PHIEUBAOGIA_MT.xlsx'
    }

    const getSampleFileUrl = (fileName: string) => {
        return `${import.meta.env.VITE_API_BASE_URL_FILE}/assets/uploadfile/${fileName}`
    }

    return (
        <div className='flex flex-col h-screen'>
            <WrapDialogForm
                open={openAdd}
                setOpen={setOpenAdd}
                titleKey={t('Thêm tài liệu')}
                descriptionKey={t('Nhập thông tin tài liệu mới')}
            >
                <DefineUploadFileForm onSuccess={handleAdd} isLoading={createMutation.isPending} defaultTypeId={selectedTypeId} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('Cập nhật tài liệu')}
                descriptionKey={t('Nhập thông tin tài liệu cần cập nhật')}
            >
                <DefineUploadFileForm
                    editId={selectedId || undefined}
                    onSuccess={handleUpdate}
                    isLoading={updateMutation.isPending}
                    defaultTypeId={selectedTypeId}
                />
            </WrapDialogForm>

            <CustomDialog open={openGuide} onOpenChange={setOpenGuide}>
                <CustomDialogContent className='max-w-[50] w-[50] h-[98vh] flex flex-col p-6'>
                    <div className='flex items-start justify-between border-b pb-4 shrink-0'>
                        <div className='space-y-1 pr-4'>
                            <CustomDialogTitle>Hướng dẫn mẫu in</CustomDialogTitle>
                            <CustomDialogDescription>
                                Danh sách các biến định nghĩa dùng trong file Word/Excel mẫu
                            </CustomDialogDescription>
                        </div>
                        <div className='flex items-center gap-2 shrink-0'>
                            <Button
                                size='sm'
                                variant='outline'
                                onClick={handleDownloadExcel}
                                className='bg-green-50 text-green-700 border-green-200 hover:bg-green-100 hover:text-green-800 hover:border-green-300 rounded! font-medium h-8'
                            >
                                <Download className='w-4 h-4 mr-2' /> Tải Excel
                            </Button>
                            <Button
                                size='sm'
                                variant='outline'
                                onClick={() => setOpenGuide(false)}
                                className='bg-red-50 text-red-600 border-red-200 hover:bg-red-100 hover:text-red-700 hover:border-red-300 rounded! font-medium h-8 px-4'
                            >
                                Đóng
                            </Button>
                        </div>
                    </div>

                    <div className='flex flex-col gap-4 overflow-hidden flex-1'>
                        <div className='relative shrink-0'>
                            <SearchIcon className='absolute left-2.5 top-2.5 h-4 w-4 text-gray-500' />
                            <Input
                                placeholder='Tìm kiếm biến...'
                                value={guideSearch}
                                onChange={(e) => setGuideSearch(e.target.value)}
                                className='pl-9 bg-white'
                            />
                        </div>

                        <div className='flex-1 overflow-hidden border rounded-md bg-white flex flex-col'>
                            {/* Table Header */}
                            <div className='bg-gray-100 border-b flex items-center text-sm font-semibold text-gray-700 px-4 py-2 shrink-0 tracking-tight'>
                                <div className='w-[200px] shrink-0'>Mã biến</div>
                                <div className='flex-1'>Mô tả</div>
                                <div className='w-[100px] text-center shrink-0'>Sao chép</div>
                            </div>

                            {/* Table Body */}
                            <div className='flex-1 overflow-y-auto'>
                                {filteredPlaceholders.length > 0 ? (
                                    <div className='divide-y divide-gray-100'>
                                        {filteredPlaceholders.map((p, i) => {
                                            const isCopied = copiedMap[p.key]
                                            return (
                                                <div
                                                    key={i}
                                                    className='flex items-center px-4 py-2.5 hover:bg-blue-50/50 transition-colors text-sm group'
                                                >
                                                    <div className='w-[200px] shrink-0 pr-4'>
                                                        <code className='bg-gray-100 px-2 py-1 rounded text-xs font-mono text-red-600 font-bold select-all border border-gray-200'>
                                                            {p.key}
                                                        </code>
                                                    </div>
                                                    <div className='flex-1 text-gray-600 pr-4'>{p.desc}</div>
                                                    <div className='w-[100px] shrink-0 text-center flex justify-center'>
                                                        <Button
                                                            size='sm'
                                                            variant='ghost'
                                                            className={`h-7 w-8 p-0 rounded-full transition-all ${
                                                                isCopied
                                                                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                                    : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'
                                                            }`}
                                                            onClick={() => handleCopy(p.key)}
                                                            title='Sao chép'
                                                        >
                                                            {isCopied ? (
                                                                <Check className='w-4 h-4' />
                                                            ) : (
                                                                <Copy className='w-4 h-4' />
                                                            )}
                                                        </Button>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                ) : (
                                    <div className='flex flex-col items-center justify-center h-full text-gray-400 py-12'>
                                        <SearchIcon className='w-12 h-12 mb-2 opacity-20' />
                                        <span>Không tìm thấy kết quả phù hợp</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </CustomDialogContent>
            </CustomDialog>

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
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1e1e1e] overflow-hidden'>
                <div className='flex h-full gap-4'>
                    {/* Left Sidebar for Types */}
                    <div className='w-64 bg-white dark:bg-zinc-900 border-r h-full flex flex-col shrink-0'>
                        <div className='p-4 font-bold text-base border-b'>Loại tài liệu</div>
                        <div className='flex-1 overflow-y-auto py-1'>
                            {fileTypes.map((type) => (
                                <div
                                    key={type.id}
                                    onClick={() => setSelectedTypeId(type.id)}
                                    className={`px-4 text-sm py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors flex items-center justify-between ${
                                        selectedTypeId === type.id
                                            ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600 font-medium'
                                            : 'text-gray-600 dark:text-gray-300'
                                    }`}
                                >
                                    <span>{type.name}</span>
                                    <span className='text-xs bg-gray-100 dark:bg-zinc-700 px-2 py-0.5 rounded-full text-gray-500'>
                                        {items?.filter((i) => i.fileCategoryId === type.id).length || 0}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className='flex-1 flex flex-col min-w-0 pr-4 py-4 space-y-4 overflow-hidden'>
                        <div className='flex items-center justify-between shrink-0'>
                            <Breadcrumb paths={['Thiết lập', 'File / Mẫu in']} />
                            <div className='flex items-center gap-2'>
                                {sampleFiles[selectedTypeId] && (
                                    <Button
                                        variant='outline'
                                        size='sm'
                                        onClick={() => {
                                            const fileName = sampleFiles[selectedTypeId]
                                            saveAs(getSampleFileUrl(fileName), fileName)
                                        }}
                                        className='gap-2 h-9 border-green-200 text-green-600 hover:text-green-700 hover:bg-green-50'
                                    >
                                        <Download className='w-4 h-4' />
                                        Tải file mẫu
                                    </Button>
                                )}
                                {placeholdersMap[selectedTypeId] && (
                                    <Button
                                        variant='outline'
                                        size='sm'
                                        onClick={() => setOpenGuide(true)}
                                        className='gap-2 h-9 border-blue-200 text-blue-600 hover:text-blue-700 hover:bg-blue-50'
                                    >
                                        <Info className='w-4 h-4' />
                                        Hướng dẫn mẫu in
                                    </Button>
                                )}
                                <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                            </div>
                        </div>

                        {/* Card Grid */}
                        <div className='flex-1 overflow-y-auto p-4'>
                            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
                                {/* Add New Card */}
                                {canAdd && (
                                    <div
                                        onClick={() => setOpenAdd(true)}
                                        className='border-2 border-dashed border-gray-300 dark:border-zinc-700 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-zinc-800 transition-all min-h-[180px] group'
                                    >
                                        <div className='w-12 h-12 rounded-full bg-gray-100 dark:bg-zinc-800 flex items-center justify-center mb-3 group-hover:bg-blue-100 dark:group-hover:bg-blue-900'>
                                            <Plus className='w-6 h-6 text-gray-500 group-hover:text-blue-500' />
                                        </div>
                                        <span className='font-medium text-gray-600 dark:text-gray-400 group-hover:text-blue-600'>
                                            Thêm mới
                                        </span>
                                    </div>
                                )}

                                {/* Item Cards */}
                                {filteredItems.map((item) => {
                                    const isExcel = item.fileCategoryId === 1 || item.fileCategoryId === 6
                                    const Icon = isExcel ? FileSpreadsheet : FileText
                                    const isActive = item.id === latestActiveItem?.id
                                    const activeClass = isActive
                                        ? 'border-blue-500 bg-blue-50/10 dark:bg-blue-900/10 shadow-md ring-1 ring-blue-500'
                                        : 'border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:shadow-md'

                                    const iconColor = isExcel ? 'text-green-600' : 'text-blue-600'
                                    const iconBg = isExcel
                                        ? 'bg-green-100 dark:bg-green-900/30'
                                        : 'bg-blue-100 dark:bg-blue-900/30'

                                    return (
                                        <div
                                            key={item.id}
                                            className={`rounded-lg p-4 flex flex-col transition-all relative group ${activeClass} border`}
                                        >
                                            {isActive && (
                                                <div className='absolute -top-3 left-1/2 -translate-x-1/2 z-10'>
                                                    <span className='bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-sm uppercase tracking-wide'>
                                                        Đang sử dụng
                                                    </span>
                                                </div>
                                            )}

                                            <div className='flex items-start justify-between mb-3 mt-1'>
                                                <div
                                                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}
                                                >
                                                    <Icon className={`w-6 h-6 ${iconColor}`} />
                                                </div>
                                                <div className='flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity'>
                                                    {canEdit && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                handleEdit(item)
                                                            }}
                                                            className='p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-md text-gray-500 hover:text-blue-600'
                                                            title='Sửa'
                                                        >
                                                            <Edit className='w-4 h-4' />
                                                        </button>
                                                    )}
                                                    {canDelete && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                handleDelete(item)
                                                            }}
                                                            className='p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-md text-gray-500 hover:text-red-600'
                                                            title='Xóa'
                                                        >
                                                            <Trash2 className='w-4 h-4' />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className='flex-1 mb-3'>
                                                <h3
                                                    className='font-semibold text-gray-800 dark:text-gray-200 line-clamp-2 mb-1 text-sm'
                                                    title={item.fileDescription || 'Không có mô tả'}
                                                >
                                                    {item.fileDescription || 'Tài liệu không tên'}
                                                </h3>
                                                <p className='text-xs text-gray-500 mb-2 truncate' title={item.fileName}>
                                                    {item.fileName}
                                                </p>
                                            </div>

                                            <div className='pt-3 border-t border-gray-100 dark:border-zinc-800 flex items-center justify-between text-xs text-gray-500'>
                                                <span>
                                                    {item.fileUploadDate
                                                        ? format(new Date(item.fileUploadDate * 1000), 'dd/MM/yyyy')
                                                        : '-'}
                                                </span>
                                                {item.filePath && (
                                                    <a
                                                        href={item.filePath}
                                                        target='_blank'
                                                        rel='noopener noreferrer'
                                                        className={`flex items-center gap-1 hover:underline font-medium ${
                                                            isExcel ? 'text-green-600' : 'text-blue-600'
                                                        }`}
                                                    >
                                                        <Download className='w-3 h-3' /> Tải về
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            {filteredItems.length === 0 && !canAdd && (
                                <div className='flex flex-col items-center justify-center py-12 text-gray-500'>
                                    <File className='w-12 h-12 mb-2 opacity-20' />
                                    <span>Chưa có tài liệu nào</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </Main>
        </div>
    )
}
