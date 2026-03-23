import React, { useCallback, useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, History } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/shadcn/collapsible'
import { Button } from '~/shadcn/button'
import { cn } from '~/utils/cns'
import type { KeyPricingPlanType, PricingType } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.type'
import { ColSelect } from './select-col'
import PriceCol from './price-col'
import { useQuery } from '@tanstack/react-query'
import { defineUnitApi } from '~/features/defines/df-unit/df-unit.api'
import AddPricingDetail from './add-new-pricing-detail/add-pricing-detail'
import { CustomButton } from '~/components/customs/cus-button'
import PriceHistoryLogs from './history-pricing'
import { Tooltip, TooltipContent, TooltipTrigger } from '~/shadcn/tooltip'
import ServiceNameInput from '~/features/customers/defines/cr-service-catalog/cr-service-catalog-list/service-name-input'

interface ServiceItemProps {
    service: PricingType
    level: number
    pricingId?: number
    onUpdateValue: (id: number, newValue: number, keyObj: KeyPricingPlanType) => void
    isUpdateMode?: boolean
}

const PricingItem: React.FC<ServiceItemProps> = ({ service, level, onUpdateValue, pricingId, isUpdateMode = false }) => {
    const [isOpen, setIsOpen] = useState(true)

    const [openHistory, setOpenHistory] = useState(false)

    const [openAddDetail, setOpenAddDetail] = useState(false)

    const { hasChildren, hasPriceAndUnit } = useMemo(() => {
        const children = !!(service.servCatalogChildren && service.servCatalogChildren.length > 0)
        const priceAndUnit = !!(service.pricingTotal && service.unitId)
        return { hasChildren: children, hasPriceAndUnit: priceAndUnit }
    }, [service.pricingTotal, service.unitId, service.servCatalogChildren])

    const handlePriceChange = useCallback(
        (val: number) => {
            onUpdateValue(service.id, val, 'pricingTotal')
        },
        [service.id, onUpdateValue]
    )

    const handleUnitChange = useCallback(
        (val: number) => {
            onUpdateValue(service.id, val, 'unitId')
        },
        [service.id, onUpdateValue]
    )

    const { data: untiOpton } = useQuery({
        queryKey: ['unit-options'],
        queryFn: () =>
            defineUnitApi.getAll({
                isActived: 1
            }),
        select: (data) => [...data.map((item) => ({ id: item.id, name: item.untName }))]
    })

    return (
        <Collapsible
            open={isOpen}
            onOpenChange={setIsOpen}
            className={cn(
                'flex flex-col w-full',
                level === 0 && 'border-b border-dashed border-gray-200 py-2 px-4 last:border-0 last:mb-0 last:pb-0'
            )}
        >
            {/* Item Row */}
            <div
                className={`flex items-center gap-2 py-1 group hover:bg-gray-50 rounded px-2 -mx-2 transition-colors relative z-10
                ${hasPriceAndUnit ? 'bg-gray-50' : ''}
                `}
            >
                <div className='flex items-center gap-2 max-w-[50%]'>
                    {hasChildren ? (
                        <CollapsibleTrigger asChild>
                            <Button
                                variant='ghost'
                                size='icon'
                                className='h-5 w-5 p-0 hover:bg-gray-200 cursor-pointer text-gray-500'
                            >
                                {isOpen ? <ChevronDown className='h-4 w-4' /> : <ChevronRight className='h-4 w-4' />}
                            </Button>
                        </CollapsibleTrigger>
                    ) : (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span
                                    className='w-5 cursor-pointer hover:text-primary'
                                    onClick={() => setOpenHistory(!openHistory)}
                                >
                                    {isUpdateMode && <History size={13} />}
                                </span>
                            </TooltipTrigger>
                            {isUpdateMode && <TooltipContent>Xem lịch sử</TooltipContent>}
                        </Tooltip>
                    )}

                    <ServiceNameInput
                        serviceTypeName={service?.servTypeInfo?.stName}
                        onShowFormAdd={() => {}}
                        level={level}
                        id={service?.id}
                        pageId={service.servPid ?? 0}
                        name={service?.servName}
                        parentPId={0}
                        onDeleteService={() => {}}
                    />
                </div>

                <div className='flex items-center gap-3 shrink-0'>
                    {!hasChildren && (
                        <PriceCol
                            onChange={handlePriceChange}
                            initialPrice={service?.pricingTotal ?? 0}
                            disabled={isUpdateMode ? true : false}
                        />
                    )}
                </div>
            </div>

            {openHistory && <PriceHistoryLogs onClose={() => setOpenHistory(false)} />}

            <CollapsibleContent>
                <div className='ml-[19px] pl-4 border-l border-gray-200 flex flex-col gap-1 mt-1'>
                    {service.servCatalogChildren?.map((child) => (
                        <PricingItem
                            isUpdateMode={isUpdateMode}
                            key={child.id}
                            service={child}
                            level={level + 1}
                            pricingId={pricingId}
                            onUpdateValue={onUpdateValue}
                        />
                    ))}
                </div>
            </CollapsibleContent>
        </Collapsible>
    )
}

export default PricingItem
