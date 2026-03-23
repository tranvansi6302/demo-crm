import React, { useCallback, useEffect, useRef, useState } from 'react'
import PricingItem from '../_components/pricing-item'
import type {
    CusServiceCatalogResType,
    KeyPricingPlanType,
    PricingType
} from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.type'
import { FormProvider, useForm } from 'react-hook-form'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { useAuthStore } from '~/stores/auth.store'
import { zodResolver } from '@hookform/resolvers/zod'
import { getSelectedServices, mapServiceTree } from '../pricing-util'
import { cusServicePricingSchema, type CusServicePricingFormData } from '../cr-sercive-pricing-form.schema'
import CusServicePricingForm from '../pricing-form'
import { useMutation, useQuery } from '@tanstack/react-query'
import { customerServicesPricingApi } from '../cr-service-pricing.api'
import { queryClient } from '~/config/query-client.config'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { customerServiceTypeApi } from '~/features/customers/defines/cr-service-type/cr-service-type.api'
import { CusSelectDropdown } from '~/components/customs/cus-select/cus-select'
import { SearchIcon } from 'lucide-react'
import { Input } from '~/shadcn/input'

interface ServiceListProps {
    services: CusServiceCatalogResType[]
}

const AddPricingList: React.FC<ServiceListProps> = ({ services }) => {
    const navigate = useNavigate()

    const [searchParams, setSearchParams] = useSearchParams()
    const serviceTypePagams = searchParams.get('serviceType')
    const [data, setData] = useState<PricingType[]>([])
    const { info } = useAuthStore()
    const form = useForm({
        resolver: zodResolver(cusServicePricingSchema),
        mode: 'onChange'
    })

    const formRef = useRef<HTMLFormElement>(null)

    useEffect(() => {
        if (services && services.length > 0) {
            const mapList = mapServiceTree(services)
            setData(mapList)
        } else {
            setData([])
        }
    }, [services])

    const createMutation = useMutation({
        mutationFn: customerServicesPricingApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-catalog'] })
            toastSuccess({ keyLang: 'Thêm bảng giá thành công' })
            navigate('/defines/pricing-catalog')
        },
        onError: () => {
            toastError({ keyLang: 'Thêm bảng giá thất bại' })
        }
    })

    const handleFilterChange = useCallback(
        (key: string, value?: string) => {
            setSearchParams((prev) => {
                if (value) {
                    prev.set(key, value)
                } else {
                    prev.delete(key)
                }
                return prev
            })
        },
        [setSearchParams]
    )

    const { data: serviceTypeOptions } = useQuery({
        queryKey: ['service-catalog-type'],
        queryFn: () =>
            customerServiceTypeApi.getAll({
                isActived: 1
            }),
        select: (data) => [...data.map((item) => ({ id: item.id, name: item.stName }))]
    })

    const onSubmit = async (dataForm: CusServicePricingFormData) => {
        const val = getSelectedServices(data)

        const finalData = {
            ...dataForm,
            spEmployeeId: info.employeeId,
            companyId: info.companyId,
            isActived: dataForm.isActived ? 1 : 0,
            servicesPricingDetails: val
        }
        createMutation.mutate(finalData)
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => {},
        onSubmitShortcut: form.handleSubmit(onSubmit)
    })

    const handleUpdateValue = useCallback((id: number, newValue: number, keyObj: KeyPricingPlanType) => {
        const updateRecursive = (items: PricingType[]): PricingType[] => {
            return items.map((item) => {
                if (item.id === id) {
                    return {
                        ...item,
                        [keyObj]: newValue
                    }
                }

                if (item.servCatalogChildren && item.servCatalogChildren.length > 0) {
                    return {
                        ...item,
                        servCatalogChildren: updateRecursive(item.servCatalogChildren)
                    }
                }

                return item
            })
        }

        setData((prev) => updateRecursive(prev))
    }, [])

    return (
        <FormProvider {...form}>
            <form className='mt-3' id='add-pricing-form' onSubmit={form.handleSubmit(onSubmit)} ref={formRef}>
                <CusServicePricingForm />

                <div className='flex gap-2 p-3 bg-white'>
                    <div className='relative w-full max-w-xs'>
                        <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                        <Input placeholder={'Tìm kiếm dịch vụ..'} className='pl-9 bg-white h-8 rounded' />
                    </div>
                    <CusSelectDropdown
                        allLabel='Tất cả phân loại'
                        defaultLabel='Phân loại'
                        options={serviceTypeOptions ?? []}
                        paramKey='serviceType'
                        selectedValue={serviceTypePagams || undefined}
                        onChange={handleFilterChange}
                    />
                </div>
                <div className=' bg-white rounded   min-h-screen'>
                    <div className='flex items-center justify-between bg-[#F9F9F9] border-t border-gray-200 border-b'>
                        <p className='text-foreground h-10 px-2 text-left align-middle whitespace-nowrap flex items-center text-sm '>
                            Nhóm chỉ tiêu / chỉ tiêu
                        </p>

                        <div className='flex items-center gap-3 pr-4'>
                            <p className='text-foreground h-10 text-left align-middle whitespace-nowrap flex items-center text-sm w-[100px]'>
                                Đơn vị
                            </p>
                            <p className='text-foreground h-10 text-left align-middle whitespace-nowrap flex items-center text-sm w-[120px]'>
                                Giá
                            </p>
                        </div>
                    </div>
                    <div className=''>
                        {data.length === 0 ? (
                            <p className='p-4 text-center text-gray-500'>Không có dữ liệu chỉ tiêu nào để hiển thị.</p>
                        ) : (
                            data.map((service) => (
                                <PricingItem
                                    isUpdateMode={false}
                                    onUpdateValue={handleUpdateValue}
                                    key={service.servCode}
                                    service={service}
                                    level={0}
                                />
                            ))
                        )}
                    </div>
                </div>
            </form>
        </FormProvider>
    )
}

export default AddPricingList
