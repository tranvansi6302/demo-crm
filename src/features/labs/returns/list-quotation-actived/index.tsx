import { useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { cn } from '~/utils/cns'
import { PlusCircle, Clock, CheckCircle, Send } from 'lucide-react'
import { DataTable } from '~/components/customs/data-table'

import { useQuery } from '@tanstack/react-query'

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/shadcn/collapsible'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { returnApi } from '../return.api'
import { columns } from './columns'
import ReturnEdit from '../return-cud'

export default function QuotationListActivedReturn() {
    const [openDropdown, setOpenDropdown] = useState(true)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<number | null>(null)

    const [searchParams, setSearchParams] = useSearchParams()

    const activeTab = searchParams.get('IsActived') ? Number(searchParams.get('IsActived')) : 9

    const updateSearchParams = useCallback(
        (key: string, value: any) => {
            const newSearchParams = new URLSearchParams(searchParams)
            if (value === undefined || value === null || value === '') {
                newSearchParams.delete(key)
            } else {
                newSearchParams.set(key, String(value))
            }
            setSearchParams(newSearchParams)
        },
        [searchParams, setSearchParams]
    )

    const { data: items } = useQuery({
        queryKey: ['customer-quotation-api-return-actived', activeTab],
        queryFn: () => returnApi.getAllQuotationByReturn(activeTab)
    })

    const tabs = [
        {
            label: 'Chuyển mẫu đã duyệt',
            value: 9,
            icon: Send,
            color: 'text-indigo-600',
            activeColor: 'text-indigo-700',
            borderColor: 'border-indigo-700',
            hoverColor: ''
        },
        {
            label: 'Đã tạo mẫu',
            value: 10,
            icon: PlusCircle,
            color: 'text-purple-600',
            activeColor: 'text-purple-700',
            borderColor: 'border-purple-700',
            hoverColor: ''
        },
        {
            label: 'Đã xác nhận mẫu',
            value: 11,
            icon: Clock,
            color: 'text-orange-600',
            activeColor: 'text-orange-700',
            borderColor: 'border-orange-700',
            hoverColor: ''
        },
        {
            label: 'Đã duyệt mẫu',
            value: 12,
            icon: CheckCircle,
            color: 'text-green-600',
            activeColor: 'text-green-700',
            borderColor: 'border-green-700',
            hoverColor: ''
        }
    ]

    const handleCreate = (id: number) => {
        setSelectedId(id)
        setOpenEdit(true)
    }

    return (
        <div className=''>
            <Collapsible open={openDropdown} onOpenChange={setOpenDropdown} className=''>
                <div className='flex items-center justify-between mb-2'>
                    <CollapsibleTrigger asChild>
                        <div className='flex items-center gap-3 cursor-pointer'>
                            <p className='font-bold text-gray-700 text-sm uppercase'>Danh sách phiếu chuyển mẫu</p>
                            {openDropdown ? <ChevronDown size={14} /> : <ChevronRight size={13} />}
                        </div>
                    </CollapsibleTrigger>
                    <div className='flex items-center gap-1'>
                        {tabs.map((tab) => (
                            <button
                                key={tab.label}
                                onClick={() => updateSearchParams('IsActived', tab.value)}
                                className={cn(
                                    'flex items-center gap-2 px-3 h-8 text-sm font-medium transition-all border-b-2',
                                    activeTab === tab.value
                                        ? cn(
                                              tab.activeColor,
                                              tab.borderColor,
                                              'ring-1 ring-inset ring-black/5 dark:ring-white/10'
                                          )
                                        : cn(
                                              tab.color,
                                              tab.hoverColor,
                                              'border-transparent dark:text-gray-400 dark:hover:bg-gray-800'
                                          )
                                )}
                            >
                                <tab.icon className={cn('h-4 w-4', activeTab === tab.value ? 'opacity-100' : 'opacity-70')} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
                <CollapsibleContent className='flex flex-col gap-2'>
                    <DataTable columns={columns(handleCreate)} data={items ?? []} />
                </CollapsibleContent>
            </Collapsible>

            {/* Return Edit Dialog */}
            <ReturnEdit open={openEdit} setOpen={setOpenEdit} id={selectedId} mode='create' />
        </div>
    )
}
