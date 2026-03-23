import { useFormContext } from 'react-hook-form'
import { DatepickerInput } from '~/components/customs/cus-datepicker'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import LangText from '~/components/lang-text'
import { formatDate } from '~/utils/format'

interface FormReceiptProps {
    isView?: boolean
}

// Component hiển thị mã phiếu cố định với dropdown chọn suffix
// Phần ký hiệu "/" + dropdown cố định ~92px, ô mã gốc dùng phần còn lại (trừ ra) để tránh đè lên cột bên cạnh
const SrCodeWithSuffix = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
    // Tách baseCode và suffix từ value (ví dụ: "2501001/KG")
    const parts = value?.split('/') || []
    const baseCode = parts[0] || ''
    const initialSuffix = parts[1] || ''

    const handleSuffixChange = (newSuffix: string) => {
        const newValue = newSuffix ? `${baseCode}/${newSuffix}` : baseCode
        onChange(newValue)
    }

    return (
        <div className='flex items-center gap-2 flex-1 min-w-0'>
            <input
                type='text'
                value={baseCode}
                readOnly
                className='min-w-0 flex-1 w-0 h-8 px-3 py-2 text-sm border border-gray-300 rounded bg-gray-50 text-gray-700 cursor-not-allowed truncate'
                placeholder='Mã phiếu'
            />
            <span className='text-gray-400 shrink-0'>/</span>
            <select
                value={initialSuffix}
                onChange={(e) => handleSuffixChange(e.target.value)}
                className='h-8 px-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-[92px] shrink-0'
            >
                <option value=''>--</option>
                <option value='KG'>KG</option>
                <option value='LM'>LM</option>
            </select>
        </div>
    )
}

function FormReceipt({ isView = false }: FormReceiptProps) {
    const {
        control,
        register,
        formState: { errors },
        watch
    } = useFormContext()

    return (
        <div className='bg-white dark:bg-[#18181B] px-4 py-3  dark:border-gray-800 flex gap-3 '>
            {/* <h2 className='leading-8 font-semibold text-gray-700 dark:text-gray-300 w-[200px]'>Thông tin lưu trữ</h2> */}
            <div className=' flex items-center justify-between flex-1 gap-4'>
                <div className='flex gap-3 items-start min-w-0 overflow-hidden' style={{ flex: '0 0 calc(24% + 30px)' }}>
                    <CustomLabel required className='whitespace-nowrap shrink-0'>
                        <LangText langKey='Mã phiếu' />
                    </CustomLabel>
                    {isView ? (
                        <div className='flex-1 min-w-0 text-gray-700 truncate'>{watch('srCode') || '--'}</div>
                    ) : (
                        <SrCodeWithSuffix
                            value={watch('srCode') || ''}
                            onChange={(val) => {
                                const event = { target: { value: val, name: 'srCode' } }
                                register('srCode').onChange(event)
                            }}
                        />
                    )}
                </div>

                <div className='flex gap-3 items-start w-[28%]'>
                    <CustomLabel required className='whitespace-nowrap'>
                        <LangText langKey='Ngày nhận mẫu' />
                    </CustomLabel>
                    {isView ? (
                        <div className='flex-1 text-gray-700'>
                            {watch('receivedDate') ? formatDate(watch('receivedDate')) : '--'}
                        </div>
                    ) : (
                        <DatepickerInput control={control} name='receivedDate' placeholder='Chọn ngày nhận mẫu' errors={errors} />
                    )}
                </div>

                <div className='flex gap-3 items-start w-[28%]'>
                    <CustomLabel required className='whitespace-nowrap'>
                        <LangText langKey='Ngày trả kết quả' />
                    </CustomLabel>
                    {isView ? (
                        <div className='flex-1 text-gray-700'>{watch('issueDate') ? formatDate(watch('issueDate')) : '--'}</div>
                    ) : (
                        <DatepickerInput control={control} name='issueDate' placeholder='Chọn ngày trả kết quả' errors={errors} />
                    )}
                </div>

                <div className='flex gap-3 items-start flex-1 min-w-[200px]'>
                    <CustomLabel className='whitespace-nowrap'>Bộ ban ngành</CustomLabel>
                    {isView ? (
                        <div className='flex-1 text-gray-700'>{watch('srMinistryName') || '--'}</div>
                    ) : (
                        <CustomInput
                            {...register('srMinistryName')}
                            placeholder='Nhập bộ ban ngành'
                            className='flex-1'
                        />
                    )}
                </div>
            </div>
        </div>
    )
}

export default FormReceipt
