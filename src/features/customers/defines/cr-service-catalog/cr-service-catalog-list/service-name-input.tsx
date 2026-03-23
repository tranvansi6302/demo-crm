import { History, MoreVertical, PenLine, Plus, Trash2 } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { Input } from '~/shadcn/input'
import { Tooltip, TooltipContent, TooltipTrigger } from '~/shadcn/tooltip'
import { cn } from '~/utils/cns'
import CusServiceCatalogUpdate from '../cr-service-catalog-edit'
import { useMutation, useQuery } from '@tanstack/react-query'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { queryClient } from '~/config/query-client.config'
import { customerServiceCatalogApi } from '../cr-service-catalog.api'
import { generalDepartmentApi } from '~/features/category/cate-general-departments/cate-general-department.api'
import PriceCol from '~/features/pricing/_components/price-col'
import { formatCurrency } from '~/utils/format'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import type { CusServiceCatalogResType } from '../cr-service-catalog.type'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/shadcn/select'
import CusServiceCatalogAddChildForm from '../cr-service-catalog-add/add-service-child'
import { Checkbox } from '~/shadcn/checkbox'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '~/shadcn/dropdown-menu'

function formatBrToComma(input: string): string {
    if (!input) return ''

    return input
        .replace(/<br\s*\/?>/gi, ',')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
        .join(', ')
}

const MAX_LENGTH = 128

