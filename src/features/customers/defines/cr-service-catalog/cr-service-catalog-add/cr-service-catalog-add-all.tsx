import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import type { CusServiceCatalogReqType } from '../cr-service-catalog.type'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { customerServiceTypeApi } from '../../cr-service-type/cr-service-type.api'
import { customerServiceCatalogApi } from '../cr-service-catalog.api'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { CustomInputPrice } from '~/components/customs/cus-input-price/cus-input-price'
import { CustomRadioGroupV2 } from '~/components/customs/cus-radio-v2'
import { cusServiceCatalgAddAllSchema } from '../cr-service-catalog.schema'
import { CustomHierarchicalDropdown, type HierarchicalOption } from '~/components/customs/cus-hierarchical-dropdown'
import { companyDepartmentApi } from '~/features/category/cate-company/company-department.api'
import { useAuthStore } from '~/stores/auth.store'
import { CustomCheckbox } from '~/components/customs/cus-checkbox'

interface GroupFormProps {
    onSuccess: (data: CusServiceCatalogReqType) => void
    openAddAll: boolean
    setOpenAddAll: (val: boolean) => void
}

const parseChipString = (value?: string) =>
    value
        ? value
            .split('<br>')
            .map((item) => item.trim())
            .filter(Boolean)
        : []

const normalizeChipString = (value?: string) => parseChipString(value).join('<br>')
const toBrString = (value: unknown) => {
    if (Array.isArray(value)) {
        return value
            .map((item) => String(item).trim())
            .filter(Boolean)
            .join('<br>')
    }
    if (typeof value === 'string') {
        return normalizeChipString(value)
    }
    return ''
}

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

// export default function CusServiceCatalogAddAll({ onSuccess, openAddAll, setOpenAddAll }: GroupFormProps) {
//     const t = useTrans()
//     const formRef = useRef<HTMLFormElement>(null)

//     const formData = useForm({
//         mode: 'onChange',
//         resolver: zodResolver(cusServiceCatalgAddAllSchema()),
//         defaultValues: {
//             servName: '',
//             isHasPageId: 1,
//             servPId: 0,
//             servTypeId: 0
//         }
//     })
//     const isHasPageId = formData.watch('isHasPageId')
//     const servTypeId = formData.watch('servTypeId')
//     const servPId = formData.watch('servPId')

//     const { data: serviceTypeOptions } = useQuery({
//         queryKey: ['customer-service-type'],
//         queryFn: () =>
//             customerServiceTypeApi.getAll({
//                 isActived: 1
//             }),
//         select: (data) => [...data.map((item) => ({ value: item.id, label: item.stName }))]
//     })

//     const { data: serviceOptions } = useQuery({
//         queryKey: ['customer-service'],
//         queryFn: () =>
//             customerServiceCatalogApi.getAll({
//                 isActived: 1
//             }),
//         select: (data) => [...data.map((item) => ({ value: item.id, label: item.servName }))]
//     })

//     const { data: departmentOptions } = useQuery({
//         queryKey: ['department-options'],
//         queryFn: () => generalDepartmentApi.getAll(true),
//         select: (data) => [...data.map((item) => ({ value: item.id, label: item.departmentName }))]
//     })

//     const { data: serviceGroupOptions } = useQuery({
//         queryKey: ['service-group-options'],
//         queryFn: () => customerServiceCatalogApi.getAllServiceGroup(),
//         select: (data) => [...data.map((item) => ({ value: item.id, label: item.sgName }))]
//     })

//     useEffect(() => {
//         if (isHasPageId && servTypeId) {
//             formData.setValue('servTypeId', 0) // Nếu switch true, reset servTypeId
//             formData.trigger('servTypeId') // Trigger validation để xóa lỗi
//         } else if (!isHasPageId && servPId) {
//             formData.setValue('servPId', 0) // Nếu switch false, reset servPId
//             formData.trigger('servPId') // Trigger validation để xóa lỗi
//         }
//     }, [isHasPageId, formData.setValue, formData.trigger])

//     const onSubmit = (data: CusServiceCatalogReqType) => {
//         console.log('data', data)

