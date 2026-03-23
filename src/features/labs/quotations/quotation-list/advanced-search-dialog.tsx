import { useQuery } from '@tanstack/react-query'
import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { DatepickerInput } from '~/components/customs/cus-datepicker'
import { CustomInput } from '~/components/customs/cus-input'
import { customerTypeApi } from '~/features/customers/defines/cr-define-type/cr-define-type.api'
import { Button } from '~/shadcn/button'
import { Checkbox } from '~/shadcn/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '~/shadcn/dialog'
import { Label } from '~/shadcn/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/shadcn/select'

export interface AdvancedSearchParams {
    searchValue?: string
    searchType?: 'TelPhone' | 'Email' | 'ContactPerson' | 'CustomerName' | 'CompanyName'
    TypeId?: string
    startDate?: number
    endDate?: number
}

interface AdvancedSearchDialogProps {
    open: boolean
    setOpen: (open: boolean) => void
    onSearch: (params: AdvancedSearchParams) => void
    initialParams?: AdvancedSearchParams
}

interface FormValues {
    startDate: number | string
    endDate: number | string
}

export default function AdvancedSearchDialog({ open, setOpen, onSearch, initialParams }: AdvancedSearchDialogProps) {
    const [searchValue, setSearchValue] = useState(initialParams?.searchValue || '')
    const [searchType, setSearchType] = useState<'TelPhone' | 'Email' | 'ContactPerson' | 'CustomerName' | 'CompanyName'>(
        initialParams?.searchType || 'TelPhone'
    )
    const [selectedTypeId, setSelectedTypeId] = useState<string>(initialParams?.TypeId || '')
    const [isAllTime, setIsAllTime] = useState(false)

    const { control, setValue, getValues } = useForm<FormValues>({
        defaultValues: {
            startDate: initialParams?.startDate || '',
            endDate: initialParams?.endDate || ''
        }
    })

    // Fetch customer types
    const { data: customerTypes } = useQuery({
        queryKey: ['customer-types'],
        queryFn: () => customerTypeApi.getAll({ isActived: true })
    })

    useEffect(() => {
        if (initialParams) {
            setSearchValue(initialParams.searchValue || '')
            setSearchType(initialParams.searchType || 'TelPhone')
            setSelectedTypeId(initialParams.TypeId || '')
            if (initialParams.startDate) setValue('startDate', initialParams.startDate)
            if (initialParams.endDate) setValue('endDate', initialParams.endDate)
        }
    }, [initialParams, setValue])

    const handleSearch = () => {
        const formValues = getValues()
        const trimmedSearchValue = searchValue.trim()
        const params: AdvancedSearchParams = {
            searchValue: trimmedSearchValue || undefined,
            searchType: searchType,
            TypeId: selectedTypeId || undefined,
            startDate: isAllTime ? 0 : formValues.startDate ? Number(formValues.startDate) : undefined,
            endDate: isAllTime ? 0 : formValues.endDate ? Number(formValues.endDate) : undefined
        }
        onSearch(params)
        setOpen(false)
    }

    const handleReset = () => {
        setSearchValue('')
        setSearchType('TelPhone')
        setSelectedTypeId('')
        setIsAllTime(false)
        setValue('startDate', '')
        setValue('endDate', '')
        onSearch({})
    }

    const searchTypeLabels = {
        TelPhone: 'Số điện thoại',
        Email: 'Email',
        ContactPerson: 'Người liên hệ',
        CustomerName: 'Tên khách hàng',
        CompanyName: 'Tên công ty'
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className='max-w-xl max-h-[90vh] overflow-y-auto'>
                <DialogHeader>
                    <DialogTitle className='flex items-center justify-between text-xl'>
                        <div className='flex items-center gap-2'>
                            <Search className='h-5 w-5 text-purple-600' />
                            Nâng cao
                        </div>
                        <button
                            onClick={() => setOpen(false)}
                            className='rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground'
                        >
                            <X className='h-4 w-4' />
                            <span className='sr-only'>Close</span>
                        </button>
                    </DialogTitle>
                </DialogHeader>

                <div className='space-y-5 py-4'>
                    {/* Date Range */}
                    <div className='space-y-3'>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                            <DatepickerInput
                                control={control}
                                name='startDate'
                                label='Từ ngày'
                                placeholder='Chọn ngày bắt đầu'
                                isDisabled={isAllTime}
                            />
                            <DatepickerInput
                                control={control}
                                name='endDate'
                                label='Đến ngày'
                                placeholder='Chọn ngày kết thúc'
                                isDisabled={isAllTime}
                            />
                        </div>

                        {/* All Time Checkbox */}
                        <div className='flex items-center space-x-2'>
                            <Checkbox
                                id='allTime'
                                checked={isAllTime}
                                onCheckedChange={(checked) => {
                                    setIsAllTime(checked as boolean)
                                    if (checked) {
                                        setValue('startDate', '')
                                        setValue('endDate', '')
                                    }
                                }}
                            />
                            <label
                                htmlFor='allTime'
                                className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer'
                            >
                                Tất cả thời gian
                            </label>
                        </div>
                    </div>

                    {/* Customer Type */}
                    <div className='space-y-2'>
                        <Label htmlFor='typeId'>Loại khách hàng</Label>
                        <Select
                            value={selectedTypeId || 'all'}
                            onValueChange={(val) => setSelectedTypeId(val === 'all' ? '' : val)}
                        >
                            <SelectTrigger id='typeId'>
                                <SelectValue placeholder='Chọn loại khách hàng' />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value='all'>Tất cả</SelectItem>
                                {customerTypes?.map((type) => (
                                    <SelectItem key={type.id} value={type.id}>
                                        {type.cusTypeName}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Search Field with Type Selector */}
                    <div className='space-y-2'>
                        <Label>Tìm kiếm</Label>
                        <div className='flex gap-2'>
                            <Select value={searchType} onValueChange={(val: any) => setSearchType(val)}>
                                <SelectTrigger className='w-[180px] h-8! rounded!'>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value='TelPhone'>Số điện thoại</SelectItem>
                                    <SelectItem value='Email'>Email</SelectItem>
                                    <SelectItem value='ContactPerson'>Người liên hệ</SelectItem>
                                    <SelectItem value='CustomerName'>Tên khách hàng</SelectItem>
                                    <SelectItem value='CompanyName'>Tên công ty</SelectItem>
                                </SelectContent>
                            </Select>
                            <CustomInput
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                placeholder={`Nhập ${searchTypeLabels[searchType].toLowerCase()}...`}
                                className='flex-1'
                            />
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className='flex items-center justify-end gap-3 pt-4 border-t'>
                    <Button variant='outline' onClick={handleReset} className='gap-2'>
                        <X className='h-4 w-4' />
                        Xóa bộ lọc
                    </Button>
                    <Button onClick={handleSearch} className='gap-2 bg-purple-600 hover:bg-purple-700'>
                        <Search className='h-4 w-4' />
                        Tìm kiếm
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
