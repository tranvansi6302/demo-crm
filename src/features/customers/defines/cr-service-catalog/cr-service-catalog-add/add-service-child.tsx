import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import LangText from '~/components/lang-text'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import type { CusServiceCatalogReqType } from '../cr-service-catalog.type'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { addServiceChildFormSchema } from '../cr-service-catalog.schema'
import { CustomHierarchicalDropdown, type HierarchicalOption } from '~/components/customs/cus-hierarchical-dropdown'
import { customerServiceCatalogApi } from '../cr-service-catalog.api'
import { CustomInputPrice } from '~/components/customs/cus-input-price/cus-input-price'
import { companyDepartmentApi } from '~/features/category/cate-company/company-department.api'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { queryClient } from '~/config/query-client.config'
import { useAuthStore } from '~/stores/auth.store'

interface GroupFormProps {
    parentModeId: number
    servicePId: number
    servicePTaxId: number
    onClose: () => void
}

export default function CusServiceCatalogAddChildForm({ parentModeId, servicePId, servicePTaxId, onClose }: GroupFormProps) {
    const formRef = useRef<HTMLFormElement>(null)

    console.log('parentModeId', parentModeId)

    const formData = useForm({
        mode: 'onChange',
        resolver: zodResolver(addServiceChildFormSchema(parentModeId)),
        defaultValues: {
            servName: '',
            departmentId: undefined,
            servPrice: undefined,
            taxId: undefined,
            servModeId: undefined
        }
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
        select: (data: any) => {
            console.log('companyDepartmentData', data)
            return mapCompanyDepartments(data)
        },
        enabled: !!info?.companyId
    })

    console.log('Gen', mapCompanyDepartments)

    const createMutation = useMutation({
        mutationFn: customerServiceCatalogApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-catalog'] })
            toastSuccess({ keyLang: 'Thêm mới thành công' })
            // updatePriceMutatio.mutate({
            //     id: service.id,
            //     data: {
            //         servPrice: 0,
            //         departmentId: 0
            //     }
            // })
            onClose()
        },
        onError: () => toastError({ keyLang: 'Thêm mới thất bại' })
    })

    const { data: taxOption } = useQuery({
        queryKey: ['tax-options'],
        queryFn: () => customerServiceCatalogApi.getAllTax(),
        select: (data) => [...data.map((item) => ({ value: item.id, label: `${item.taxName} (${item.taxValue}%)` }))]
    })

    const { data: serviceGroupOptions } = useQuery({
        queryKey: ['service-group-options'],
        queryFn: () => customerServiceCatalogApi.getAllServiceGroup(),
        select: (data) => data.map((item) => ({ value: item.id, label: item.sgName }))
    })

    useEffect(() => {
        formData.reset()
    }, [parentModeId])

    const onSubmit = async (data: CusServiceCatalogReqType) => {
        const isValid = await formData.trigger() // ← Thêm dòng này

        if (!isValid) {
            console.log('Validation failed', formData.formState.errors)
            return // Không submit nếu có lỗi
        }
        console.log('data', data)

        createMutation.mutate({
            ...data,
            servPid: servicePId,
            taxId: servicePTaxId,
            servModeId: parentModeId === 3 ? 3 : data.servModeId,
            servPrice: parentModeId !== 3 ? Number(String(data.servPrice).replace(/\./g, '')) : undefined,
            isActived: 1
        })
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    console.log('errors', formData.formState.errors)

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey={'Tên chỉ tiêu'} />
                    </CustomLabel>
                    <CustomInput
                        name='servName'
                        placeholder={'Nhập tên chỉ tiêu'}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>

                {parentModeId === 3 && (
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
                                <LangText langKey='Nhóm dịch vụ' />
                            </CustomLabel>
                            <CustomDropdownInput
                                placeholder='Chọn nhóm dịch vụ'
                                control={formData.control}
                                options={serviceGroupOptions ?? []}
                                name='servGroupId'
                                errors={formData.formState.errors}
                            />
                        </div>
                    </>
                )}

                {parentModeId !== 3 && (
                    <>
                        <div className=''>
                            <CustomLabel className='text-sm mb-1' required>
                                <LangText langKey='Dạng chỉ tiêu' />
                            </CustomLabel>
                            <CustomDropdownInput
                                placeholder='Chọn dạng chỉ tiêu'
                                control={formData.control}
                                options={[
                                    {
                                        label: 'Danh mục',
                                        value: 1
                                    },
                                    {
                                        label: 'Chỉ tiêu đơn',
                                        value: 2
                                    },
                                    {
                                        label: 'Nhóm chỉ tiêu (combo)',
                                        value: 3
                                    }
                                ]}
                                name='servModeId'
                                errors={formData.formState.errors}
                            />
                        </div>

                        {formData.watch('servModeId') == 2 && (
                            <>
                                <div className=''>
                                    <CustomLabel className='text-sm mb-1' required>
                                        <LangText langKey='Chọn nhóm dịch vụ' />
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
                                        <LangText langKey='Nhóm dịch vụ' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        placeholder='Chọn nhóm dịch vụ'
                                        control={formData.control}
                                        options={serviceGroupOptions ?? []}
                                        name='servGroupId'
                                        errors={formData.formState.errors}
                                    />
                                </div>
                            </>
                        )}

                        {formData.watch('servModeId') !== 1 && (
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
                        )}

                        <div className=''>
                            <CustomLabel className='text-sm mb-1' required>
                                <LangText langKey='Loại thuế' />
                            </CustomLabel>
                            <CustomDropdownInput
                                placeholder='Chọn loại thuế'
                                control={formData.control}
                                options={taxOption ?? []}
                                name='taxId'
                                errors={formData.formState.errors}
                            />
                        </div>
                    </>
                )}
            </div>
            <DialogFooterForm />
        </form>
    )
}