function ServiceNameInput({
    service,
    level,
    parentPId,
    onShowFormAdd,
    onDeleteService,
    serviceTypeName,
    hasChildren,
    onToggleHistory,
    parentModeId
}: {
    service: CusServiceCatalogResType
    level: number
    parentPId: number
    onShowFormAdd: (e: React.MouseEvent) => void
    onDeleteService: (e: React.MouseEvent) => void
    serviceTypeName: string
    hasChildren: boolean | 0
    onToggleHistory: () => void
    parentModeId?: number
}) {
    const { openConfirm, openConfirmDialog } = useDialogConfirmStore()
    const [isEditing, setIsEditing] = useState(false)
    const [value, setValue] = useState<string>(service?.servName)
    const inputRef = useRef<HTMLDivElement>(null)
    const [departmentId, setDepartmentId] = useState<number | undefined>(service?.departmentId ?? undefined)
    const [groupId, setGroupId] = useState<number | undefined>(service?.servGroupId ?? undefined)

    const [isEditPrice, setIsEditPrice] = useState(false)
    const [price, setPrice] = useState(service.servPrice)
    const inputPriceRef = useRef<HTMLDivElement>(null)

    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)

    useEffect(() => {
        if (service?.servName) {
            setValue(service?.servName)
        } else {
            setValue('')
        }

        if (service?.servPrice) {
            setPrice(service?.servPrice)
        } else {
            setPrice(0)
        }
        if (service?.departmentId) {
            setDepartmentId(service?.departmentId)
        } else {
            setDepartmentId(undefined)
        }
        if (service?.servGroupId) {
            setGroupId(service?.servGroupId)
        } else {
            setGroupId(undefined)
        }
    }, [service, service?.servName, service?.servPrice])

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (inputRef.current && !inputRef.current.contains(event.target as Node) && isEditing && !openConfirmDialog) {
                setIsEditing(false)
                setValue(service?.servName)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [isEditing, service?.servName, openConfirmDialog])

    useEffect(() => {
        const handleClickOutsidePrice = (event: MouseEvent) => {
            // Thêm điều kiện: CHỈ reset nếu không có modal nào đang mở
            if (
                inputPriceRef.current &&
                !inputPriceRef.current.contains(event.target as Node) &&
                isEditPrice &&
                !openConfirmDialog
            ) {
                setIsEditPrice(false)
                setPrice(service?.servPrice ?? 0)
            }
        }

        document.addEventListener('mousedown', handleClickOutsidePrice)
        return () => document.removeEventListener('mousedown', handleClickOutsidePrice)
    }, [isEditPrice, service?.servPrice, openConfirmDialog])

    const handleOnChangeInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        if (val.length <= 128) {
            setValue(val)
        } else {
            toastError({ keyLang: 'Tên chỉ tiêu không được quá 128 ký tự' })
        }
    }

    const mapDepartments = (data: any[]): any[] => {
        return data.map((item: any) => {
            const children = item?.childrens || item?.children || []
            return {
                value: item.id,
                label: item.departmentName || 'Trống',
                children: children.length > 0 ? mapDepartments(children) : []
            }
        })
    }

    const flattenDepartments = (opts: any[], depth = 0): { value: any; label: string }[] => {
        let result: { value: any; label: string }[] = []
        opts.forEach((opt) => {
            result.push({ value: opt.value, label: `${'\u00A0\u00A0'.repeat(depth)}${opt.label}` })
            if (opt.children && opt.children.length > 0) {
                result = result.concat(flattenDepartments(opt.children, depth + 1))
            }
        })
        return result
    }

    const { data: departmentOptions } = useQuery({
        queryKey: ['general-department-options'],
        queryFn: () => generalDepartmentApi.getAll(true),
        select: (data) => flattenDepartments(mapDepartments(data))
    })
    const { data: serviceGroupOptions } = useQuery({
        queryKey: ['service-group-options'],
        queryFn: () => customerServiceCatalogApi.getAllServiceGroup(),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.sgName }))]
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => customerServiceCatalogApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-catalog'] })
            toastSuccess({ keyLang: 'Cập nhật thành công' })
            setIsEditing(false)
        },
        onError: () => toastError({ keyLang: 'Cập nhật thất bại' })
    })

    const [selectedId, setSelectedId] = useState<number | null>(null)

    const handleOpenEdit = (e: React.MouseEvent, id: number) => {
        e.stopPropagation()
        setSelectedId(id)
        setOpenEdit(true)
    }

    const handleConfirmUpdate = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== 'Enter') return
        e.preventDefault()
        e.stopPropagation()

        openConfirm({
            title: 'Xác nhận cập nhật',
            description: <div>Bạn có chắc chắn muốn thay đổi tên của chỉ tiêu này?</div>,
            actionText: 'Xác nhận',
            cancelText: 'Hủy',
            onConfirm: () => onKeyDownChangeName()
        })
    }

    const onKeyDownChangeName = () => {
        const trimmedValue = value.trim()

        if (!trimmedValue) {
            toastError({ keyLang: 'Vui lòng nhập thông tin chỉ tiêu' })
            return
        }

        if (trimmedValue === service.servName) {
            setIsEditing(false)
            return
        }

        updateMutation.mutate({
            id: service.id,
            data: {
                servName: value
            }
        })
    }

    const [readyToConfirm, setReadyToConfirm] = useState(false)

    const handleCommitPrice = () => {
        setReadyToConfirm(true)
    }

    useEffect(() => {
        if (!readyToConfirm) return

        openConfirm({
            title: 'Xác nhận cập nhật',
            description: <div>Bạn có chắc chắn muốn thay đổi giá của chỉ tiêu này?</div>,
            actionText: 'Xác nhận',
            cancelText: 'Hủy',
            onConfirm: () => onKeyDownChangePrice()
        })
    }, [readyToConfirm])

    useEffect(() => {
        if (!openConfirmDialog) {
            setReadyToConfirm(false)
        }
    })

    const onKeyDownChangePrice = () => {
        if (price === null || price === undefined || Number.isNaN(price)) {
            toastError({ keyLang: 'Vui lòng nhập giá hợp lệ' })
            return
        }

        updateMutation.mutate(
            {
                id: service.id,
                data: {
                    servPrice: price
                }
            },
            {
                onSuccess() {
                    queryClient.invalidateQueries({ queryKey: ['history-pricing'] })
                }
            }
        )
    }

    const levelPx = level * 16

    const isMode34 = service.servModeId === 3 || service.servModeId === 4

    return (
        <div className={`flex items-center w-full min-w-0`}>
            {openAdd && (
                <WrapDialogForm
                    open={openAdd}
                    setOpen={setOpenAdd}
                    titleKey={'Thêm chỉ tiêu'}
                    descriptionKey={'Thêm thông tin chỉ tiêu'}
                >
                    <CusServiceCatalogAddChildForm
                        parentModeId={service?.servModeId}
                        servicePTaxId={service?.taxId}
                        servicePId={service.id}
                        onClose={() => setOpenAdd(false)}
                    />
                </WrapDialogForm>
            )}

            {openEdit && (
                <WrapDialogForm
                    open={openEdit}
                    setOpen={setOpenEdit}
                    titleKey={'Cập nhật chỉ tiêu'}
                    descriptionKey={'Cập nhật thông tin chỉ tiêu'}
                >
                    <CusServiceCatalogUpdate
                        parentPId={parentPId}
                        editId={selectedId || undefined}
                        onClose={() => {
                            setSelectedId(null)
                            setOpenEdit(false)
                        }}
                    />
                </WrapDialogForm>
            )}

            <div className='flex items-center w-full min-w-0'>
                <div className='flex items-center gap-1 w-full min-w-0'>
                    <div
                        className='flex items-center shrink-0 '
                        style={{
                            width: `calc(40%)`,
                            paddingLeft: `${levelPx}px`
                        }}
                        ref={inputRef}
                    >
                        {isEditing ? (
                            <Input
                                autoFocus
                                value={value}
                                maxLength={MAX_LENGTH}
                                disabled={updateMutation.isPending}
                                className={`px-0 h-6 w-full font-medium rounded-none border-l-0 border-r-0 border-t-0
                                focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 focus:border-transparent`}
                                onChange={handleOnChangeInput}
                                onKeyDown={handleConfirmUpdate}
                            />
                        ) : (
                            <div className={`flex items-center gap-2 truncate w-full min-w-0 cursor-pointer`}>
                                <span
                                    onClick={() => setIsEditing(true)}
                                    className={cn(
                                        'truncate hover:underline hover:text-primary',
                                        level === 0 ? 'text-sm font-semibold text-gray-800' : 'text-sm text-gray-700'
                                    )}
                                >
                                    {value || '--'}
                                </span>

                                {level === 0 && (
                                    <span className='text-sm font-bold text-primary py-1.5'>
                                        (Thuộc phân loại: {serviceTypeName})
                                    </span>
                                )}

                                {service?.servModeId === 3 && parentModeId !== 3 && (
                                    <span className='inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-100 text-purple-800 border border-purple-200'>
                                        Combo
                                    </span>
                                )}

                                {service?.servModeId === 4 && parentModeId !== 4 && (
                                    <span className='inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-100 text-purple-800 border border-purple-200'>
                                        Giá trọn gói
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    <div
                        className={`items-center gap-2 w-[60%] pr-2 shrink-0 grid grid-cols-[0.55fr_0.9fr_0.65fr_32px_32px_32px_0.72fr_0.78fr_0.95fr_30px]`}
                        // style={{ marginRight: `${levelPx}px` }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className='text-xs min-w-0 truncate' title={formatBrToComma(service?.srtdLodValue) || ''}>
                            {formatBrToComma(service?.srtdLodValue)}
                        </div>
                        <div className='text-xs min-w-0 truncate' title={formatBrToComma(service?.srtdMethod)}>
                            {formatBrToComma(service?.srtdMethod)}
                        </div>
                        <div className='text-xs min-w-0 truncate' title={formatBrToComma(service?.srtdUnit)}>
                            {formatBrToComma(service?.srtdUnit)}
                        </div>
                        <div className='flex items-center justify-center'>
                            <Checkbox checked={!!service?.servHplc} disabled />
                        </div>
                        <div className='flex items-center justify-center'>
                            <Checkbox checked={!!service?.servGcFid} disabled />
                        </div>
                        <div className='flex items-center justify-center'>
                            <Checkbox checked={!!service?.servGcMs} disabled />
                        </div>

                        {service?.servModeId !== 1 &&
                        (service?.servModeId === 2 ||
                            (!hasChildren && !service?.servModeId) ||
                            (parentModeId == 3 && service.servModeId === 3 && !hasChildren) ||
                            (parentModeId == 4 && service.servModeId === 4 && !hasChildren) ||
                            (service?.servPid && service.servModeId === 1 && !hasChildren)) ? (
                            <div className='min-w-0 max-w-full'>
                                <Select
                                    value={departmentId?.toString()}
                                    onValueChange={(val) => {
                                        const newVal = Number(val)
                                        if (newVal === departmentId) return
                                        setDepartmentId(newVal)

                                        updateMutation.mutate({
                                            id: service.id,
                                            data: {
                                                departmentId: newVal
                                            }
                                        })
                                    }}
                                >
                                    <SelectTrigger className='text-[12px] p-0 border-l-0 border-r-0 border-t-0 rounded-none w-full h-5.5! shadow-none! min-w-0 max-w-full overflow-hidden [&>[data-slot=select-value]]:min-w-0 [&>[data-slot=select-value]]:max-w-[calc(100%-14px)] [&>[data-slot=select-value]]:truncate'>
                                        <SelectValue className='block min-w-0 max-w-full truncate' placeholder='Chọn phòng' />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {departmentOptions?.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value.toString()}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        ) : (
                            <div className='shrink-0'></div>
                        )}

                        {service?.servModeId !== 1 &&
                        (service?.servModeId === 2 ||
                            (!hasChildren && !service?.servModeId) ||
                            (parentModeId == 3 && service.servModeId === 3 && !hasChildren) ||
                            (parentModeId == 4 && service.servModeId === 4 && !hasChildren) ||
                            (service?.servPid && service.servModeId === 1 && !hasChildren)) ? (
                            <div className='min-w-0 max-w-full'>
                                <Select
                                    value={groupId?.toString()}
                                    onValueChange={(val) => {
                                        const newVal = Number(val)
                                        if (newVal === groupId) return
                                        setGroupId(newVal)

                                        updateMutation.mutate({
                                            id: service.id,
                                            data: {
                                                servGroupId: newVal
                                            }
                                        })
                                    }}
                                >
                                    <SelectTrigger className='text-[12px] p-0 border-l-0 border-r-0 border-t-0 rounded-none w-full h-5.5! shadow-none! min-w-0 max-w-full overflow-hidden [&>[data-slot=select-value]]:min-w-0 [&>[data-slot=select-value]]:max-w-[calc(100%-14px)] [&>[data-slot=select-value]]:truncate'>
                                        <SelectValue className='block min-w-0 max-w-full truncate' placeholder='Chọn nhóm' />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {serviceGroupOptions?.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value.toString()}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        ) : (
                            <div className='shrink-0'></div>
                        )}

                        {parentModeId !== 3 && parentModeId !== 4 && (isMode34 || !hasChildren) && service.servModeId !== 1 ? (
                            <div ref={inputPriceRef}>
                                {!isEditPrice ? (
                                    <p
                                        className={cn(
                                            'text-[13px] hover:underline hover:text-primary flex items-center justify-end ',
                                            isMode34 ? 'font-bold text-lg text-purple-700' : 'h-[22px]'
                                        )}
                                        onClick={() => setIsEditPrice(true)}
                                    >
                                        {formatCurrency(price)}
                                    </p>
                                ) : (
                                    <PriceCol
                                        width='h-[22px]'
                                        autoFocus
                                        onCommit={handleCommitPrice}
                                        initialPrice={price}
                                        onChange={(val) => setPrice(val)}
                                    />
                                )}
                            </div>
                        ) : (
                            <div className='shrink-0'></div>
                        )}

                        <div className='shrink-0 flex justify-center' onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <MoreVertical size={18} className='cursor-pointer text-gray-400 hover:text-gray-700' />
                                </DropdownMenuTrigger>

                                <DropdownMenuContent align='end' className='w-52'>
                                    {/* Thêm chỉ tiêu */}
                                    {service.servModeId !== 2 && (
                                        <DropdownMenuItem onClick={() => setOpenAdd(true)}>
                                            <Plus size={14} className='mr-2 text-blue-500' />
                                            Thêm chỉ tiêu vào nhóm
                                        </DropdownMenuItem>
                                    )}

                                    {/* Cập nhật */}
                                    <DropdownMenuItem onClick={(e) => handleOpenEdit(e, service.id)}>
                                        <PenLine size={14} className='mr-2 text-orange-500' />
                                        Cập nhật chỉ tiêu
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator />

                                    {/* Xóa */}
                                    <DropdownMenuItem
                                        className='text-red-600 focus:text-red-600'
                                        onClick={(e) => onDeleteService(e)}
                                    >
                                        <Trash2 size={14} className='mr-2' />
                                        Xóa chỉ tiêu
                                    </DropdownMenuItem>

                                    {/* Lịch sử */}
                                    {service?.isUpdatedPrice && (
                                        <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => onToggleHistory()}>
                                                <History size={14} className='mr-2 text-purple-500' />
                                                Xem lịch sử
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default React.memo(ServiceNameInput)
