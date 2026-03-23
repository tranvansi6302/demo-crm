import { defineUnitApi } from '~/features/defines/df-unit/df-unit.api'
import PriceCol from '../price-col'
import { ColSelect } from '../select-col'
import { useMutation, useQuery } from '@tanstack/react-query'
import { CustomButton } from '~/components/customs/cus-button'
import { customerServicesPricingApi } from '../../cr-service-pricing.api'
import { queryClient } from '~/config/query-client.config'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useState } from 'react'
import { useAuthStore } from '~/stores/auth.store'

function AddPricingDetail({
    unitId,
    spdetailPid,
    spId,
    servicesId,
    onClose,
    initPricing
}: {
    unitId: number
    spdetailPid: number
    spId: number
    servicesId: number
    initPricing: number
    onClose: () => void
}) {
    const { info } = useAuthStore()
    const [selectedUnitId, setSelectedUnitId] = useState<number>(unitId)
    const [price, setPrice] = useState<number>(initPricing ?? 0)

    const { data: untiOpton } = useQuery({
        queryKey: ['unit-options'],
        queryFn: () =>
            defineUnitApi.getAll({
                isActived: 1
            }),
        select: (data) => [...data.map((item) => ({ id: item.id, name: item.untName }))]
    })

    const mutation = useMutation({
        mutationFn: (payload: any) => {
            return customerServicesPricingApi.createPricingDetail(payload)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-pricing-aplly'] })
            toastSuccess({ keyLang: 'Cập nhật thông tin thành công' })
            onClose()
        },
        onError: () => {
            toastError({ keyLang: 'Cập nhật thông tin thất bại' })
        }
    })

    const handleSave = () => {
        if (!selectedUnitId || selectedUnitId === 0) {
            toastError({
                keyLang: 'Vui lòng chọn đơn vị!'
            })
            return
        }

        if (price <= 0) {
            toastError({
                keyLang: 'Vui lòng nhập giá lớn hơn 0!'
            })
            return
        }

        mutation.mutate({
            unitId: selectedUnitId,
            price: price,
            spdetailPid: spdetailPid,
            spdetailEmployeeId: info.employeeId,
            spId: spId,
            servicesId: servicesId
        })
    }

    return (
        <div className='rounded flex items-center gap-3 justify-end'>
            <div className='flex items-center gap-3'>
                <ColSelect
                    allLabel='Tất cả đơn vị'
                    defaultLabel='Đơn vị'
                    selectedValue={selectedUnitId ?? 0}
                    options={untiOpton ?? []}
                    onChange={(val: number) => setSelectedUnitId(val)}
                />
                <PriceCol onChange={(val: number) => setPrice(val)} initialPrice={initPricing ?? 0} />
            </div>

            <div className='flex items-center gap-2'>
                <CustomButton size={'sm'} color={'error'} mode={'soft'} type='button' onClick={onClose} className='h-6'>
                    Hủy
                </CustomButton>
                <CustomButton
                    size={'sm'}
                    color={'primary'}
                    type='button'
                    isLoading={mutation.isPending}
                    onClick={handleSave}
                    className='h-6'
                >
                    Lưu
                </CustomButton>
            </div>
        </div>
    )
}

export default AddPricingDetail
