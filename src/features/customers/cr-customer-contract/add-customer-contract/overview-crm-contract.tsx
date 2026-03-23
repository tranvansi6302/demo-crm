import { useQuery } from '@tanstack/react-query'
import { useFormContext } from 'react-hook-form'
import { DatepickerInput } from '~/components/customs/cus-datepicker'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { cn } from '~/utils/cns'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import { FileToBase64Input } from '~/components/customs/cus-input-upload/cus-input-upload'
import { employeeApi } from '~/features/hrm/employees/employee.api'
import { useAuthStore } from '~/stores/auth.store'
import { supplierApi } from '~/features/supplier/supplier.api'

export default function OverviewCustomerContract() {
    const t = useTrans()
    const {
        control,
        register,
        formState: { errors }
    } = useFormContext()

    // const { data: contractTypeOptions } = useQuery({
    //     queryKey: ['contract-type-options'],
    //     queryFn: () =>
    //         customerContractsTypeApi.getAll({
    //             isActived: 1
    //         }),
    //     select: (data) => [...data.map((item) => ({ value: item.id, label: item.name ?? '--' }))]
    // })

    // const { data: customerOptions } = useQuery({
    //     queryKey: ['customer-options'],
    //     queryFn: () =>
    //         customerCatalogApi.getAllActived({
    //             isActived: 1
    //         }),
    //     select: (data) => [
    //         ...data.map((item) => ({
    //             value: item.id,
    //             label: [item?.firstName, item?.lastName].filter(Boolean).join(' ').trim() ?? '--'
    //         }))
    //     ]
    // })

    const { data: supplierOptions } = useQuery({
        queryKey: ['supplier-options'],
        queryFn: () =>
            supplierApi.getAll({
                isActived: 1
            }),
        select: (data) => [
            ...data.map((item) => ({
                value: item.id,
                label: item?.name as string
            }))
        ]
    })

    const { info } = useAuthStore()
    const { data: employeeOptions } = useQuery({
        queryKey: ['employee-options'],
        queryFn: () =>
            employeeApi.getAll({
                companyId: info?.companyId || 0,
                isActived: 1,
                pageNumber: 1,
                pageSize: 1000
            }),
        select: (data) =>
            data.items.map((item) => ({
                value: item.id,
                label: [item?.empFirstName, item?.empLastName].filter(Boolean).join(' ').trim() ?? '--'
            }))
    })

    const payMethodOptions = [
        { value: 1, label: 'Tiền mặt' },
        { value: 2, label: 'Chuyển khoản' }
    ]

    return (
        <div>
            <div id='section-contact' className={cn('w-full scroll-mt-20 bg-white rounded p-6 transition-all duration-500')}>
                <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                    <LangText langKey='Thông tin hợp đồng' />
                </h2>

                <div className='grid grid-cols-2 gap-y-4 gap-x-10'>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]' required>
                            <LangText langKey='Tên hợp đồng' />
                        </CustomLabel>
                        <CustomInput name='title' register={register} errors={errors} placeholder={t('Nhập tên hợp đồng')} />
                    </div>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]' required>
                            <LangText langKey='Số hợp đồng' />
                        </CustomLabel>
                        <CustomInput
                            name='contractNumber'
                            register={register}
                            errors={errors}
                            placeholder={t('Nhập số hợp đồng')}
                        />
                    </div>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]' required>
                            <LangText langKey='Ngày ký' />
                        </CustomLabel>
                        <DatepickerInput control={control} name='startDate' placeholder={t('Nhập ngày ký')} errors={errors} />
                    </div>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]' required>
                            <LangText langKey='Hạn thanh toán' />
                        </CustomLabel>
                        <DatepickerInput
                            control={control}
                            name='endDate'
                            placeholder={t('Nhập hạn thanh toán')}
                            errors={errors}
                        />
                    </div>

                    {/* <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]' required>
                            <LangText langKey='Loại hợp đồng' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='contractsTypeId'
                            placeholder={t('Chọn loại hợp đồng')}
                            options={contractTypeOptions ?? []}
                            errors={errors}
                        />
                    </div> */}

                    {/* <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]' required>
                            <LangText langKey='Khách hàng' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='customerId'
                            placeholder={t('Chọn khách hàng')}
                            options={customerOptions ?? []}
                            errors={errors}
                        />
                    </div> */}

                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]' required>
                            <LangText langKey='Nhà cung cấp' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='supplierId'
                            placeholder={t('Chọn nhà cung cấp')}
                            options={supplierOptions ?? []}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start col-span-2'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='Ghi chú' />
                        </CustomLabel>
                        <CustomTextarea name='notes' register={register} errors={errors} placeholder={t('Nhập ghi chú')} />
                    </div>

                    <div className='col-span-2 grid grid-cols-2 gap-y-4 gap-x-10 border-t border-dashed mt-4 pt-6'>
                        {/* Bổ sung các trường mới liên quan đến thanh toán và hóa đơn */}
                        <div className='flex gap-3 items-start'>
                            <CustomLabel className='whitespace-nowrap w-[130px]'>
                                <LangText langKey='Người phụ trách' />
                            </CustomLabel>
                            <CustomDropdownInput
                                control={control}
                                name='employeeId'
                                placeholder={t('Chọn người phụ trách')}
                                options={employeeOptions ?? []}
                                errors={errors}
                            />
                        </div>
                        <div className='flex gap-3 items-start'>
                            <CustomLabel className='whitespace-nowrap w-[130px]'>
                                <LangText langKey='Hình thức thanh toán' />
                            </CustomLabel>
                            <CustomDropdownInput
                                control={control}
                                name='payMedId'
                                placeholder={t('Chọn hình thức thanh toán')}
                                options={payMethodOptions}
                                errors={errors}
                            />
                        </div>
                        <div className='flex gap-3 items-start'>
                            <CustomLabel className='whitespace-nowrap w-[130px]'>
                                <LangText langKey='Thanh toán đợt' />
                            </CustomLabel>
                            <CustomInput
                                type='number'
                                name='ctPaymentPhase'
                                register={register}
                                errors={errors}
                                placeholder={t('Nhập đợt thanh toán')}
                            />
                        </div>
                        <div className='flex gap-3 items-start'>
                            <CustomLabel className='whitespace-nowrap w-[130px]'>
                                <LangText langKey='Số tiền thanh toán' />
                            </CustomLabel>
                            <CustomInput
                                type='number'
                                name='ctPaymentAmount'
                                register={register}
                                errors={errors}
                                placeholder={t('Nhập số tiền')}
                            />
                        </div>
                        <div className='flex gap-3 items-start'>
                            <CustomLabel className='whitespace-nowrap w-[130px]'>
                                <LangText langKey='Ngày thanh toán TT' />
                            </CustomLabel>
                            <DatepickerInput
                                control={control}
                                name='ctActualPaymentDate'
                                placeholder={t('Nhập ngày thanh toán thực tế')}
                                errors={errors}
                            />
                        </div>
                        <div className='flex gap-3 items-start'>
                            <CustomLabel className='whitespace-nowrap w-[130px]'>
                                <LangText langKey='Số hóa đơn' />
                            </CustomLabel>
                            <CustomInput
                                name='ctInvoiceNumber'
                                register={register}
                                errors={errors}
                                placeholder={t('Nhập số hóa đơn')}
                            />
                        </div>
                        <div className='flex gap-3 items-start'>
                            <CustomLabel className='whitespace-nowrap w-[130px]'>
                                <LangText langKey='Ngày hóa đơn' />
                            </CustomLabel>
                            <DatepickerInput
                                control={control}
                                name='ctInvoiceDate'
                                placeholder={t('Nhập ngày hóa đơn')}
                                errors={errors}
                            />
                        </div>
                    </div>

                    <div className='col-span-2'>
                        <div className='border-t border-dashed mt-4 pt-4'>
                            <FileToBase64Input
                                name='attachmentUrlBase64'
                                control={control}
                                label='Tài liệu đính kèm'
                                accept='.pdf,.doc,.docx' // Giới hạn chỉ định dạng PDF và Word
                                maxSizeMB={1.5} // Giới hạn kích thước tối đa 1.5MB
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
