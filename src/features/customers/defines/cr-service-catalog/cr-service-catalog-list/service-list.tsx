import React from 'react'
import ServiceItem from './service-item'
import type { CusServiceCatalogResType } from '../cr-service-catalog.type'

interface ServiceListProps {
    services: CusServiceCatalogResType[]
    isLoading?: boolean
}

const ServiceList: React.FC<ServiceListProps> = ({ services, isLoading }) => {
    console.log('services', services)

    return (
        <div className='bg-white  rounded h-full flex flex-col overflow-hidden border border-gray-200'>
            {/* Fixed Header */}
            <div className='flex items-center justify-between bg-[#f2f2f2] border-b border-gray-200 shadow-sm shrink-0'>
                <p className='text-foreground h-9 px-2 text-left align-middle whitespace-nowrap flex items-center text-sm w-[40%]'>
                    Nhóm chỉ tiêu / chỉ tiêu
                </p>
                <div className='w-[60%] pl-[17px] pr-2 items-center gap-2 grid grid-cols-[0.55fr_0.9fr_0.65fr_32px_32px_32px_0.72fr_0.78fr_0.95fr_30px]'>
                    <p className='text-foreground h-9 px-2 text-left align-middle whitespace-nowrap flex items-center text-sm'>
                        LOD
                    </p>
                    <p className='text-foreground h-9 px-2 text-left align-middle whitespace-nowrap flex items-center text-sm'>
                        Phương pháp
                    </p>
                    <p className='text-foreground h-9 px-1 text-center align-middle whitespace-nowrap flex items-center justify-center text-sm'>
                        Đơn vị
                    </p>
                    <p className='text-foreground h-9 px-1 text-center align-middle grid place-items-center text-sm'>
                        <span className='inline-flex flex-col items-center leading-4'>
                            HP
                            LC
                        </span>
                    </p>
                    <p className='text-foreground h-9 px-1 text-center align-middle grid place-items-center text-sm'>
                        <span className='inline-flex flex-col items-center leading-4'>
                            GC
                            FID
                        </span>
                    </p>
                    <p className='text-foreground h-9 px-1 text-center align-middle grid place-items-center text-sm'>
                        <span className='inline-flex flex-col items-center leading-4'>
                            GC
                            MS
                        </span>
                    </p>
                    <p className='text-foreground h-9 px-1 text-left align-middle flex items-center text-xs leading-4'>
                        Phòng ban
                    </p>
                    <p className='text-foreground h-9 px-1 text-left align-middle flex items-center text-xs leading-4'>
                        Nhóm DV
                    </p>
                    <p className='text-foreground h-9 px-1 text-left align-middle whitespace-nowrap flex items-center text-sm justify-end'>
                        Đơn giá
                    </p>
                    <p className='text-foreground h-9 px-1 text-center align-middle whitespace-nowrap flex items-center justify-center text-xs'>
                        #
                    </p>
                </div>
            </div>

            <div className='relative flex-1 overflow-y-auto overflow-x-hidden'>
                {isLoading && (
                    <div className='absolute inset-0 z-40 bg-white/50 flex flex-col items-center justify-center min-h-[200px]'>
                        <div className='flex flex-col items-center gap-2'>
                            <div className='h-8 w-8 animate-spin rounded-full border-4 border-primary border-r-transparent' />
                            <span className='text-sm text-muted-foreground animate-pulse'>Đang tải chỉ tiêu...</span>
                        </div>
                    </div>
                )}

                {!isLoading && services.length === 0 ? (
                    <div className='flex flex-col items-center justify-center p-8 text-center'>
                        <p className='text-muted-foreground text-sm'>Không có dữ liệu chỉ tiêu nào để hiển thị.</p>
                    </div>
                ) : (
                    <div className='divide-y divide-gray-100 px-2'>
                        {services.map((service) => (
                            <ServiceItem parentPId={0} key={service.servCode} service={service} level={0} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default ServiceList
