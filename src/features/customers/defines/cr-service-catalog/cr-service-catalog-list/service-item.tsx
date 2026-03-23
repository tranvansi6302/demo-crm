import React, { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/shadcn/collapsible'
import { Button } from '~/shadcn/button'
import AddServiceInput from './add-service'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { customerServiceCatalogApi } from '../cr-service-catalog.api'
import { queryClient } from '~/config/query-client.config'
import { useMutation } from '@tanstack/react-query'
import type { CusServiceCatalogResType } from '../cr-service-catalog.type'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { cn } from '~/utils/cns'
import ServiceNameInput from './service-name-input'
import HistoryPricing from './history-pricing'

interface ServiceItemProps {
    service: CusServiceCatalogResType
    level: number // Để kiểm soát độ thụt lề
    parentPId: number
    // index: number
    parentModeId?: number
}

const ServiceItem = React.memo(({ service, level, parentPId, parentModeId }: ServiceItemProps) => {
    const [isOpen, setIsOpen] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()

    const [showHistory, setShowHistory] = useState(false)

    const hasChildren =
        service.servCatalogChildren && service.servCatalogChildren.length && service.servCatalogChildren.length > 0

    const handleShowFormAdd = (e: React.MouseEvent) => {
        e.stopPropagation()
        if (!isOpen) {
            setIsOpen(true)
        }
        setShowForm((prev) => !prev)
    }

    const createMutation = useMutation({
        mutationFn: customerServiceCatalogApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-catalog'] })
            toastSuccess({ keyLang: 'Thêm mới thành công' })
            updatePriceMutation.mutate({
                id: service.id,
                data: {
                    servPrice: 0,
                    departmentId: 0
                }
            })
        },
        onError: () => toastError({ keyLang: 'Thêm mới thất bại' })
    })

    const updatePriceMutation = useMutation({
        mutationFn: (data: { id: number; data: { servPrice: number; departmentId?: number } }) =>
            customerServiceCatalogApi.update(data.id, data.data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-catalog'] })
            toastSuccess({ keyLang: 'Thêm mới thành công' })
        },
        onError: () => toastError({ keyLang: 'Thêm mới thất bại' })
    })

    const handleAddNewService = (servName: string, price: number, departmentId: number) => {
        const dataAddNew = {
            servName: servName,
            departmentId: departmentId,
            servPrice: price,
            servPid: service.id,
            servTypeId: service.servTypeId,
            isAvtived: 1
        }
        createMutation.mutate(dataAddNew)
    }

    const deleteMutation = useMutation({
        mutationFn: customerServiceCatalogApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-catalog'] })
            toastSuccess({ keyLang: 'Xóa nhật dịch vụ thành công' })
        },
        onError: () => toastError({ keyLang: 'Xóa dịch vụ thất bại' })
    })

    const handleDelete = (e: React.MouseEvent, item: CusServiceCatalogResType) => {
        e.stopPropagation()

        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.servName}</strong>
                    ? <LangText langKey='ERP_DIA_CANNOT_UNDO' />
                </div>
            ),
            actionText: t('ERP_COMMON_DELETE'),
            cancelText: t('ERP_DIA_CANCEL_BTN'),
            onConfirm: () => deleteMutation.mutate(item.id)
        })
    }

    return (
        <Collapsible
            open={isOpen}
            onOpenChange={setIsOpen}
            className={cn(
                'flex flex-col w-full',
                level === 0 && 'border-b border-dashed border-gray-200  last:border-0 last:mb-0 last:pb-0'
            )}
        >
            <div
                className={cn(
                    'flex items-center gap-2 py-0.5 group hover:bg-gray-50 rounded px-2 -mx-2 transition-colors relative z-10',
                    showHistory && 'bg-gray-50',

                    hasChildren && isOpen && cn(' py-0.5 bg-white') // Sticky parent header
                )}
            >
                <div className='flex items-center gap-2 w-full min-w-0'>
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
                        <span className='w-5'></span>
                    )}

                    <div className='flex-1 min-w-0'>
                        <ServiceNameInput
                            service={service}
                            serviceTypeName={service?.servTypeInfo?.stName}
                            onShowFormAdd={handleShowFormAdd}
                            level={level}
                            hasChildren={hasChildren}
                            // id service has pageId = 0
                            parentPId={parentPId}
                            parentModeId={parentModeId}
                            onDeleteService={(e) => handleDelete(e, service)}
                            onToggleHistory={() => setShowHistory(!showHistory)}
                        />
                    </div>
                </div>
            </div>

            {showHistory && <HistoryPricing serviceId={service.id} onClose={() => setShowHistory(false)} />}

            {/* Recursion & Form */}
            {isOpen && (
                <CollapsibleContent>
                    <div className='flex flex-col gap-1 mt-1'>
                        {showForm && (
                            <AddServiceInput
                                isParentCombo={service.servModeId === 3}
                                onClose={() => {
                                    setShowForm(false)
                                }}
                                onSubmit={handleAddNewService}
                                isSubmitting={createMutation.isPending}
                            />
                        )}
                        {service.servCatalogChildren?.map((child) => (
                            <ServiceItem
                                parentPId={service?.servPid ?? 0}
                                key={child.id}
                                service={child}
                                level={level + 1}
                                parentModeId={service.servModeId}
                            />
                        ))}
                    </div>
                </CollapsibleContent>
            )}
        </Collapsible>
    )
})

export default ServiceItem