//         // onSuccess({
//         //     ...data,
//         //     servPrice: isHasPageId ? Number(String(data.servPrice).replace(/\./g, '')) : undefined,
//         //     isActived: 1
//         // })
//     }

//     const { data: taxOption } = useQuery({
//         queryKey: ['tax-options'],
//         queryFn: () => customerServiceCatalogApi.getAllTax(),
//         select: (data) => [...data.map((item) => ({ value: item.id, label: `${item.taxName} (${item.taxValue}%)` }))]
//     })

//     useEnterAsTab(formRef, {
//         onSubmitShortcut: formData.handleSubmit(onSubmit)
//     })

//     const serviceRadioOptions = useMemo(
//         () => [
//             { value: '1', label: t('Thêm danh mục') },
//             { value: '2', label: t('Thêm chỉ tiêu') },
//             { value: '3', label: t('Thêm nhóm chỉ tiêu') }
//         ],
//         [t]
//     )

//     console.log('f', formData.getValues())

//     return (
//         <WrapDialogForm
//             open={openAddAll}
//             setOpen={setOpenAddAll}
//             titleKey={!isHasPageId ? t('Thêm mới nhóm chỉ tiêu') : t('Thêm mới chỉ tiêu')}
//             descriptionKey={t(`Nhập thông tin ${!isHasPageId ? 'nhóm' : ''} chỉ tiêu`)}
//         >
//             <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
//                 <div className='grid gap-3'>
//                     <div className=''>
//                         <CustomRadioGroup
//                             name='isHasPageId' // GIỮ NGUYÊN TÊN TRƯỜNG isHasPageId
//                             control={formData.control}
//                             options={serviceRadioOptions}
//                         />
//                     </div>
//                     <div className=''>
//                         <CustomLabel className='text-sm mb-1' required>
//                             <LangText langKey='Tên chỉ tiêu' />
//                         </CustomLabel>
//                         <CustomInput
//                             name='servName'
//                             placeholder={t('Nhập tên chỉ tiêu')}
//                             register={formData.register}
//                             errors={formData.formState.errors}
//                         />
//                     </div>

//                     {isHasPageId === 1 && (
//                         <div className=''>
//                             <CustomLabel className='text-sm mb-1' required>
//                                 <LangText langKey='Phân loại chỉ tiêu' />
//                             </CustomLabel>
//                             <CustomDropdownInput
//                                 placeholder='Chọn phân loại chỉ tiêu'
//                                 control={formData.control}
//                                 options={serviceTypeOptions ?? []}
//                                 name='servTypeId'
//                                 errors={formData.formState.errors}
//                             />
//                         </div>
//                     )}

//                     {isHasPageId === 2 && (
//                         <>
//                             <div className=''>
//                                 <CustomLabel className='text-sm mb-1' required>
//                                     <LangText langKey='Phân loại chỉ tiêu' />
//                                 </CustomLabel>
//                                 <CustomDropdownInput
//                                     placeholder='Chọn phân loại chỉ tiêu'
//                                     control={formData.control}
//                                     options={serviceTypeOptions ?? []}
//                                     name='servTypeId'
//                                     errors={formData.formState.errors}
//                                 />
//                             </div>
//                             <div className=''>
//                                 <CustomLabel className='text-sm mb-1' required>
//                                     <LangText langKey='Phòng ban' />
//                                 </CustomLabel>
//                                 <CustomDropdownInput
//                                     placeholder='Chọn phòng ban'
//                                     control={formData.control}
//                                     options={departmentOptions ?? []}
//                                     name='departmentId'
//                                     errors={formData.formState.errors}
//                                 />
//                             </div>
//                             <div className=''>
//                                 <CustomLabel className='text-sm mb-1' required>
//                                     <LangText langKey='Nhóm dịch vụ' />
//                                 </CustomLabel>
//                                 <CustomDropdownInput
//                                     placeholder='Chọn nhóm dịch vụ'
//                                     control={formData.control}
//                                     options={serviceGroupOptions ?? []}
//                                     name='servGroupId'
//                                     errors={formData.formState.errors}
//                                 />
//                             </div>

//                             <CustomInputPrice
//                                 name='servPrice'
//                                 placeholder='Nhập giá tiền'
//                                 register={formData.register}
//                                 setValue={formData.setValue}
//                                 errors={formData.formState.errors}
//                             />

