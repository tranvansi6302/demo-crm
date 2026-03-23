import React, { useCallback, useEffect, useRef, useState } from 'react'
import PricingItem from '../_components/pricing-item'
import type {
    CusServiceCatalogResType,
    KeyPricingPlanType,
    PricingType
} from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.type'
import { FormProvider, useForm } from 'react-hook-form'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { zodResolver } from '@hookform/resolvers/zod'
import { mapServiceTree } from '../pricing-util'
import { cusServicePricingSchema, type CusServicePricingFormData, type CusServicePricingReq } from '../cr-sercive-pricing-form.schema'
import CusServicePricingForm from '../pricing-form'
import { useMutation, useQuery } from '@tanstack/react-query'
import { customerServicesPricingApi } from '../cr-service-pricing.api'
import { queryClient } from '~/config/query-client.config'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { SearchIcon } from 'lucide-react'
import { Input } from '~/shadcn/input'
import { CusSelectDropdown } from '~/components/customs/cus-select/cus-select'

import { customerServiceTypeApi } from '~/features/customers/defines/cr-service-type/cr-service-type.api'

interface ServiceListProps {
    services: CusServiceCatalogResType[]
}

const UpdatePricingList: React.FC<ServiceListProps> = ({ services }) => {
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const serviceTypePagams = searchParams.get('serviceType')

    const [data, setData] = useState<PricingType[]>([])
    const form = useForm({
        resolver: zodResolver(cusServicePricingSchema),
        mode: 'onChange'
    })
    const { id } = useParams()
    const formRef = useRef<HTMLFormElement>(null)

    useEffect(() => {
        if (services && services.length > 0) {
            const mapList = mapServiceTree(services)
            setData(mapList)
        } else {
            setData([])
        }
    }, [services])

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

    const { data: pricing } = useQuery({
        queryKey: ['customer-service-pricing-detail', id],
        queryFn: () => customerServicesPricingApi.getById(Number(id)),
        enabled: !!id
    })

    useEffect(() => {
        if (pricing) {
            form.setValue('spApplyDate', pricing.spApplyDate)
            form.setValue('spName', pricing.spName)
            form.setValue('isActived', pricing?.isActived == 1 ? true : false)
        }
    }, [pricing])

    const updateMutation = useMutation({
        mutationFn: (data: { id: number; data: CusServicePricingReq }) =>
            customerServicesPricingApi.update(data.id, data.data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customer-service-pricing'] })
            toastSuccess({ keyLang: 'Cập nhật bảng giá thành công' })
            navigate('/defines/pricing-catalog')
        },
        onError: () => {
            toastError({ keyLang: 'Cập nhật bảng giá thất bại' })
        }
    })

    const { data: serviceTypeOptions } = useQuery({
        queryKey: ['service-catalog-type'],
        queryFn: () =>
            customerServiceTypeApi.getAll({
                isActived: 1
            }),
        select: (data) => [...data.map((item) => ({ id: item.id, name: item.stName }))]
    })

    const onSubmit = (dataForm: CusServicePricingFormData) => {
        const finalData = {
            ...dataForm,
            isActived: dataForm.isActived ? 1 : 0
        }

        updateMutation.mutate({
            data: finalData,
            id: Number(pricing?.id) as number
        })
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => navigate('/defines/pricing-catalog'),
        onSubmitShortcut: form.handleSubmit(onSubmit)
    })

    const handleUpdateValue = useCallback((id: number, newValue: number, keyObj: KeyPricingPlanType) => {
        console.log('Update:', { id, newValue, keyObj })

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

                        <div className='flex items-center gap-3 pr-3'>
                            <p className='text-foreground h-10 text-left align-middle whitespace-nowrap flex items-center text-sm w-[100px]'>
                                Đơn vị
                            </p>
                            <p className='text-foreground h-10 text-left align-middle whitespace-nowrap flex items-center text-sm w-[120px]'>
                                Giá
                            </p>
                            <p className='text-foreground h-10 text-left align-middle whitespace-nowrap flex items-center text-sm w-[102px]'>
                                Thao tác
                            </p>
                        </div>
                    </div>
                    <div className=''>
                        {data.length === 0 ? (
                            <p className='p-4 text-center text-gray-500'>Không có dữ liệu dịch vụ nào để hiển thị.</p>
                        ) : (
                            data.map((service) => (
                                <PricingItem
                                    isUpdateMode={true}
                                    pricingId={pricing?.id as number}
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

export default UpdatePricingList
