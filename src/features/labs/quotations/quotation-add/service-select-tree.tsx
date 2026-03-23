import { useState, useMemo, useEffect, useDeferredValue } from 'react'
import { Checkbox } from '~/shadcn/checkbox'
import { Input } from '~/shadcn/input'
import { ChevronRight, ChevronDown } from 'lucide-react'
import type { CusServiceCatalogResType } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.type'

interface ServiceSelectTreeProps {
    services: CusServiceCatalogResType[] // Filtered services for display
    allServices?: CusServiceCatalogResType[] // All services (unfiltered) for selection tracking
    selectedServices: CusServiceCatalogResType[]
    onSelectionChange: (services: CusServiceCatalogResType[]) => void
    className?: string
    defaultQuantity?: number
    disableQuantityEdit?: boolean
    highlightId?: number
}

interface TreeNodeProps {
    node: CusServiceCatalogResType
    level: number
    selectedIds: Set<number>
    expandedIds: Set<number>
    serviceDataMap: Record<
        number,
        {
            qdContractorName?: string
            qdContractorPrice?: number
            quantity?: number
            isFastTest?: boolean
            isUrgentTest?: boolean
        }
    >
    selectedServices: CusServiceCatalogResType[] // Add this to access updated quantities
    onToggleSelect: (node: CusServiceCatalogResType, checked: boolean) => void
    onToggleExpand: (id: number) => void
    onUpdateData: (id: number, field: string, value: any) => void
    onBatchUpdateData: (ids: number[], field: 'isFastTest' | 'isUrgentTest', value: boolean) => void
    searchQuery: string
    defaultQuantity?: number
    disableQuantityEdit?: boolean
    highlightId?: number
    parentServModeId?: number // Track parent's servModeId
}

// Helper to get all descendant IDs
const getDescendantIds = (node: CusServiceCatalogResType): number[] => {
    let ids: number[] = []
    if (node.servCatalogChildren) {
        node.servCatalogChildren.forEach((child) => {
            const isComboUnit =
                (child.servModeId === 3 || child.servModeId === 4) &&
                child.servCatalogChildren &&
                child.servCatalogChildren.length > 0
            if (!child.servCatalogChildren || child.servCatalogChildren.length === 0 || isComboUnit) {
                ids.push(child.id)
            } else {
                ids = [...ids, ...getDescendantIds(child)]
            }
        })
    }
    return ids
}

const escapeRegExp = (string: string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const FormattedNumberInput = ({
    value,
    onChange,
    disabled,
    placeholder,
    className
}: {
    value: number | undefined
    onChange: (value: number) => void
    disabled?: boolean
    placeholder?: string
    className?: string
}) => {
    const [localValue, setLocalValue] = useState(value ? value.toLocaleString('vi-VN') : '')

    useEffect(() => {
        setLocalValue(value ? value.toLocaleString('vi-VN') : '')
    }, [value])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/\D/g, '')
        if (!raw) {
            setLocalValue('')
            return
        }
        const num = parseInt(raw, 10)
        setLocalValue(num.toLocaleString('vi-VN'))
    }

    const handleBlur = () => {
        const raw = localValue.replace(/\D/g, '')
        const num = raw ? parseInt(raw, 10) : 0
        if (num !== (value || 0)) {
            onChange(num)
        }
    }

    return (
        <Input
            type='text'
            placeholder={placeholder}
            value={localValue}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={disabled}
            className={className}
        />
    )
}

