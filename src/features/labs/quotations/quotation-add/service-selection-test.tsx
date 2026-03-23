import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { ChevronRight, ChevronDown, Loader2 } from 'lucide-react'
import { Checkbox } from '~/shadcn/checkbox'
import { useQuery } from '@tanstack/react-query'

import { cn } from '~/utils/cns'
import { Button } from '~/shadcn/button'

import { customerServiceCatalogApi } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.api'
import type { CusServiceCatalogResType } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.type'
import { QuotationInputs } from './leaf-inputs'
import PriceCol from '~/features/pricing/_components/price-col'
import { QuantityInput } from './qty'

interface ServiceSelectionProps {
    className?: string
    category?: string | number | boolean
    search?: string
    onSelectionChange?: (selected: CusServiceCatalogResType[], total: number, selectedTree: CusServiceCatalogResType[]) => void
    selectedIds?: number[]
    quotationMap: any
    onChangePrice: (val: boolean) => void
    view?: boolean
}

interface TreeNodeProps {
    node: CusServiceCatalogResType
    level: number
    checkedState: Record<string, boolean>
    onCheck: (service: CusServiceCatalogResType, checked: boolean) => void
    index?: number
    onUpdateField: (id: number, field: string, value: any) => void
    view?: boolean
}

const TreeNode = ({ node, level, checkedState, onCheck, onUpdateField, index = 0, view }: TreeNodeProps) => {
    const [isExpanded, setIsExpanded] = useState(true)
    const hasChildren = node.servCatalogChildren && node.servCatalogChildren.length > 0
    const key = node.servCode ? `${node.servCode}-${node.id}` : String(node.id)
    const isChecked = !!checkedState[key]

    const isComboParent = node.servModeId === 3 && hasChildren
    const isPackagePrice = node.servModeId === 4 && hasChildren
    const showInputs = isComboParent || isPackagePrice || !hasChildren

    const stickyTop = hasChildren ? level * 34 : 0

    return (
        <div className={cn('flex flex-col', level === 0 && 'border-b border-dashed border-gray-200 last:border-0')}>
            <div
                className={cn(
                    'flex flex-col md:flex-row md:items-center gap-0 md:gap-3 rounded px-2 -mx-2 transition-colors',
                    isChecked
                        ? 'bg-blue-50/50'
                        : level > 0
                        ? index % 2 === 0
                            ? 'bg-white'
                            : 'bg-gray-100/30'
                        : 'hover:bg-gray-50',
                    hasChildren && 'sticky z-10 bg-white'
                )}
                style={hasChildren ? { top: `${stickyTop}px` } : undefined}
            >
                {/* PHẦN TÊN & CHECKBOX - Cố định dòng đầu trên mobile */}
                <div className={cn('flex items-center gap-2 flex-1 px-2 py-2 md:px-5', level === 0 && 'py-3')}>
                    {hasChildren ? (
                        <Button
                            variant='ghost'
                            size='icon'
                            className='h-5 w-5 p-0 shrink-0'
                            onClick={() => setIsExpanded(!isExpanded)}
                            type='button'
                        >
                            {isExpanded ? <ChevronDown className='h-4 w-4' /> : <ChevronRight className='h-4 w-4' />}
                        </Button>
                    ) : (
                        <span className='w-5 shrink-0' />
                    )}

                    <Checkbox
                        checked={isChecked}
                        onCheckedChange={(c) => {
                            if (view) return
                            onCheck(node, !!c)
                        }}
                    />

                    <div className='flex flex-1 items-center gap-2 min-w-0' onClick={() => !view && onCheck(node, !isChecked)}>
                        {isComboParent && (
                            <span className='inline-block text-orange-700 bg-orange-100 px-1 rounded mr-1 py-0.5 text-xs'>
                                Combo
                            </span>
                        )}
                        {isPackagePrice && (
                            <span className='inline-block text-orange-700 bg-orange-100 px-1 rounded mr-1 py-0.5 text-xs'>
                                Giá trọn gói
                            </span>
                        )}
                        <span
                            className={cn(
                                'text-sm truncate md:whitespace-normal',
                                level === 0 ? 'font-bold text-gray-800' : 'text-gray-700'
                            )}
                        >
                            {node.servName}
                        </span>
                        {level === 0 && node?.servTypeInfo && (
                            <span className='hidden sm:inline text-primary font-bold text-[12px] opacity-70 whitespace-nowrap'>
                                {`(${node.servTypeInfo.stName})`}
                            </span>
                        )}
                    </div>
                </div>

                {/* PHẦN INPUT - Scroll ngang trên mobile */}
                {showInputs && (
                    <div
                        className='w-full md:w-auto overflow-x-auto no-scrollbar scroll-smooth'
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className='flex items-center gap-4 px-4 pb-3 md:pb-0 md:px-0 min-w-max'>
                            {/* Cột SL */}
                            <div className='flex flex-col md:block'>
                                <span className='text-[10px] text-gray-400 font-medium md:hidden'>Số lượng</span>
                                <QuantityInput
                                    disabled={view}
                                    value={node?.quantity ?? 1}
                                    onChange={(newQty) => onUpdateField(node.id, 'quantity', newQty)}
                                />
                            </div>

                            {/* Cột Giá Bán */}
                            <div className='flex flex-col md:block'>
                                <span className='text-[10px] text-gray-400 font-medium md:hidden'>Giá bán</span>
                                <PriceCol
                                    width='w-[110px] text-primary font-medium'
                                    disabled={view}
                                    initialPrice={node.servPrice || 0}
                                    onChange={(newPrice) => onUpdateField(node.id, 'servPrice', newPrice)}
                                />
                            </div>

                            {/* Báo giá/Ghi chú */}
                            <div className='flex flex-col md:block'>
                                <span className='text-[10px] text-gray-400 font-medium md:hidden'>Tên nhà thầu</span>
                                <QuotationInputs disabled={view} node={node} onUpdateField={onUpdateField} />
                            </div>

                            {/* Cột Giá Nhà Thầu */}
                            <div className='flex flex-col md:block'>
                                <span className='text-[10px] text-gray-400 font-medium md:hidden'>Giá thầu</span>
                                <PriceCol
                                    disabled={view}
                                    width='w-[110px] text-primary font-medium'
                                    initialPrice={node.qdContractorPrice || 0}
                                    onChange={(newPrice) => onUpdateField(node.id, 'qdContractorPrice', newPrice)}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Sub-tree */}
            {hasChildren && isExpanded && (
                <div className='ml-[15px] pl-3 border-l border-gray-200 flex flex-col mt-1'>
                    {node.servCatalogChildren!.map((child: any, idx: number) => (
                        <TreeNode
                            key={child.id}
                            node={child}
                            view={view}
                            level={level + 1}
                            checkedState={checkedState}
                            onCheck={onCheck}
                            onUpdateField={onUpdateField}
                            index={idx}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export const ServiceSelectionUpdate = ({
    className,
    onChangePrice,
    category,
    search,
    onSelectionChange,
    selectedIds,
    view = false,
    quotationMap
}: ServiceSelectionProps) => {
    const [checkedState, setCheckedState] = useState<Record<string, boolean>>({})
    const prevSelectionRef = useRef<string>('')
    const [localServices, setLocalServices] = useState<CusServiceCatalogResType[]>([])
    const [isSynced, setIsSynced] = useState(false)
    const { data: services = [], isLoading } = useQuery({
        queryKey: ['service-catalog', category, search],
        queryFn: () =>
            customerServiceCatalogApi.getAll({
                ServTypeId: category === 'all' ? undefined : (category as number),
                Search: search,
                isActived: 1
            })
    })

    useEffect(() => {
        if (!services) return

        const mergeQuotation = (nodes: CusServiceCatalogResType[]): CusServiceCatalogResType[] => {
            return nodes.map((node) => {
                const quotation = quotationMap?.get(node.id)

                const mergedNode = {
                    ...node,
                    ...(quotation && {
                        servPrice: quotation.qdPrice,
                        qdContractorName: quotation.qdContractorName,
                        qdContractorPrice: quotation.qdContractorPrice,
                        quantity: quotation.quantity ?? 1,
                        isFastTest: quotation.isFastTest || false,
                        isUrgentTest: quotation.isUrgentTest || false,
                        isUpdatedPricing: true
                    })
                }

                if (node.servCatalogChildren?.length) {
                    mergedNode.servCatalogChildren = mergeQuotation(node.servCatalogChildren)
                }

                return mergedNode
            })
        }

        setLocalServices(mergeQuotation(services))
        setIsSynced(false)
    }, [services, quotationMap])

    const { parentMap } = useMemo(() => {
        const pMap = new Map<string, CusServiceCatalogResType>()
        const traverse = (nodes: CusServiceCatalogResType[], parent?: CusServiceCatalogResType) => {
            nodes.forEach((node) => {
                const key = node.servCode ? `${node.servCode}-${node.id}` : String(node.id)
                if (parent) pMap.set(key, parent)
                if (node.servCatalogChildren?.length) traverse(node.servCatalogChildren, node)
            })
        }
        traverse(localServices) // Dùng localServices ở đây
        return { parentMap: pMap }
    }, [localServices])

    // 2. Đồng bộ checkbox từ props (Giữ nguyên logic cũ nhưng dùng localServices)
    useEffect(() => {
        if (!localServices.length) return
        const newState: Record<string, boolean> = {}
        const idsSet = new Set(selectedIds?.map(String) || [])

        const sync = (nodes: CusServiceCatalogResType[]) => {
            nodes.forEach((node) => {
                const key = node.servCode ? `${node.servCode}-${node.id}` : String(node.id)
                const isComboUnit =
                    (node.servModeId === 3 || node.servModeId === 4) &&
                    node.servCatalogChildren &&
                    node.servCatalogChildren.length > 0
                const isLeaf = !node.servCatalogChildren?.length

                if (isLeaf || isComboUnit) {
                    newState[key] = idsSet.has(String(node.id))
                } else {
                    sync(node.servCatalogChildren!)
                    newState[key] = node.servCatalogChildren!.every((child) => {
                        const childKey = child.servCode ? `${child.servCode}-${child.id}` : String(child.id)
                        return newState[childKey]
                    })
                }
            })
        }
        sync(localServices)

        // Prevent unnecessary state updates to avoid infinite loops
        setCheckedState((prev) => {
            if (JSON.stringify(prev) === JSON.stringify(newState)) return prev
            return newState
        })
        setIsSynced(true)
    }, [selectedIds, localServices])

    // 3. handleCheck (Giữ nguyên)
    const handleCheck = useCallback(
        (service: CusServiceCatalogResType, checked: boolean) => {
            if (view) return

            setCheckedState((prev) => {
                const next = { ...prev }
                const cascadeDown = (n: CusServiceCatalogResType) => {
                    const k = n.servCode ? `${n.servCode}-${n.id}` : String(n.id)
                    next[k] = checked
                    n.servCatalogChildren?.forEach(cascadeDown)
                }
                cascadeDown(service)

                let current = service
                while (true) {
                    const currentKey = current.servCode ? `${current.servCode}-${current.id}` : String(current.id)
                    const parent = parentMap.get(currentKey)
                    if (!parent) break
                    const parentKey = parent.servCode ? `${parent.servCode}-${parent.id}` : String(parent.id)
                    const allChildrenChecked = parent.servCatalogChildren!.every((c) => {
                        const childKey = c.servCode ? `${c.servCode}-${c.id}` : String(c.id)
                        return next[childKey]
                    })
                    if (next[parentKey] === allChildrenChecked) break
                    next[parentKey] = allChildrenChecked
                    current = parent
                }
                return next
            })
        },
        [parentMap]
    )

    useEffect(() => {
        if (view) return
        if (!isSynced && selectedIds && selectedIds.length > 0) return

        // If we have no checkedState and we are just starting, we might want to wait?
        // But logic below handles empty state fine

        const selectedLeafs: CusServiceCatalogResType[] = []
        let total = 0

        const calculate = (nodes: CusServiceCatalogResType[]) => {
            nodes.forEach((node) => {
                const key = node.servCode ? `${node.servCode}-${node.id}` : String(node.id)
                const isComboUnit =
                    (node.servModeId === 3 || node.servModeId === 4) &&
                    node.servCatalogChildren &&
                    node.servCatalogChildren.length > 0

                if (!node.servCatalogChildren?.length || isComboUnit) {
                    if (checkedState[key]) {
                        const price = Number(node.servPrice) || 0
                        const qty = Number(node.quantity) || 1

                        selectedLeafs.push({
                            ...node,
                            quantity: qty
                        })

                        total += price * qty
                    }
                } else {
                    calculate(node.servCatalogChildren)
                }
            })
        }

        calculate(localServices)

        const signature = JSON.stringify(
            selectedLeafs.map((s) => ({
                id: s.id,
                price: s.servPrice,
                quantity: s.quantity,
                qdContractorName: s.qdContractorName,
                qdContractorPrice: s.qdContractorPrice
            }))
        )

        // Only trigger update if signature changed and we have valid data/loading logic settled
        if (signature !== prevSelectionRef.current && !isLoading) {
            prevSelectionRef.current = signature
            onSelectionChange?.(selectedLeafs, total, localServices)
        }
    }, [checkedState, localServices, onSelectionChange, isLoading, isSynced, selectedIds])

    const handleUpdateField = useCallback((id: number, field: string, value: any) => {
        if (view) return

        if (field === 'servPrice') {
            onChangePrice(true)
        }

        setLocalServices((prev) => {
            const updateRecursive = (nodes: any[]): any[] => {
                return nodes.map((node) => {
                    if (node.id === id) return { ...node, [field]: value }
                    if (node.servCatalogChildren?.length) {
                        return { ...node, servCatalogChildren: updateRecursive(node.servCatalogChildren) }
                    }
                    return node
                })
            }
            return updateRecursive(prev)
        })
    }, [])

    if (isLoading) {
        return (
            <div className={cn('flex flex-col items-center justify-center h-full p-8 gap-2', className)}>
                <Loader2 className='h-8 w-8 animate-spin text-primary' />
                <span className='text-sm text-gray-500'>Đang tải chỉ tiêu...</span>
            </div>
        )
    }

    if (localServices.length === 0) return <div className='p-4 text-center text-gray-500'>Không có dữ liệu</div>

    return (
        <div className={cn('flex flex-col', className)}>
            {/* CHỈNH SỬA: Map từ localServices thay vì services */}
            {localServices.map((node) => (
                <TreeNode
                    key={node.servCode ? `${node.servCode}-${node.id}` : String(node.id)}
                    node={node}
                    level={0}
                    checkedState={checkedState}
                    onCheck={handleCheck}
                    onUpdateField={handleUpdateField}
                    view={view}
                />
            ))}
        </div>
    )
}

// const TreeNode = ({ node, level, checkedState, onCheck, onUpdateField, index = 0, view }: TreeNodeProps) => {
//     const [isExpanded, setIsExpanded] = useState(true)
//     const hasChildren = node.servCatalogChildren && node.servCatalogChildren.length > 0
//     // Tạo key unique bằng cách kết hợp servCode và id
//     const key = node.servCode ? `${node.servCode}-${node.id}` : String(node.id)
//     const isChecked = !!checkedState[key]

//     // Calculate sticky top position based on level (each level adds ~34px height)
//     const stickyTop = hasChildren ? level * 34 : 0

//     return (
//         <div className={cn('flex flex-col', level === 0 && 'border-b border-dashed border-gray-200  last:border-0')}>
//             <div
//                 className={cn(
//                     'flex items-center gap-3  rounded px-2 -mx-2 transition-colors',
//                     isChecked
//                         ? 'bg-blue-50 border-blue-100 border'
//                         : level > 0
//                         ? index % 2 === 0
//                             ? 'bg-white'
//                             : 'bg-gray-100/50'
//                         : 'hover:bg-gray-50',
//                     hasChildren && 'sticky z-10 bg-white '
//                 )}
//                 style={hasChildren ? { top: `${stickyTop}px` } : undefined}
//             >
//                 <div className={cn('flex items-center gap-2 flex-1 px-5', level === 0 && 'py-1.5')}>
//                     {hasChildren ? (
//                         <Button
//                             variant='ghost'
//                             size='icon'
//                             className='h-5 w-5 p-0'
//                             onClick={() => setIsExpanded(!isExpanded)}
//                             type='button'
//                         >
//                             {isExpanded ? <ChevronDown className='h-4 w-4' /> : <ChevronRight className='h-4 w-4' />}
//                         </Button>
//                     ) : (
//                         <span className='w-5' />
//                     )}

//                     <Checkbox
//                         checked={isChecked}
//                         onCheckedChange={(c) => {
//                             if (view) return
//                             onCheck(node, c as boolean)
//                         }}
//                     />

//                     <div
//                         className={cn('flex   items-center gap-2 flex-1', !view && 'cursor-pointer ')}
//                         onClick={() => {
//                             if (view) return
//                             onCheck(node, !isChecked)
//                         }}
//                     >
//                         <span className={cn('text-sm', level === 0 ? 'font-semibold mt-1 text-gray-800' : 'text-gray-700')}>
//                             {node.servName}
//                         </span>
//                         {level === 0 && node?.servTypeInfo && (
//                             <span className='text-primary font-bold text-[12px] opacity-70'>{`(Thuộc phân loại: ${node.servTypeInfo.stName})`}</span>
//                         )}
//                     </div>
//                 </div>

//                 {!hasChildren && (
//                     <div className='flex items-center gap-3' onClick={(e) => e.stopPropagation()}>
//                         <QuantityInput
//                             disabled={view}
//                             value={node?.quantity ?? 1}
//                             onChange={(newQty) => onUpdateField(node.id, 'quantity', newQty)}
//                         />
//                         <PriceCol
//                             width='w-[100px] text-primary'
//                             disabled={view}
//                             initialPrice={node.servPrice || 0}
//                             onChange={(newPrice) => onUpdateField(node.id, 'servPrice', newPrice)}
//                         />
//                         <QuotationInputs disabled={view} node={node} onUpdateField={onUpdateField} />

//                         <PriceCol
//                             disabled={view}
//                             width='w-[100px] text-primary'
//                             initialPrice={node.qdContractorPrice || 0}
//                             onChange={(newPrice) => onUpdateField(node.id, 'qdContractorPrice', newPrice)}
//                         />
//                     </div>
//                 )}
//             </div>

//             {hasChildren && isExpanded && (
//                 <div className='ml-[18px] pl-4 border-l border-gray-200 flex flex-col mt-1'>
//                     {node.servCatalogChildren!.map((child: any, idx: number) => (
//                         <TreeNode
//                             key={child.servCode ? `${child.servCode}-${child.id}` : String(child.id)}
//                             node={child}
//                             view={view}
//                             level={level + 1}
//                             checkedState={checkedState}
//                             onCheck={onCheck}
//                             onUpdateField={onUpdateField}
//                             index={idx} // Truyền index vào để zebra-striping hoạt động
//                         />
//                     ))}
//                 </div>
//             )}
//         </div>
//     )
// }