//                             {/* <div className=''>
//                                 <CustomLabel className='text-sm mb-1' required>
//                                     <LangText langKey='Chọn chỉ tiêu' />
//                                 </CustomLabel>
//                                 <CustomDropdownInput
//                                     placeholder='Chọn nhóm chỉ tiêu'
//                                     control={formData.control}
//                                     options={serviceOptions ?? []}
//                                     name='servPId'
//                                     errors={formData.formState.errors}
//                                 />
//                             </div> */}
//                         </>
//                     )}

//                     {isHasPageId == 3 && (
//                         <>
//                             <div className=''>
//                                 <CustomLabel className='text-sm mb-1' required>
//                                     <LangText langKey='Phân loại chỉ tiêu' />
//                                 </CustomLabel>
//                                 <CustomDropdownInput
//                                     placeholder='Chọn phân loại chỉ tiêu'
//                                     control={formData.control}
//                                     options={serviceTypeOptions ?? []}
//                                     name='servTypeId'
//                                     errors={formData.formState.errors}
//                                 />
//                             </div>
//                             <div className=''>
//                                 <CustomLabel className='text-sm mb-1' required>
//                                     <LangText langKey='Giá tiền' />
//                                 </CustomLabel>

//                                 <CustomInputPrice
//                                     name='servPrice'
//                                     placeholder='Nhập giá tiền'
//                                     register={formData.register}
//                                     setValue={formData.setValue}
//                                     errors={formData.formState.errors}
//                                 />
//                             </div>
//                         </>
//                     )}

//                     <div className=''>
//                         <CustomLabel className='text-sm mb-1' required>
//                             <LangText langKey='Loại thuế' />
//                         </CustomLabel>
//                         <CustomDropdownInput
//                             placeholder='Chọn loại thuế'
//                             control={formData.control}
//                             options={taxOption ?? []}
//                             name='taxId'
//                             errors={formData.formState.errors}
//                         />
//                     </div>
//                 </div>
//                 <DialogFooterForm />
//             </form>
//         </WrapDialogForm>
//     )
// }

// src/components/customer-service/CusServiceCatalogAddAll.tsx
// (hoặc đường dẫn phù hợp với project của bạn)

// ────────────────────────────────────────────────
// COMPONENT
// ────────────────────────────────────────────────