function TreeNode({
    node,
    level,
    selectedIds,
    expandedIds,
    serviceDataMap,
    selectedServices,
    onToggleSelect,
    onToggleExpand,
    onUpdateData,
    onBatchUpdateData,
    searchQuery,
    defaultQuantity = 1,
    disableQuantityEdit = false,
    highlightId,
    parentServModeId
}: TreeNodeProps) {
    const hasChildren = node.servCatalogChildren && node.servCatalogChildren.length > 0
    const isExpanded = expandedIds.has(node.id)
    const isLeaf = !hasChildren
    const isHighlighted = highlightId === node.id

    // Check if this is a combo parent (servModeId = 3)
    const isComboParent = node.servModeId === 3 && hasChildren
    const isPackagePrice = node.servModeId === 4 && hasChildren
    // Check if this node is a DIRECT child of a combo parent (parentServModeId = 3)
    // const isComboChild = parentServModeId === 3 && !hasChildren
    const isComboChild = (parentServModeId === 3 || parentServModeId === 4) && !hasChildren

    // Calculate selection state
    const descendantIds = useMemo(() => getDescendantIds(node), [node])
    const selectedDescendants = useMemo(
        () => (isLeaf ? [] : descendantIds.filter((id) => selectedIds.has(id))),
        [isLeaf, descendantIds, selectedIds]
    )
    const isParentTN =
        !isLeaf && selectedDescendants.length > 0 && selectedDescendants.every((id) => !!serviceDataMap[id]?.isFastTest)
    const isParentTK =
        !isLeaf && selectedDescendants.length > 0 && selectedDescendants.every((id) => !!serviceDataMap[id]?.isUrgentTest)

    let isChecked = false
    let isIndeterminate = false

    if (isLeaf) {
        isChecked = selectedIds.has(node.id)
    } else if (isComboParent || isPackagePrice) {
        // For combo parent: check if combo itself is selected
        isChecked = selectedIds.has(node.id)
    } else {
        // For regular parent: check children selection
        const selectedCount = descendantIds.filter((id) => selectedIds.has(id)).length
        const totalCount = descendantIds.length

        if (totalCount > 0) {
            isChecked = selectedCount === totalCount
            isIndeterminate = selectedCount > 0 && selectedCount < totalCount
        }
    }

    // Highlight search query
    const displayName = useMemo(() => {
        if (!searchQuery) return node.servName
        const escapedQuery = escapeRegExp(searchQuery)
        const parts = node.servName.split(new RegExp(`(${escapedQuery})`, 'gi'))
        return parts.map((part, i) =>
            part.toLowerCase() === searchQuery.toLowerCase() ? (
                <span key={i} style={{ backgroundColor: 'yellow' }} className='text-gray-900 rounded-[1px]'>
                    {part}
                </span>
            ) : (
                part
            )
        )
    }, [node.servName, searchQuery])

    const displayCode = useMemo(() => {
        if (!node.servCode) return null
        if (!searchQuery) return node.servCode
        const escapedQuery = escapeRegExp(searchQuery)
        const parts = node.servCode.split(new RegExp(`(${escapedQuery})`, 'gi'))
        return parts.map((part, i) =>
            part.toLowerCase() === searchQuery.toLowerCase() ? (
                <span style={{ backgroundColor: 'yellow' }} key={i} className='text-gray-900 rounded-[1px]'>
                    {part}
                </span>
            ) : (
                part
            )
        )
    }, [node.servCode, searchQuery])

    const currentData = serviceDataMap?.[node.id] || {}

    // Get quantity from selectedServices
    const selectedService = selectedServices.find((s) => s.id === node.id)
    const displayQuantity = selectedService?.quantity || currentData.quantity || defaultQuantity || 1

    // Calculate price - combo uses its own price, not sum of children
    let basePrice = node.servPrice || 0
    let effectivePrice = basePrice

    // Apply test multipliers (works for both combo and regular services)
    if (currentData.isFastTest) effectivePrice = basePrice * 1.5
    if (currentData.isUrgentTest) effectivePrice = basePrice * 2.0

    // For combo parent: show inputs. For combo children: only show name
    const showInputs = isComboParent || isPackagePrice || (isLeaf && !isComboChild)

    // For combo parent: enable inputs when combo itself is selected
    // For regular nodes: enable when the node itself is selected
    const isInputEnabled = selectedIds.has(node.id)

    return (
        <div id={`service-node-${node.id}`} className='transition-all duration-500'>
            <div
                className={`flex items-center gap-2 py-1 px-3 hover:bg-gray-50 border-b group
                ${isHighlighted ? 'bg-yellow-100 ring-2 ring-yellow-400 z-10' : isChecked ? 'bg-blue-50' : 'bg-white'}
                ${hasChildren ? 'sticky z-20 shadow-sm' : ''} 
                ${isComboParent || isPackagePrice ? 'bg-purple-50 font-semibold' : ''}
                `}
                style={{
                    paddingLeft: `${level * 20 + 12}px`,
                    top: hasChildren ? `${level * 0}px` : 'auto'
                }}
            >
                {/* Expand/Collapse Icon */}
                {hasChildren ? (
                    <button
                        type='button'
                        onClick={() => onToggleExpand(node.id)}
                        className='w-4 h-4 flex items-center justify-center text-gray-500 hover:text-gray-700'
                    >
                        {isExpanded ? <ChevronDown className='w-4 h-4' /> : <ChevronRight className='w-4 h-4' />}
                    </button>
                ) : (
                    <div className='w-4' />
                )}

                {/* Checkbox - only for non-combo-children */}
                {!isComboChild ? (
                    <Checkbox
                        checked={isIndeterminate ? 'indeterminate' : isChecked}
                        onCheckedChange={(checked) => onToggleSelect(node, !!checked)}
                        className='shrink-0'
                    />
                ) : (
                    <div className='w-4' />
                )}

                {/* Service Info */}
                <div
                    className='flex-1 flex items-center justify-between min-w-0 gap-4 cursor-pointer'
                    onClick={(e) => {
                        if ((e.target as HTMLElement).tagName === 'INPUT') return
                        if (!isComboChild) {
                            onToggleSelect(node, !isChecked)
                        }
                    }}
                >
                    <div className='flex-1 min-w-0'>
                        <span
                            className={`text-sm transition-colors ${
                                isComboParent || isPackagePrice
                                    ? 'font-bold text-green-600 text-sm'
                                    : hasChildren
                                      ? 'font-semibold text-gray-900 hover:text-blue-600'
                                      : 'text-gray-700 hover:text-blue-600'
                            }`}
                        >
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
                            {displayName}
                        </span>
                        {displayCode && <span className='text-xs text-gray-500 ml-2'>({displayCode})</span>}
                    </div>

                    {/* Columns - only show inputs for combo parent or regular leaf nodes */}
                    <div className='flex items-center gap-2 shrink-0'>
                        {/* Quantity (SL) */}
                        <div className='w-[50px] flex justify-center'>
                            {showInputs && (
                                <Input
                                    type='number'
                                    min={1}
                                    value={displayQuantity}
                                    onChange={(e) => onUpdateData(node.id, 'quantity', Number(e.target.value))}
                                    className='h-7 w-[50px] text-center text-xs px-1'
                                    disabled={!isInputEnabled || disableQuantityEdit}
                                />
                            )}
                        </div>

                        {/* Contractor Name */}
                        <div className='w-[120px]'>
                            {showInputs && (
                                <Input
                                    placeholder='Tên thầu'
                                    defaultValue={currentData.qdContractorName || ''}
                                    onBlur={(e) => onUpdateData(node.id, 'qdContractorName', e.target.value)}
                                    className='h-7 w-full text-xs'
                                    disabled={!isInputEnabled}
                                />
                            )}
                        </div>

                        {/* Contractor Price */}
                        <div className='w-[100px]'>
                            {showInputs && (
                                <FormattedNumberInput
                                    placeholder='Giá thầu'
                                    value={currentData.qdContractorPrice}
                                    onChange={(val) => onUpdateData(node.id, 'qdContractorPrice', val)}
                                    className='h-7 w-full text-xs text-right'
                                    disabled={!isInputEnabled}
                                />
                            )}
                        </div>

                        {/* Fast Test (TN) */}
                        <div className='w-[30px] flex justify-center'>
                            {showInputs &&
                                (isComboParent || isPackagePrice || !hasChildren ? (
                                    <input
                                        type='checkbox'
                                        className='h-4 w-4 cursor-pointer align-middle'
                                        checked={!!currentData.isFastTest}
                                        onChange={(e) => onUpdateData(node.id, 'isFastTest', e.target.checked)}
                                        disabled={!isInputEnabled}
                                    />
                                ) : (
                                    <input
                                        type='checkbox'
                                        className='h-4 w-4 cursor-pointer align-middle'
                                        checked={!!isParentTN}
                                        onChange={(e) => {
                                            if (selectedDescendants.length)
                                                onBatchUpdateData(selectedDescendants, 'isFastTest', e.target.checked)
                                        }}
                                        disabled={selectedDescendants.length === 0}
                                        title='Chọn tất cả TN của nhóm'
                                    />
                                ))}
                        </div>

                        {/* Urgent Test (TK) */}
                        <div className='w-[30px] flex justify-center'>
                            {showInputs &&
                                (isComboParent || isPackagePrice || !hasChildren ? (
                                    <input
                                        type='checkbox'
                                        className='h-4 w-4 cursor-pointer align-middle'
                                        checked={!!currentData.isUrgentTest}
                                        onChange={(e) => onUpdateData(node.id, 'isUrgentTest', e.target.checked)}
                                        disabled={!isInputEnabled}
                                    />
                                ) : (
                                    <input
                                        type='checkbox'
                                        className='h-4 w-4 cursor-pointer align-middle'
                                        checked={!!isParentTK}
                                        onChange={(e) => {
                                            if (selectedDescendants.length)
                                                onBatchUpdateData(selectedDescendants, 'isUrgentTest', e.target.checked)
                                        }}
                                        disabled={selectedDescendants.length === 0}
                                        title='Chọn tất cả TK của nhóm'
                                    />
                                ))}
                        </div>

                        {/* Unit Price */}
                        <div className='w-[90px] text-right'>
                            {showInputs && (
                                <span
                                    className={`text-sm font-medium ${isComboParent || isPackagePrice ? 'text-purple-700 font-bold text-sm' : 'text-blue-600'}`}
                                >
                                    {effectivePrice?.toLocaleString('vi-VN')}đ
                                </span>
                            )}
                        </div>

                        {/* Total */}
                        <div className='w-[100px] text-right'>
                            {showInputs && (
                                <span
                                    className={`text-sm font-bold ${isComboParent || isPackagePrice ? 'text-purple-700 text-base' : 'text-green-600'}`}
                                >
                                    {(effectivePrice * displayQuantity).toLocaleString('vi-VN')}đ
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Children */}
            {hasChildren && isExpanded && (
                <div>
                    {node.servCatalogChildren!.map((child) => (
                        <TreeNode
                            key={child.id}
                            node={child}
                            level={level + 1}
                            selectedIds={selectedIds}
                            expandedIds={expandedIds}
                            serviceDataMap={serviceDataMap}
                            selectedServices={selectedServices}
                            onToggleSelect={onToggleSelect}
                            onToggleExpand={onToggleExpand}
                            onUpdateData={onUpdateData}
                            onBatchUpdateData={onBatchUpdateData}
                            searchQuery={searchQuery}
                            defaultQuantity={defaultQuantity}
                            disableQuantityEdit={disableQuantityEdit}
                            highlightId={highlightId}
                            parentServModeId={node.servModeId}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export function ServiceSelectTree({
    services,
    allServices, // All services (unfiltered) for selection tracking
    selectedServices,
    onSelectionChange,
    className,
    defaultQuantity = 1,
    disableQuantityEdit = false,
    highlightId
}: ServiceSelectTreeProps) {
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
    const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set())
    const [serviceDataMap, setServiceDataMap] = useState<
        Record<
            number,
            {
                qdContractorName?: string
                qdContractorPrice?: number
                quantity?: number
                isFastTest?: boolean
                isUrgentTest?: boolean
            }
        >
    >({})
    const [searchQuery, setSearchQuery] = useState('')
    const [showSelectedOnly, setShowSelectedOnly] = useState(false)

    // Performance optimization: Deferred query reduces lag by separating input update from tree filtering
    const deferredQuery = useDeferredValue(searchQuery)

    // Sync from props - Fix: Replace instead of blind merge to allow unchecking
    useEffect(() => {
        // Create new ID set from props
        const newIds = new Set(selectedServices.map((s) => s.id))
        setSelectedIds(newIds)

        // Create new data map from props
        const newDataMap: Record<
            number,
            {
                qdContractorName?: string
                qdContractorPrice?: number
                quantity?: number
                isFastTest?: boolean
                isUrgentTest?: boolean
            }
        > = {}

        selectedServices.forEach((s: any) => {
            newDataMap[s.id] = {
                qdContractorName: s.qdContractorName,
                qdContractorPrice: s.qdContractorPrice,
                quantity: s.quantity || defaultQuantity || 1,
                isFastTest: s.isFastTest,
                isUrgentTest: s.isUrgentTest
            }
        })

        setServiceDataMap(newDataMap)
    }, [selectedServices, defaultQuantity])

    // Filter tree to show only selected nodes and their parents
    const filterSelectedTree = (nodes: CusServiceCatalogResType[]): CusServiceCatalogResType[] => {
        const result: CusServiceCatalogResType[] = []

        nodes.forEach((node) => {
            const hasChildren = node.servCatalogChildren && node.servCatalogChildren.length > 0
            const isNodeSelected = selectedIds.has(node.id)

            if (hasChildren) {
                // Special case for Combo Parent (servModeId === 3):
                // If the combo itself is selected, show it and ALL its children.
                if (node.servModeId === 3 && isNodeSelected) {
                    result.push(node)
                    return
                }

                // Recursively filter children
                const filteredChildren = filterSelectedTree(node.servCatalogChildren)

                // Include parent if it has any selected children
                if (filteredChildren.length > 0) {
                    result.push({
                        ...node,
                        servCatalogChildren: filteredChildren
                    })
                }
            } else {
                // Leaf node: include if selected
                if (isNodeSelected) {
                    result.push(node)
                }
            }
        })

        return result
    }

    // Filter tree based on search - Modified to "Hoist" matches
    const filterTree = (nodes: CusServiceCatalogResType[], query: string): CusServiceCatalogResType[] => {
        if (!query) return nodes

        const lowerQuery = query.toLowerCase()
        // Use a flat array for results at this level, effectively hoisting matches from non-matching parents
        const matches: CusServiceCatalogResType[] = []

        nodes.forEach((node) => {
            const matchesName = node.servName.toLowerCase().includes(lowerQuery)
            const matchesCode = node.servCode?.toLowerCase().includes(lowerQuery)

            if (matchesName || matchesCode) {
                // If parent matches, include it and ALL its children (no further filtering needed as per request)
                matches.push(node)
            } else if (node.servCatalogChildren && node.servCatalogChildren.length > 0) {
                // If parent doesn't match, check children
                // Recursively find matches in children and add them to the CURRENT level list (Hoisting)
                const childMatches = filterTree(node.servCatalogChildren, query)
                if (childMatches.length > 0) {
                    matches.push(...childMatches)
                }
            }
        })

        return matches
    }

    // Apply filters: first selected-only filter, then search filter
    const filteredServices = useMemo(() => {
        let result = services

        // Apply "show selected only" filter first
        if (showSelectedOnly) {
            result = filterSelectedTree(result)
        }

        // Then apply search filter
        if (deferredQuery) {
            result = filterTree(result, deferredQuery)
        }

        return result
    }, [services, showSelectedOnly, deferredQuery, selectedIds])

    // Helper to find path to a node
    const findPathToNode = (nodes: CusServiceCatalogResType[], targetId: number, path: number[] = []): number[] | null => {
        for (const node of nodes) {
            if (node.id === targetId) return path
            if (node.servCatalogChildren && node.servCatalogChildren.length > 0) {
                const foundPath = findPathToNode(node.servCatalogChildren, targetId, [...path, node.id])
                if (foundPath) return foundPath
            }
        }
        return null
    }

    // Auto-expand path to Highlighted ID
    useEffect(() => {
        if (highlightId && services.length > 0) {
            const path = findPathToNode(services, highlightId)
            if (path && path.length > 0) {
                setExpandedIds((prev) => {
                    const newSet = new Set(prev)
                    path.forEach((id) => newSet.add(id))
                    return newSet
                })
            }
        }
    }, [highlightId, services])

    // Effect to scroll to highlighted item
    useEffect(() => {
        if (highlightId) {
            // Need a slight delay to allow rendering
            const timer = setTimeout(() => {
                const element = document.getElementById(`service-node-${highlightId}`)
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }
            }, 300)
            return () => clearTimeout(timer)
        }
    }, [highlightId, services, deferredQuery])

    // Helper to trigger callback
    const triggerChange = (
        newSelectedIds: Set<number>,
        newServiceDataMap: Record<
            number,
            {
                qdContractorName?: string
                qdContractorPrice?: number
                quantity?: number
                isFastTest?: boolean
                isUrgentTest?: boolean
            }
        >
    ) => {
        // Helper to find node in tree (including parents)
        const findNodeById = (nodes: CusServiceCatalogResType[], targetId: number): CusServiceCatalogResType | null => {
            for (const node of nodes) {
                if (node.id === targetId) return node
                if (node.servCatalogChildren && node.servCatalogChildren.length > 0) {
                    const found = findNodeById(node.servCatalogChildren, targetId)
                    if (found) return found
                }
            }
            return null
        }

        const selected: CusServiceCatalogResType[] = []

        newSelectedIds.forEach((id) => {
            // Try to find in allServices first (includes combo parents)
            const node = findNodeById(allServices || services, id)
            if (node) {
                const data = newServiceDataMap[id] || {}
                selected.push({
                    ...node,
                    qdContractorName: data.qdContractorName || node.qdContractorName,
                    qdContractorPrice: data.qdContractorPrice || node.qdContractorPrice,
                    quantity: data.quantity || defaultQuantity || 1,
                    isFastTest: data.isFastTest,
                    isUrgentTest: data.isUrgentTest
                } as CusServiceCatalogResType)
            } else {
                // Not found in tree - Preserve if it already exists in current prop (handle custom services)
                const existing = (selectedServices as any[]).find((s) => s.id === id)
                if (existing) {
                    selected.push(existing)
                }
            }
        })

        onSelectionChange(selected)
    }

    const handleToggleSelect = (node: CusServiceCatalogResType, checked: boolean) => {
        const newSet = new Set(selectedIds)

        const toggleNode = (n: CusServiceCatalogResType, state: boolean) => {
            // const isCombo = n.servModeId === 3 && n.servCatalogChildren && n.servCatalogChildren.length > 0

            const isCombo =
                (n.servModeId === 3 || n.servModeId === 4) && n.servCatalogChildren && n.servCatalogChildren.length > 0

            if (!n.servCatalogChildren || n.servCatalogChildren.length === 0) {
                // Leaf node
                if (state) newSet.add(n.id)
                else newSet.delete(n.id)
            } else if (isCombo) {
                // Combo parent: add/remove combo unit itself
                if (state) newSet.add(n.id)
                else newSet.delete(n.id)

                // Also recurse to all descendants to keep state "thoroughly" clean
                // This ensures that when a parent or combo is unchecked, ALL sub-items are removed.
                n.servCatalogChildren.forEach((child) => toggleNode(child, state))
            } else {
                // Regular parent: toggle all children
                n.servCatalogChildren.forEach((child) => toggleNode(child, state))
            }
        }

        toggleNode(node, checked)

        setSelectedIds(newSet)
        triggerChange(newSet, serviceDataMap)
    }

    const handleUpdateData = (id: number, field: string, value: any) => {
        let updates: any = { [field]: value }

        // Exclusive logic (TN <-> TK)
        if (value === true) {
            if (field === 'isFastTest') updates.isUrgentTest = false
            if (field === 'isUrgentTest') updates.isFastTest = false
        }

        const newDataMap = {
            ...serviceDataMap,
            [id]: {
                ...serviceDataMap[id],
                ...updates
            }
        }
        setServiceDataMap(newDataMap)
        triggerChange(selectedIds, newDataMap)
    }

    const handleBatchUpdateData = (ids: number[], field: 'isFastTest' | 'isUrgentTest', value: boolean) => {
        const newMap = { ...serviceDataMap }

        ids.forEach((id) => {
            newMap[id] = {
                ...newMap[id],
                [field]: value,
                // Exclusive logic: if checking one, uncheck the other
                ...(value === true ? (field === 'isFastTest' ? { isUrgentTest: false } : { isFastTest: false }) : {})
            }
        })
        setServiceDataMap(newMap)
        triggerChange(selectedIds, newMap)
    }

    const handleToggleExpand = (id: number) => {
        setExpandedIds((prev) => {
            const newSet = new Set(prev)
            if (newSet.has(id)) {
                newSet.delete(id)
            } else {
                newSet.add(id)
            }
            return newSet
        })
    }

    return (
        <div className={`flex flex-col h-full bg-white relative overflow-hidden ${className}`}>
            <div className='h-8 bg-gray-100 border-b flex items-center justify-between gap-2 text-xs font-semibold text-gray-600 shrink-0'>
                <div className='rounded-none flex items-center gap-2'>
                    {/* Checkbox All */}
                    {/* <div className='w-4' />
                    <div className='w-[20px]' /> */}
                    {/* Search Input */}
                    <div className='relative w-[260px]'>
                        {/* <Search className='absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400' /> */}
                        <Input
                            placeholder='🔍 Tìm kiếm dịch vụ...'
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className='pl-3 pr-3 h-8 text-gray-600 text-xs bg-transparent! border-none! font-normal rounded-none focus:border-blue-500 focus:ring-0! focus:bg-white! transition-all placeholder:text-gray-600 placeholder:italic'
                        />
                    </div>
                    {/* Show Selected Only Switch */}
                    <div className='flex items-center gap-1.5 px-2 border-l border-gray-300'>
                        <label className='flex items-center gap-1.5 cursor-pointer'>
                            <input
                                type='checkbox'
                                checked={showSelectedOnly}
                                onChange={(e) => setShowSelectedOnly(e.target.checked)}
                                className='w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 focus:ring-1'
                            />
                            <span className='text-xs text-gray-600 font-normal whitespace-nowrap'>Chỉ hiển thị đã chọn</span>
                        </label>
                    </div>
                </div>
                <div className='flex items-center gap-2 pr-3 shrink-0'>
                    <div className='w-[50px] text-center'>SL</div>
                    <div className='w-[120px]'>Tên thầu</div>
                    <div className='w-[100px]'>Giá thầu</div>
                    <div className='w-[30px] text-center'>TN</div>
                    <div className='w-[30px] text-center'>TK</div>
                    <div className='w-[90px] text-right'>Đơn giá</div>
                    <div className='w-[100px] text-right'>Tổng</div>
                </div>
            </div>

            <div className='flex-1 overflow-y-scroll bg-white relative'>
                <div className=''>
                    {filteredServices.length > 0 ? (
                        filteredServices.map((node) => (
                            <TreeNode
                                key={node.id}
                                node={node}
                                level={0}
                                selectedIds={selectedIds}
                                expandedIds={expandedIds}
                                serviceDataMap={serviceDataMap}
                                selectedServices={selectedServices}
                                onToggleSelect={handleToggleSelect}
                                onToggleExpand={handleToggleExpand}
                                onUpdateData={handleUpdateData}
                                onBatchUpdateData={handleBatchUpdateData}
                                searchQuery={deferredQuery}
                                defaultQuantity={defaultQuantity}
                                disableQuantityEdit={disableQuantityEdit}
                                highlightId={highlightId}
                                parentServModeId={undefined}
                            />
                        ))
                    ) : (
                        <div className='text-center text-gray-500 py-8'>
                            Không tìm thấy dịch vụ nào (hoặc phân loại chưa được chọn)
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

// export function ServiceTreePopup({ open, onClose, services, initialSelectedServices = [], onConfirm }: ServiceTreePopupProps) {
//     const [selectedServices, setSelectedServices] = useState<CusServiceCatalogResType[]>(initialSelectedServices)

//     console.log('initialSelectedServices', initialSelectedServices)

//     // Reset state when popup opens
//     useEffect(() => {
//         if (open) {
//             setSelectedServices(initialSelectedServices)
//         }
//     }, [open, initialSelectedServices])

//     const handleCancel = () => {
//         onClose()
//     }

//     return (
//         <Dialog open={open} onOpenChange={handleCancel}>
//             <DialogContent className='max-w-4xl max-h-[90vh] flex flex-col h-[80vh]'>
//                 <DialogHeader>
//                     <DialogTitle>Chọn dịch vụ hàng loạt</DialogTitle>
//                 </DialogHeader>

//                 <ServiceSelectTree
//                     services={services}
//                     selectedServices={selectedServices}
//                     onSelectionChange={setSelectedServices}
//                     className='flex-1 overflow-hidden'
//                 />

//                 <DialogFooter className='mt-4 shrink-0'>
//                     <Button type='button' variant='outline' onClick={handleCancel}>
//                         Hủy
//                     </Button>
//                     <Button
//                         type='button'
//                         onClick={() => {
//                             onConfirm(selectedServices)
//                             onClose()
//                         }}
//                     >
//                         Xác nhận ({selectedServices.length})
//                     </Button>
//                 </DialogFooter>
//             </DialogContent>
//         </Dialog>
//     )
// }
