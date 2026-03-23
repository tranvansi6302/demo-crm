import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { customerServiceCatalogApi } from '../cr-service-catalog.api'
import { cusServiceCatalgUpdateSchema, type CusServiceCatalogUpdateReqType } from '../cr-service-catalog.schema'
import { queryClient } from '~/config/query-client.config'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { customerServiceTypeApi } from '../../cr-service-type/cr-service-type.api'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { CustomInputPrice, formatNumberInput } from '~/components/customs/cus-input-price/cus-input-price'
import { CustomHierarchicalDropdown, type HierarchicalOption } from '~/components/customs/cus-hierarchical-dropdown'
import { companyDepartmentApi } from '~/features/category/cate-company/company-department.api'
import { CustomCheckbox } from '~/components/customs/cus-checkbox'
import { useAuthStore } from '~/stores/auth.store'

interface FieldFormProps {
    editId?: number
    onClose: () => void
    parentPId: number
}

const parseChipString = (value?: string) =>
    value
        ? value
            .split('<br>')
            .map((item) => item.trim())
            .filter(Boolean)
        : []

const normalizeChipString = (value?: string) => parseChipString(value).join('<br>')

function ChipInputField({
    value,
    onChange,
    placeholder
}: {
    value?: string
    onChange: (value: string) => void
    placeholder: string
}) {
    const [chips, setChips] = useState<string[]>(() => parseChipString(value))
    const [inputValue, setInputValue] = useState('')

    useEffect(() => {
        setChips(parseChipString(value))
    }, [value])

    const addChip = () => {
        const nextValue = inputValue.trim()
        if (!nextValue) return
        const nextChips = [...chips, nextValue]
        setChips(nextChips)
        setInputValue('')
        onChange(nextChips.join('<br>'))
    }

    const removeChip = (index: number) => {
        const nextChips = chips.filter((_, chipIndex) => chipIndex !== index)
        setChips(nextChips)
        onChange(nextChips.join('<br>'))
    }

    return (
        <div className='min-h-8 border rounded px-1.5 py-1 flex flex-wrap items-center gap-1.5'>
            {chips.map((chip, index) => (
                <div key={`${chip}-${index}`} className='inline-flex items-center bg-gray-200 rounded px-2 py-1 text-xs'>
                    <span className='max-w-[160px] truncate'>{chip}</span>
                    <button type='button' className='ml-1 text-gray-500 hover:text-red-500' onClick={() => removeChip(index)}>
                        ×
                    </button>
                </div>
            ))}
            <input
                data-skip-enter
                value={inputValue}
                placeholder={placeholder}
                className='outline-none border-none flex-1 min-w-[100px] text-sm'
                onChange={(e) => setInputValue(e.target.value)}
                onBlur={addChip}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault()
                        e.stopPropagation()
                        addChip()
                    }
                }}
            />
        </div>
    )
}

