import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { CustomButton } from '~/components/customs/cus-button'
import { generalDepartmentApi } from '~/features/category/cate-general-departments/cate-general-department.api'
import PriceCol from '~/features/pricing/_components/price-col'
import { toastError } from '~/libs/toast.lib'
import { Input } from '~/shadcn/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/shadcn/select'

interface AddServiceInputProps {
    onClose: () => void
    onSubmit: (name: string, price: number, departmentId: number) => void
    isSubmitting: boolean
    isParentCombo?: boolean
}
const AddServiceInput: React.FC<AddServiceInputProps> = ({ onClose, onSubmit, isParentCombo }) => {
    const [inputValue, setInputValue] = useState('')
    const [price, setPrice] = useState<number>(0)
    const [departmentId, setDepartmentId] = useState<number | undefined>()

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

    const handleSave = () => {
        const trimmedName = inputValue.trim()

        if (!trimmedName) {
            toastError({
                keyLang: 'Vui lòng nhập tên tiêu chí'
            })
            return
        }

        if (!departmentId) {
            toastError({
                keyLang: 'Vui lòng chọn phòng ban'
            })
            return
        }

        if (!isParentCombo && (price === null || price <= 0)) {
            toastError({
                keyLang: 'Vui lòng nhập giá tiêu chí'
            })
            return
        }

        onSubmit(trimmedName, isParentCombo ? 0 : price, departmentId)
        setInputValue('')
        setPrice(0)
    }

    return (
        <div className='flex items-center gap-3 w-full bg-slate-50 border-y border-dashed border-gray-200 p-2'>
            <Input
                autoFocus
                placeholder={`Nhập tên chỉ tiêu`}
                className='h-8 w-[40%] shrink-0 border-l-0 border-r-0 border-t-0 shadow-none rounded-none 
                focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 focus:border-transparent
                '
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
            />
            <div className='w-[180px]'>
                <Select
                    value={departmentId?.toString()}
                    onValueChange={(val) => {
                        const newVal = Number(val)
                        setDepartmentId(newVal)
                    }}
                >
                    <SelectTrigger className='text-[13px] p-0 border-l-0 border-r-0 border-t-0 rounded-none w-full h-8! shadow-none!'>
                        <SelectValue placeholder='Chọn phòng ban' />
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
            {isParentCombo ? (
                <div className='h-8 flex items-center px-3 text-sm text-gray-500 italic bg-gray-100 rounded border border-gray-200'>
                    Giá theo cha (0)
                </div>
            ) : (
                <PriceCol initialPrice={price} onChange={(val) => setPrice(val)} className={'h-8'} />
            )}

            <CustomButton mode={'soft'} size='sm' color={'error'} onClick={onClose} className='px-3 h-8 shrink-0'>
                Hủy
            </CustomButton>
            <CustomButton size='sm' color={'primary'} onClick={handleSave} className='px-3 h-8 shrink-0'>
                Lưu
            </CustomButton>
        </div>
    )
}

export default AddServiceInput
