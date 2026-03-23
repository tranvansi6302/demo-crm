import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import type { CusServiceCatalogReqType } from '../cr-service-catalog.type'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { customerServiceTypeApi } from '../../cr-service-type/cr-service-type.api'
import { cusServiceCatalgAddSchema } from '../cr-service-catalog.schema'
import { CustomHierarchicalDropdown, type HierarchicalOption } from '~/components/customs/cus-hierarchical-dropdown'
import { customerServiceCatalogApi } from '../cr-service-catalog.api'
import { CustomInputPrice } from '~/components/customs/cus-input-price/cus-input-price'
import { companyDepartmentApi } from '~/features/category/cate-company/company-department.api'
import { useAuthStore } from '~/stores/auth.store'

interface GroupFormProps {
    onSuccess: (data: CusServiceCatalogReqType) => void
    type: 'child' | 'group' | 'cate'
}

const SERV_MODE_MAP: Record<string, number> = {
    cate: 1,
    child: 2,
    group: 3
}

export default function CusServiceCatalogAdd({ onSuccess, type }: GroupFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const isMode = type

    const formData = useForm({
        mode: 'onChange',
        resolver: zodResolver(cusServiceCatalgAddSchema(isMode)),
        defaultValues: {
            servName: '',
            servPId: 0,
            servTypeId: 0
        }
    })

    const { data: serviceTypeOptions } = useQuery({
        queryKey: ['customer-service-type'],
        queryFn: () =>
            customerServiceTypeApi.getAll({
                isActived: 1
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.stName }))]
    })

    const { data: taxOption } = useQuery({
        queryKey: ['tax-options'],
        queryFn: () => customerServiceCatalogApi.getAllTax(),
        select: (data) => [...data.map((item) => ({ value: item.id, label: `${item.taxName} (${item.taxValue}%)` }))]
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

    const onSubmit = (data: CusServiceCatalogReqType) => {
        console.log('data', data)
        onSuccess({
            ...data,
            servModeId: SERV_MODE_MAP[isMode],
            servPrice: isMode !== 'cate' ? Number(String(data.servPrice).replace(/\./g, '')) : undefined,
            isActived: 1
        })
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    console.log('isMode', isMode)

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey={isMode ? 'Tên dịch vụ' : 'Tên nhóm dịch vụ'} />
                    </CustomLabel>
                    <CustomInput
                        name='servName'
                        placeholder={t(isMode ? 'Nhập tên dịch vụ' : 'Nhập tên nhóm dịch vụ')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                {isMode === 'cate' && (
                    <div className=''>
                        <CustomLabel className='text-sm mb-1' required>
                            <LangText langKey='Phân nhóm' />
                        </CustomLabel>
                        <CustomDropdownInput
                            placeholder='Chọn phân nhóm dịch vụ'
                            control={formData.control}
                            options={serviceTypeOptions ?? []}
                            name='servTypeId'
                            errors={formData.formState.errors}
                        />
                    </div>
                )}

                {isMode === 'group' && (
                    <>
                        <div className=''>
                            <CustomLabel className='text-sm mb-1' required>
                                <LangText langKey='Phân nhóm' />
                            </CustomLabel>
                            <CustomDropdownInput
                                placeholder='Chọn phân nhóm dịch vụ'
                                control={formData.control}
                                options={serviceTypeOptions ?? []}
                                name='servTypeId'
                                errors={formData.formState.errors}
                            />
                        </div>

                        <div className=''>
                            <CustomLabel className='text-sm mb-1' required>
                                <LangText langKey='Giá tiền combo' />
                            </CustomLabel>

                            <CustomInputPrice
                                name='servPrice'
                                placeholder='Nhập giá tiền combo'
                                register={formData.register}
                                setValue={formData.setValue}
                                errors={formData.formState.errors}
                            />
                        </div>
                    </>
                )}

                {isMode === 'child' && (
                    <>
                        <div className=''>
                            <CustomLabel className='text-sm mb-1' required>
                                <LangText langKey='Phân nhóm' />
                            </CustomLabel>
                            <CustomDropdownInput
                                placeholder='Chọn phân nhóm dịch vụ'
                                control={formData.control}
                                options={serviceTypeOptions ?? []}
                                name='servTypeId'
                                errors={formData.formState.errors}
                            />
                        </div>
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
            </div>
            <DialogFooterForm />
        </form>
    )
}