export default function CusServiceCatalogUpdate({ editId, onClose, parentPId }: FieldFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const { data: editData } = useQuery({
        queryKey: ['service-catalog-update', editId],
        queryFn: () => customerServiceCatalogApi.getById(Number(editId)),
        enabled: !!editId
    })

    const isParent = editData?.servPid === 0

    const formData = useForm({
        mode: 'onChange',
        resolver: zodResolver(cusServiceCatalgUpdateSchema(isParent)),
        defaultValues: {
            servName: '',
            servPid: undefined,
            servTypeId: undefined,
            srtdMethod: '',
            srtdUnit: '',
            srtdLodValue: '',
            servHplc: false,
            servGcFid: false,
            servGcMs: false
        }
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                servName: editData.servName ?? '',
                servPid: editData.servPid !== 0 ? editData.servPid : undefined,
                servPrice: editData.servPrice !== 0 ? formatNumberInput(editData.servPrice?.toString()) : undefined,
                servTypeId: editData.servPid === 0 ? editData.servTypeId : undefined,
                departmentId: editData.servPid !== 0 ? editData?.departmentId : undefined,
                srtdMethod: normalizeChipString(editData.srtdMethod),
                srtdUnit: normalizeChipString(editData.srtdUnit),
                srtdLodValue: normalizeChipString(editData.srtdLodValue),
                servHplc: !!editData.servHplc,
                servGcFid: !!editData.servGcFid,
                servGcMs: !!editData.servGcMs
            })
        }
    }, [editData, formData])

    const { data: serviceTypeOptions } = useQuery({
        queryKey: ['customer-service-type'],
        queryFn: () =>
            customerServiceTypeApi.getAll({
                isActived: 1
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.stName }))]
    })

    const { data: serviceParents } = useQuery({
        queryKey: ['service-catalog'],
        queryFn: () =>
            customerServiceCatalogApi.getAll({
                isActived: 1,
                ServPid: parentPId ?? undefined
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.servName }))]
    })

    const { info } = useAuthStore()

    const mapCompanyDepartments = (data: any): HierarchicalOption[] => {
        const items = Array.isArray(data) ? data : data?.items || []
        return items.map((item: any) => {
            const children = item?.childrens || item?.children || item?.departmentInfo?.children || item?.departmentInfo?.childrens || []
            return {
                value: item.departmentId,
                label: item.departmentName || item?.departmentInfo?.departmentName || 'Trống',
                children: children.length > 0 ? mapCompanyDepartments(children) : []
            }
        })
    }

    const { data: departmentOptions } = useQuery({
        queryKey: ['company-department-options', info?.companyId],
        queryFn: () => companyDepartmentApi.getAll(Number(info?.companyId)),
        select: (data: any) => mapCompanyDepartments(data),
        enabled: !!info?.companyId
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => customerServiceCatalogApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-catalog'] })
            toastSuccess({ keyLang: 'Cập nhật thành công' })
            onClose()
        },
        onError: () => toastError({ keyLang: 'Cập nhật thất bại' })
    })

    const onSubmit = (data: CusServiceCatalogUpdateReqType) => {
        const normalizedChipValues = {
            srtdMethod: normalizeChipString(data.srtdMethod),
            srtdUnit: normalizeChipString(data.srtdUnit),
            srtdLodValue: normalizeChipString(data.srtdLodValue),
            servHplc: !!data.servHplc,
            servGcFid: !!data.servGcFid,
            servGcMs: !!data.servGcMs
        }
        const submitData =
            editData?.servPid !== 0
                ? {
                    ...data,
                    servTypeId: undefined,
                    servPrice: Number(String(data.servPrice).replace(/\./g, '')),
                    ...normalizedChipValues
                }
                : {
                    ...data,
                    servPrice: undefined,
                    ...normalizedChipValues
                }

        updateMutation.mutate({
            data: { ...submitData, isActived: 1 },
            id: Number(editId)
        })
    }
    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Tên chỉ tiêu' />
                    </CustomLabel>
                    <CustomInput
                        name='servName'
                        placeholder={t('Nhập tên chỉ tiêu')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div>
                    <CustomLabel className='text-sm mb-1'>
                        <LangText langKey='Phương thức' />
                    </CustomLabel>
                    <Controller
                        control={formData.control}
                        name='srtdMethod'
                        render={({ field }) => (
                            <ChipInputField
                                value={field.value}
                                onChange={field.onChange}
                                placeholder={t('Nhập phương thức, nhấn Enter để thêm')}
                            />
                        )}
                    />
                </div>

                <div className='grid grid-cols-2 gap-3'>
                    <div>
                        <CustomLabel className='text-sm mb-1'>
                            <LangText langKey='Đơn vị' />
                        </CustomLabel>
                        <Controller
                            control={formData.control}
                            name='srtdUnit'
                            render={({ field }) => (
                                <ChipInputField
                                    value={field.value}
                                    onChange={field.onChange}
                                    placeholder={t('Nhập đơn vị, nhấn Enter để thêm')}
                                />
                            )}
                        />
                    </div>
                    <div>
                        <CustomLabel className='text-sm mb-1'>
                            <LangText langKey='LOD' />
                        </CustomLabel>
                        <Controller
                            control={formData.control}
                            name='srtdLodValue'
                            render={({ field }) => (
                                <ChipInputField value={field.value} onChange={field.onChange} placeholder={t('Nhập LOD, nhấn Enter để thêm')} />
                            )}
                        />
                    </div>
                </div>

                <div className='flex items-start justify-between gap-3 w-full'>
                    <CustomLabel className='text-sm mt-0.5 min-w-[110px]'>Thống kê theo</CustomLabel>
                    <div className='flex items-center gap-4 flex-wrap justify-end flex-1'>
                        <Controller
                            control={formData.control}
                            name='servHplc'
                            render={({ field }) => (
                                <CustomCheckbox
                                    checked={!!field.value}
                                    onCheckedChange={(checked) => field.onChange(!!checked)}
                                    label='HPLC'
                                    labelClassName='whitespace-normal break-words leading-4'
                                />
                            )}
                        />
                        <Controller
                            control={formData.control}
                            name='servGcFid'
                            render={({ field }) => (
                                <CustomCheckbox
                                    checked={!!field.value}
                                    onCheckedChange={(checked) => field.onChange(!!checked)}
                                    label='GC-FID'
                                    labelClassName='whitespace-normal break-words leading-4'
                                />
                            )}
                        />
                        <Controller
                            control={formData.control}
                            name='servGcMs'
                            render={({ field }) => (
                                <CustomCheckbox
                                    checked={!!field.value}
                                    onCheckedChange={(checked) => field.onChange(!!checked)}
                                    label='GC-MS'
                                    labelClassName='whitespace-normal break-words leading-4'
                                />
                            )}
                        />
                    </div>
                </div>

                {!isParent && (
                    <>
                        <div className=''>
                            <CustomLabel className='text-sm mb-1' required>
                                <LangText langKey='Phòng ban' />
                            </CustomLabel>
                            <CustomHierarchicalDropdown
                                placeholder='Chọn phòng ban'
                                control={formData.control}
                                options={departmentOptions ?? []}
                                name='departmentId'
                                errors={formData.formState.errors}
                            />
                        </div>
                        <div className=''>
                            <CustomLabel className='text-sm mb-1' required>
                                <LangText langKey='Nhóm chỉ tiêu' />
                            </CustomLabel>
                            <CustomDropdownInput
                                placeholder='Chọn nhóm chỉ tiêu'
                                control={formData.control}
                                options={serviceParents ?? []}
                                name='servPid'
                                errors={formData.formState.errors}
                            />
                        </div>
                        <div className=''>
                            <CustomLabel className='text-sm mb-1' required>
                                <LangText langKey='Giá tiền' />
                            </CustomLabel>
                            <CustomInputPrice
                                name='servPrice'
                                placeholder='Nhập giá tiền'
                                register={formData.register}
                                setValue={formData.setValue}
                                errors={formData.formState.errors}
                            />
                        </div>
                    </>
                )}

                {isParent && (
                    <div className=''>
                        <CustomLabel className='text-sm mb-1' required>
                            <LangText langKey='Phân loại chỉ tiêu' />
                        </CustomLabel>
                        <CustomDropdownInput
                            placeholder='Chọn phân loại chỉ tiêu'
                            control={formData.control}
                            options={serviceTypeOptions ?? []}
                            name='servTypeId'
                            errors={formData.formState.errors}
                        />
                    </div>
                )}
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