export default function CusServiceCatalogAddAll({ onSuccess, openAddAll, setOpenAddAll }: GroupFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)
    const { info } = useAuthStore()

    const form = useForm<any>({
        mode: 'onChange',
        resolver: zodResolver(cusServiceCatalgAddAllSchema()),
        defaultValues: {
            isHasPageId: 1,
            servName: '',
            servTypeId: 0,
            servGroupId: 0,
            departmentId: 0,
            servPId: 0,
            servPrice: 0,
            taxId: 0,
            srtdMethod: '',
            srtdUnit: '',
            srtdLodValue: '',
            servHplc: false,
            servGcFid: false,
            servGcMs: false
        }
    })

    const mode = Number(form.watch('isHasPageId') ?? 1)

    // Reset field không dùng khi chuyển mode
    useEffect(() => {
        if (mode === 1) {
            form.setValue('servPId', undefined)
            form.setValue('departmentId', undefined)
            form.setValue('servPrice', undefined)
            form.trigger(['servPId', 'departmentId', 'servPrice'])
        } else if (mode === 2) {
            form.setValue('servGroupId', undefined)
            form.trigger('servGroupId')
        } else if (mode === 3) {
            form.setValue('servPId', undefined)
            form.setValue('departmentId', undefined)
            form.setValue('servGroupId', undefined)
            form.trigger(['servPId', 'departmentId', 'servGroupId'])
        }
    }, [mode, form])

    // Queries
    const { data: serviceTypeOptions } = useQuery({
        queryKey: ['customer-service-type'],
        queryFn: () => customerServiceTypeApi.getAll({ isActived: 1 }),
        select: (data) => data.map((item) => ({ value: item.id, label: item.stName }))
    })

    // const { data: serviceOptions } = useQuery({
    //     queryKey: ['customer-service'],
    //     queryFn: () => customerServiceCatalogApi.getAll({ isActived: 1 }),
    //     select: (data) => data.map((item) => ({ value: item.id, label: item.servName }))
    // })

    const mapCompanyDepartments = (data: any): HierarchicalOption[] => {
        const items = Array.isArray(data) ? data : data?.items || []
        return items.map((item: any) => {
            const children = item?.departmentInfo?.children || item?.departmentInfo?.childrens || item?.children || []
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

    const { data: serviceGroupOptions } = useQuery({
        queryKey: ['service-group-options'],
        queryFn: () => customerServiceCatalogApi.getAllServiceGroup(),
        select: (data) => data.map((item) => ({ value: item.id, label: item.sgName }))
    })

    const { data: taxOption } = useQuery({
        queryKey: ['tax-options'],
        queryFn: () => customerServiceCatalogApi.getAllTax(),
        select: (data) => data.map((item) => ({ value: item.id, label: `${item.taxName} (${item.taxValue}%)` }))
    })

    const serviceRadioOptions = useMemo(
        () => [
            { value: '1', label: t('Thêm danh mục') },
            { value: '2', label: t('Thêm chỉ tiêu') },
            { value: '3', label: t('Thêm nhóm chỉ tiêu (combo)') }
        ],
        [t]
    )

    const onSubmit = (data: any) => {
        console.log('Submitted data:', data)

        onSuccess?.({
            ...data,
            servModeId: Number(data.isHasPageId),
            srtdMethod: toBrString(data.srtdMethod),
            srtdUnit: toBrString(data.srtdUnit),
            srtdLodValue: toBrString(data.srtdLodValue),
            servHplc: !!data.servHplc,
            servGcFid: !!data.servGcFid,
            servGcMs: !!data.servGcMs
        })
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: form.handleSubmit(onSubmit)
    })

    return (
        <WrapDialogForm
            open={openAddAll}
            setOpen={setOpenAddAll}
            titleKey={mode === 1 ? t('Thêm mới danh mục') : mode === 2 ? t('Thêm mới chỉ tiêu') : t('Thêm mới nhóm chỉ tiêu')}
            descriptionKey={t('Nhập thông tin chi tiết')}
        >
            <form onSubmit={form.handleSubmit(onSubmit)} ref={formRef}>
                <div className='grid gap-3'>
                    <div>
                        <CustomRadioGroupV2 name='isHasPageId' control={form.control} options={serviceRadioOptions} />
                    </div>

                    <div>
                        <CustomLabel className='text-sm mb-1' required>
                            <LangText langKey='Tên chỉ tiêu' />
                        </CustomLabel>
                        <CustomInput
                            name='servName'
                            placeholder={t('Nhập tên chỉ tiêu')}
                            register={form.register}
                            errors={form.formState.errors}
                        />
                    </div>
                    <div>
                        <CustomLabel className='text-sm mb-1'>
                            <LangText langKey='Phương pháp' />
                        </CustomLabel>
                        <Controller
                            control={form.control}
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
                                control={form.control}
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
                                control={form.control}
                                name='srtdLodValue'
                                render={({ field }) => (
                                    <ChipInputField
                                        value={field.value}
                                        onChange={field.onChange}
                                        placeholder={t('Nhập LOD, nhấn Enter để thêm')}
                                    />
                                )}
                            />
                        </div>
                    </div>
                    {mode === 2 && (
                        <div className='flex items-start justify-between gap-3 w-full'>
                            <CustomLabel className='text-sm mt-0.5 min-w-[110px]'>Thống kê theo</CustomLabel>
                            <div className='flex items-center gap-4 flex-wrap justify-end flex-1'>
                                <Controller
                                    control={form.control}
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
                                    control={form.control}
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
                                    control={form.control}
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
                    )}

                    {mode === 1 && (
                        <div>
                            <CustomLabel className='text-sm mb-1' required>
                                <LangText langKey='Phân loại chỉ tiêu' />
                            </CustomLabel>
                            <CustomDropdownInput
                                placeholder='Chọn phân loại chỉ tiêu'
                                control={form.control}
                                options={serviceTypeOptions ?? []}
                                name='servTypeId'
                                errors={form.formState.errors}
                            />
                        </div>
                    )}

                    {mode === 2 && (
                        <>
                            <div>
                                <CustomLabel className='text-sm mb-1' required>
                                    <LangText langKey='Phân loại chỉ tiêu' />
                                </CustomLabel>
                                <CustomDropdownInput
                                    placeholder='Chọn phân loại chỉ tiêu'
                                    control={form.control}
                                    options={serviceTypeOptions ?? []}
                                    name='servTypeId'
                                    errors={form.formState.errors}
                                />
                            </div>
                            <div>
                                <CustomLabel className='text-sm mb-1' required>
                                    <LangText langKey='Phòng ban' />
                                </CustomLabel>
                                <CustomHierarchicalDropdown
                                    placeholder='Chọn phòng ban'
                                    control={form.control}
                                    options={departmentOptions ?? []}
                                    name='departmentId'
                                    errors={form.formState.errors}
                                />
                            </div>
                            <div>
                                <CustomLabel className='text-sm mb-1' required>
                                    <LangText langKey='Nhóm dịch vụ' />
                                </CustomLabel>
                                <CustomDropdownInput
                                    placeholder='Chọn nhóm dịch vụ'
                                    control={form.control}
                                    options={serviceGroupOptions ?? []}
                                    name='servGroupId'
                                    errors={form.formState.errors}
                                />
                            </div>

                            <div className='grid grid-cols-2 gap-3'>
                                <div>
                                    <CustomLabel className='text-sm mb-1' required>
                                        <LangText langKey='Giá tiền' />
                                    </CustomLabel>
                                    <CustomInputPrice
                                        name='servPrice'
                                        placeholder='Nhập giá tiền'
                                        register={form.register}
                                        setValue={form.setValue}
                                        errors={form.formState.errors}
                                    />
                                </div>
                                <div>
                                    <CustomLabel className='text-sm mb-1' required>
                                        <LangText langKey='Loại thuế' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        placeholder='Chọn loại thuế'
                                        control={form.control}
                                        options={taxOption ?? []}
                                        name='taxId'
                                        errors={form.formState.errors}
                                    />
                                </div>
                            </div>

                            {/* Nếu muốn bật servPId thì uncomment */}
                            {/* <div>
                    <CustomLabel ...>Chọn chỉ tiêu</CustomLabel>
                    <CustomDropdownInput name='servPId' options={serviceOptions ?? []} ... />
                </div> */}
                        </>
                    )}

                    {mode === 3 && (
                        <>
                            <div>
                                <CustomLabel className='text-sm mb-1' required>
                                    <LangText langKey='Phân loại chỉ tiêu' />
                                </CustomLabel>
                                <CustomDropdownInput
                                    placeholder='Chọn phân loại chỉ tiêu'
                                    control={form.control}
                                    options={serviceTypeOptions ?? []}
                                    name='servTypeId'
                                    errors={form.formState.errors}
                                />
                            </div>
                            <div className='grid grid-cols-2 gap-3'>
                                <div>
                                    <CustomLabel className='text-sm mb-1' required>
                                        <LangText langKey='Giá tiền' />
                                    </CustomLabel>
                                    <CustomInputPrice
                                        name='servPrice'
                                        placeholder='Nhập giá tiền'
                                        register={form.register}
                                        setValue={form.setValue}
                                        errors={form.formState.errors}
                                    />
                                </div>
                                <div>
                                    <CustomLabel className='text-sm mb-1' required>
                                        <LangText langKey='Loại thuế' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        placeholder='Chọn loại thuế'
                                        control={form.control}
                                        options={taxOption ?? []}
                                        name='taxId'
                                        errors={form.formState.errors}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 1 && (
                        <div>
                            <CustomLabel className='text-sm mb-1' required>
                                <LangText langKey='Loại thuế' />
                            </CustomLabel>
                            <CustomDropdownInput
                                placeholder='Chọn loại thuế'
                                control={form.control}
                                options={taxOption ?? []}
                                name='taxId'
                                errors={form.formState.errors}
                            />
                        </div>
                    )}
                </div>
                <DialogFooterForm />
            </form>
        </WrapDialogForm>
    )
}
