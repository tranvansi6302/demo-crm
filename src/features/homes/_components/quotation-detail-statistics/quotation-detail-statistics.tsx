import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { FileDown } from 'lucide-react'
import { Button } from '~/shadcn/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/shadcn/tabs'

import DateFilterGroup from '../../../labs/_componetns/date-filter-group/date-filter-group'
import { CustomerPriceQuotationStatistics } from '../customer-price-quotation-statistics/customer-price-quotation-statistics'
import { ContractorDetailTab } from './contractor-detail-tab'
import { CustomerDetailTab } from './customer-detail-tab'
import { DetailListTab } from './detail-list-tab'
import { OverviewTab } from './overview-tab'
import { TrackSampleTable } from './table/track-sample-table'

export function QuotationDetailStatistics() {
    const [titleDate, setTitleDate] = useState<string>('')
    const [startDate, setStartDate] = useState<number>()
    const [endDate, setEndDate] = useState<number>()

    const [searchParams, setSearchParams] = useSearchParams()
    const activeTab = searchParams.get('tab') || 'tong-quan'

    const tabTitles: Record<string, string> = {
        'tong-quan': 'Tổng quan',
        'thong-ke-khach-hang': 'Thống kê khách hàng',
        'danh-sach-chi-tiet': 'Danh sách chi tiết',
        'danh-sach-khach-hang-chi-tiet': 'DS khách hàng chi tiết',
        'danh-sach-chi-tiet-thau': 'DS chi tiết thầu',
        'bang-theo-doi-nhan-mau': 'Bảng theo dõi nhận mẫu'
    }

    // Refs for export functionality
    const customerStatRef = useRef<{ exportExcel: () => void }>(null)
    const detailListRef = useRef<{ exportExcel: () => void }>(null)
    const customerDetailRef = useRef<{ exportExcel: () => void }>(null)
    const contractorDetailRef = useRef<{ exportExcel: () => void }>(null)
    const trackSampleRef = useRef<{ exportExcel: () => void }>(null)

    const handleTabChange = (value: string) => {
        setSearchParams(
            (prev) => {
                prev.set('tab', value)
                return prev
            },
            { replace: true }
        )
    }

    const handleExportClick = () => {
        switch (activeTab) {
            case 'thong-ke-khach-hang':
                customerStatRef.current?.exportExcel()
                break
            case 'danh-sach-chi-tiet':
                detailListRef.current?.exportExcel()
                break
            case 'danh-sach-khach-hang-chi-tiet':
                customerDetailRef.current?.exportExcel()
                break
            case 'danh-sach-chi-tiet-thau':
                contractorDetailRef.current?.exportExcel()
                break
            case 'bang-theo-doi-nhan-mau':
                trackSampleRef.current?.exportExcel()
                break
        }
    }

    return (
        <div className='bg-white rounded p-3 space-y-3'>
            <Tabs value={activeTab} onValueChange={handleTabChange} className='space-y-3'>
                <div className='sticky top-0 z-10 bg-white '>
                    <TabsList className='w-fit flex items-center justify-start gap-4 border-b border-gray-200 bg-transparent p-0 rounded-none h-auto'>
                        <TabsTrigger
                            value='tong-quan'
                            className='relative h-9 rounded-none border-0 border-b-2 border-transparent bg-transparent px-2 pb-3 pt-2 font-medium text-gray-500 shadow-none transition-none data-[state=active]:border-b-green-600 data-[state=active]:text-green-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-green-600'
                        >
                            Tổng quan
                        </TabsTrigger>
                        <TabsTrigger
                            value='thong-ke-khach-hang'
                            className='relative h-9 rounded-none border-0 border-b-2 border-transparent bg-transparent px-2 pb-3 pt-2 font-medium text-gray-500 shadow-none transition-none data-[state=active]:border-b-green-600 data-[state=active]:text-green-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-green-600'
                        >
                            Thống kê KH
                        </TabsTrigger>
                        <TabsTrigger
                            value='danh-sach-chi-tiet'
                            className='relative h-9 rounded-none border-0 border-b-2 border-transparent bg-transparent px-2 pb-3 pt-2 font-medium text-gray-500 shadow-none transition-none data-[state=active]:border-b-green-600 data-[state=active]:text-green-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-green-600'
                        >
                            DS chi tiết
                        </TabsTrigger>
                        <TabsTrigger
                            value='danh-sach-khach-hang-chi-tiet'
                            className='relative h-9 rounded-none border-0 border-b-2 border-transparent bg-transparent px-2 pb-3 pt-2 font-medium text-gray-500 shadow-none transition-none data-[state=active]:border-b-green-600 data-[state=active]:text-green-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-green-600'
                        >
                            DS KH chi tiết
                        </TabsTrigger>
                        <TabsTrigger
                            value='danh-sach-chi-tiet-thau'
                            className='relative h-9 rounded-none border-0 border-b-2 border-transparent bg-transparent px-2 pb-3 pt-2 font-medium text-gray-500 shadow-none transition-none data-[state=active]:border-b-green-600 data-[state=active]:text-green-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-green-600'
                        >
                            DS chi tiết thầu
                        </TabsTrigger>
                        <TabsTrigger
                            value='bang-theo-doi-nhan-mau'
                            className='relative h-9 rounded-none border-0 border-b-2 border-transparent bg-transparent px-2 pb-3 pt-2 font-medium text-gray-500 shadow-none transition-none data-[state=active]:border-b-green-600 data-[state=active]:text-green-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-green-600'
                        >
                            Bảng theo dõi nhận mẫu
                        </TabsTrigger>
                    </TabsList>
                </div>
                {/* {activeTab !== 'bang-theo-doi-nhan-mau' && ( */}
                <div className='flex items-center justify-between gap-4'>
                    <>
                        <DateFilterGroup
                            isHideSelectDay={activeTab === 'bang-theo-doi-nhan-mau' ? true : false}
                            defaultToCurrentMonth
                            title={tabTitles[activeTab] || 'Thống kê'}
                            onChange={(start, end) => {
                                setStartDate(start)
                                setEndDate(end)
                            }}
                            getTitle={(val) => {
                                setTitleDate(val)
                            }}
                        />
                        {activeTab !== 'tong-quan' && (
                            <div className='flex items-center'>
                                <Button
                                    variant='outline'
                                    size='sm'
                                    onClick={handleExportClick}
                                    className='h-9 rounded text-green-600 border-green-600 hover:bg-green-50 gap-2'
                                >
                                    <FileDown size={16} />
                                    Xuất Excel
                                </Button>
                            </div>
                        )}
                    </>
                </div>
                {/* )} */}

                <div className=''>
                    <TabsContent value='tong-quan' className='m-0 focus-visible:outline-none animate-in fade-in-50 duration-500'>
                        <OverviewTab start={startDate || 0} end={endDate || 0} titleDate={titleDate} />
                    </TabsContent>

                    <TabsContent
                        value='thong-ke-khach-hang'
                        className='m-0 focus-visible:outline-none animate-in fade-in-50 duration-500'
                    >
                        <div className='rounded px-0 py-2'>
                            <CustomerPriceQuotationStatistics
                                ref={customerStatRef}
                                start={startDate || 0}
                                end={endDate || 0}
                                titleDate={titleDate}
                            />
                        </div>
                    </TabsContent>

                    <TabsContent
                        value='danh-sach-chi-tiet'
                        className='m-0 focus-visible:outline-none animate-in fade-in-50 duration-500'
                    >
                        <div className='rounded px-0 py-2'>
                            <DetailListTab ref={detailListRef} start={startDate || 0} end={endDate || 0} titleDate={titleDate} />
                        </div>
                    </TabsContent>

                    <TabsContent
                        value='danh-sach-khach-hang-chi-tiet'
                        className='m-0 focus-visible:outline-none animate-in fade-in-50 duration-500'
                    >
                        <div className='rounded px-0 py-2'>
                            <CustomerDetailTab ref={customerDetailRef} start={startDate || 0} end={endDate || 0} />
                        </div>
                    </TabsContent>

                    <TabsContent
                        value='danh-sach-chi-tiet-thau'
                        className='m-0 focus-visible:outline-none animate-in fade-in-50 duration-500'
                    >
                        <div className='rounded px-0 py-2'>
                            <ContractorDetailTab ref={contractorDetailRef} start={startDate || 0} end={endDate || 0} />
                        </div>
                    </TabsContent>
                    <TabsContent
                        value='bang-theo-doi-nhan-mau'
                        className='m-0 focus-visible:outline-none animate-in fade-in-50 duration-500'
                    >
                        <div className='rounded px-0 py-2'>
                            <TrackSampleTable ref={trackSampleRef} end={endDate || 0} start={startDate || 0} />
                        </div>
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    )
}
