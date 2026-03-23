import { useQuery } from '@tanstack/react-query'
import { ChevronDown, ChevronRight, Plus, Trash2, X } from 'lucide-react'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { customerServiceCatalogApi } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.api'
import { Button } from '~/shadcn/button'

import type { CusServiceCatalogResType } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.type'
import { ServiceSelectTree } from './service-select-tree'

export interface Sample {
    id: string
    name?: string // For individual sample (legacy/fallback)
    sampleNames?: string[] // For grouped samples (primary)
    originalSampleIds?: number[] // For tracking existing IDs
    services: CusServiceCatalogResType[]
    isGrouped?: boolean // Always true effectively in new design
}

// New: Section always supports multiple sample names (tags)
interface SampleSection {
    id: string
    servTypeId?: number // Service Type filter
    sampleNames: string[] // List of sample tags
    originalSampleIds: number[] // List of sample IDs
    services: CusServiceCatalogResType[]
    isExpanded?: boolean
    manualQuantity?: number // User-specified bulk quantity
    // Removed currentInput from state to avoid re-renders
}

interface SampleSearchSelectionProps {
    onSelectionChange?: (selected: CusServiceCatalogResType[], total: number, samples: Sample[], totalTests?: number) => void
    onChangePrice: (val: boolean) => void
    onGroupModeChange?: (val: boolean) => void
    servTypeId?: string
    isSimpleMode?: boolean
    initialSamples?: Sample[]
    hideAddButton?: boolean
    stickyTopOffset?: number | string
    validationErrors?: Record<string, string>
    onClearValidationError?: (sectionId: string) => void
    excludeServTypeId?: number | number[] // New prop
}

export interface SampleSearchSelectionHandle {
    handleAddSection: () => void
    collapseAll: () => void
    focusToFirstSample: () => void
    highlightService: (id: number) => void
}

// Editable Chip Component - Extracted to avoid Hooks in loop
interface EditableChipProps {
    name: string
    onSave: (newName: string) => void
    onRemove: () => void
    onAfterSave?: () => void // Callback to refocus main input
}

const EditableChip = ({ name, onSave, onRemove, onAfterSave }: EditableChipProps) => {
    const [isEditing, setIsEditing] = useState(false)
    const [editValue, setEditValue] = useState(name)
    const editInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (isEditing && editInputRef.current) {
            editInputRef.current.focus()
            editInputRef.current.select()
        }
    }, [isEditing])

    useEffect(() => {
        setEditValue(name)
    }, [name])

    const handleSaveEdit = () => {
        if (editValue.trim() && editValue.trim() !== name) {
            onSave(editValue.trim())
        }
        setIsEditing(false)
        // Refocus main input after saving
        onAfterSave?.()
    }

    const handleCancelEdit = () => {
        setEditValue(name)
        setIsEditing(false)
    }

    return (
        <div className='flex items-center gap-1 bg-blue-500 text-white border border-blue-200 px-2 py-0.5 rounded text-sm'>
            {isEditing ? (
                <input
                    ref={editInputRef}
                    type='text'
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                        e.stopPropagation()
                        if (e.key === 'Enter') {
                            handleSaveEdit()
                        } else if (e.key === 'Escape') {
                            handleCancelEdit()
                        }
                    }}
                    onBlur={handleSaveEdit}
                    onClick={(e) => e.stopPropagation()}
                    className='bg-white border border-green-300 rounded px-1 outline-none text-sm min-w-[80px]'
                />
            ) : (
                <span
                    className='cursor-pointer hover:underline'
                    onClick={(e) => {
                        e.stopPropagation()
                        setIsEditing(true)
                    }}
                >
                    {name}
                </span>
            )}
            <button
                type='button'
                className='text-white font-bold hover:text-gray-200'
                onClick={(e) => {
                    e.stopPropagation()
                    onRemove()
                }}
            >
                <X className='w-3 h-3' />
            </button>
        </div>
    )
}

export const SampleSearchSelection = forwardRef<SampleSearchSelectionHandle, SampleSearchSelectionProps>(
    (
        {
            onSelectionChange,
            onChangePrice,
            onGroupModeChange,
            servTypeId,
            isSimpleMode = false,
            hideAddButton = false,
            initialSamples = [],
            stickyTopOffset = 0,
            validationErrors,
            onClearValidationError,
            excludeServTypeId
        },
        ref
    ) => {
        // New structure: array of sections
        const [sections, setSections] = useState<SampleSection[]>([])
        const [highlightId, setHighlightId] = useState<number | undefined>()
        const [activeSectionId, setActiveSectionId] = useState<string>('')

        // Initialize with one default section on mount or from initialSamples
        useEffect(() => {
            if (initialSamples.length > 0) {
                // When initialSamples has data (e.g., edit mode), always use it
                const newSections = initialSamples.map((s) => ({
                    id: s.id,
                    sampleNames: s.sampleNames || (s.name ? [s.name] : []),
                    originalSampleIds: s.originalSampleIds || [],
                    services: s.services,
                    isExpanded: true
                }))
                setSections(newSections)
            } else if (sections.length === 0) {
                // Only create default empty section if no sections exist and no initialSamples
                setSections([
                    {
                        id: crypto.randomUUID(),
                        sampleNames: [],
                        originalSampleIds: [],
                        services: [],
                        isExpanded: true
                    }
                ])
            }
        }, [initialSamples])

        // Add new section
        const handleAddSection = useCallback(() => {
            const newSection: SampleSection = {
                id: crypto.randomUUID(),
                sampleNames: [],
                originalSampleIds: [],
                services: [],
                isExpanded: true
            }
            setSections((prev) => [
                ...prev.map((s) => ({ ...s, isExpanded: false })), // Collapse all existing sections
                newSection
            ])
            setActiveSectionId(newSection.id)

            // Focus new section input
            setTimeout(() => {
                document.getElementById(`tag-input-${newSection.id}`)?.focus()
            }, 100)
        }, [])

        useImperativeHandle(ref, () => ({
            handleAddSection
        }))

        // Get active section's servTypeId for search
        const activeSection = sections.find((s) => s.id === activeSectionId)
        const activeServTypeId = servTypeId ? Number(servTypeId) : undefined

        // Data for Tree Popup - Load ALL services once (client-side filtering)
        const { data: allTreeServices = [], isLoading: isLoadingServices } = useQuery({
            queryKey: ['service-tree-all'], // Fixed key - load once
            queryFn: () =>
                customerServiceCatalogApi.getAll({
                    // Không truyền ServTypeId - lấy tất cả
                    isActived: 1
                }),
            enabled: true,
            staleTime: 5 * 60 * 1000 // Cache 5 phút
        })

        // Client-side filtering based on servTypeId (RECURSIVE)
        const treeServices = useMemo(() => {
            console.log('🔍 Client-side filtering:', {
                activeServTypeId,
                excludeServTypeId,
                allTreeServicesCount: allTreeServices.length
            })

            const filterServiceTree = (services: CusServiceCatalogResType[]): CusServiceCatalogResType[] => {
                return services
                    .map((service) => {
                        // Check exclude filter first implies strict removal
                        if (excludeServTypeId) {
                            const excludes = Array.isArray(excludeServTypeId) ? excludeServTypeId : [excludeServTypeId]
                            // Convert both to number for safe comparison
                            if (service.servTypeId && excludes.some((e) => Number(e) === Number(service.servTypeId))) {
                                return null
                            }
                        }

                        // Check if current service matches active filter
                        // If no activeServTypeId (searching all), it matches (unless excluded above)
                        const serviceMatches = !activeServTypeId || service.servTypeId === activeServTypeId

                        // Recursively filter children
                        const filteredChildren = service.servCatalogChildren ? filterServiceTree(service.servCatalogChildren) : []

                        // Include service if:
                        // 1. It matches the filter, OR
                        // 2. It has children that match (keep parent to show hierarchy)
                        if (serviceMatches || filteredChildren.length > 0) {
                            return {
                                ...service,
                                servCatalogChildren: filteredChildren
                            }
                        }

                        return null
                    })
                    .filter((service): service is CusServiceCatalogResType => service !== null)
            }

            if (!activeServTypeId && !excludeServTypeId) {
                console.log('✅ No filter - returning all services')
                return allTreeServices
            }

            const filtered = filterServiceTree(allTreeServices)

            return filtered
        }, [allTreeServices, activeServTypeId, excludeServTypeId])

        // Handle bulk select
        const handleBulkSelect = useCallback(
            (selectedServices: CusServiceCatalogResType[], sectionId?: string) => {
                const targetId = sectionId || activeSectionId
                if (!targetId) return

                console.log('🔵 handleBulkSelect called:', {
                    targetId,
                    selectedServicesCount: selectedServices.length,
                    selectedServiceIds: selectedServices.map((s) => s.id)
                })

                setSections((prev) => {
                    const updatedSections = prev.map((section) => {
                        if (section.id !== targetId) return section

                        const existingMap = new Map(section.services.map((s) => [s.id, s]))
                        const currentQuantity = section.manualQuantity || section.sampleNames.length || 1 // Quantity based on manual override or samples

                        const updatedServices = selectedServices.map((popupService) => {
                            const existing = existingMap.get(popupService.id)

                            // Calculate Effective Price
                            const basePrice = Number(popupService.servPrice) || 0
                            let effectivePrice = basePrice
                            if (popupService.isUrgentTest) effectivePrice = basePrice * 2
                            else if (popupService.isFastTest) effectivePrice = basePrice * 1.5

                            if (existing) {
                                return {
                                    ...existing,
                                    qdContractorName: popupService.qdContractorName,
                                    qdContractorPrice: popupService.qdContractorPrice,
                                    quantity: popupService.quantity || existing.quantity,
                                    servPrice: effectivePrice,
                                    isFastTest: popupService.isFastTest,
                                    isUrgentTest: popupService.isUrgentTest
                                }
                            }
                            // New service: ALWAYS use currentQuantity (sample count)
                            return {
                                ...popupService,
                                quantity: currentQuantity, // Always use sample count for new services
                                servPrice: effectivePrice,
                                qdContractorName: popupService.qdContractorName || '',
                                qdContractorPrice: popupService.qdContractorPrice || 0
                            }
                        })

                        console.log('🟢 Section updated:', {
                            sectionId: section.id,
                            oldServicesCount: section.services.length,
                            newServicesCount: updatedServices.length
                        })

                        return {
                            ...section,
                            services: updatedServices
                        }
                    })

                    return updatedSections
                })

                if (selectedServices.length > 0) {
                    onClearValidationError?.(targetId)
                }
            },
            [activeSectionId, onClearValidationError]
        )

        // Remove section
        const handleRemoveSection = useCallback((sectionId: string) => {
            setSections((prev) => prev.filter((s) => s.id !== sectionId))
        }, [])

        // Toggle section expansion
        const handleToggleSectionExpand = useCallback((sectionId: string) => {
            setSections((prev) =>
                prev.map((section) => (section.id === sectionId ? { ...section, isExpanded: !section.isExpanded } : section))
            )
        }, [])

        // Handle chip input keydown (Uncontrolled for performance)
        const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, sectionId: string) => {
            if (e.key === 'Enter') {
                e.preventDefault()
                const inputEl = e.currentTarget
                const value = inputEl.value.trim()
                if (value) {
                    setSections((prev) =>
                        prev.map((section) => {
                            if (section.id === sectionId) {
                                const newNames = [...section.sampleNames, value]
                                const newOriginalIds = [...(section.originalSampleIds || []), 0]
                                const newQuantity = newNames.length // Quantity = số lượng mẫu

                                // Update all services' quantity
                                const updatedServices = section.services.map((service) => ({
                                    ...service,
                                    quantity: newQuantity
                                }))

                                return {
                                    ...section,
                                    sampleNames: newNames,
                                    originalSampleIds: newOriginalIds,
                                    manualQuantity: undefined, // Reset manual override on sample change
                                    services: updatedServices
                                }
                            }
                            return section
                        })
                    )
                    // Clear input and refocus
                    inputEl.value = ''
                    // Refocus after state update to maintain focus
                    setTimeout(() => {
                        inputEl.focus()
                    }, 0)

                    onClearValidationError?.(sectionId)
                }
            }
        }

        const handleBulkUpdateQuantity = (sectionId: string, newQuantity: number) => {
            setSections((prev) =>
                prev.map((section) => {
                    if (section.id === sectionId) {
                        return {
                            ...section,
                            manualQuantity: newQuantity, // Store manual override
                            services: section.services.map((s) => ({ ...s, quantity: newQuantity }))
                        }
                    }
                    return section
                })
            )
        }

        const handleRemoveTag = (sectionId: string, indexToRemove: number) => {
            setSections((prev) =>
                prev.map((section) => {
                    if (section.id === sectionId) {
                        const newNames = section.sampleNames.filter((_, i) => i !== indexToRemove)
                        const newOriginalIds = section.originalSampleIds.filter((_, i) => i !== indexToRemove)

                        const newQuantity = newNames.length || 1 // Minimum 1 if no samples

                        // Update all services' quantity
                        const updatedServices = section.services.map((service) => ({
                            ...service,
                            quantity: newQuantity
                        }))

                        return {
                            ...section,
                            sampleNames: newNames,
                            originalSampleIds: newOriginalIds,
                            manualQuantity: undefined, // Reset manual override
                            services: updatedServices
                        }
                    }
                    return section
                })
            )
        }

        // Notify parent of changes
        useEffect(() => {
            let total = 0
            let allSelectedServices: CusServiceCatalogResType[] = []
            let generatedSamples: Sample[] = []
            let totalTests = 0

            sections.forEach((section) => {
                const hasTags = section.sampleNames.length > 0
                const count = hasTags ? section.sampleNames.length : 1

                // Create sample structure
                if (hasTags) {
                    generatedSamples.push({
                        id: section.id,
                        sampleNames: section.sampleNames,
                        originalSampleIds: section.originalSampleIds,
                        services: section.services,
                        isGrouped: true
                    })
                } else {
                    generatedSamples.push({
                        id: section.id,
                        // If no tags, check if there's a text input pending?
                        // With uncontrolled input, we can't easily access the "current text".
                        // Assuming if user didn't Enter, it's not a sample name moreover.
                        // So fallback to empty name or catch it?
                        // For now accept empty.
                        name: '',
                        services: section.services,
                        isGrouped: false
                    })
                }

                section.services.forEach((service) => {
                    total += (Number(service.servPrice) || 0) * (Number(service.quantity) || 1)
                    for (let i = 0; i < count; i++) {
                        allSelectedServices.push(service)
                    }
                })

                totalTests += section.services.length * count
            })

            // Log contractor data before notifying parent
            const servicesWithContractor = allSelectedServices.filter((s) => s.qdContractorName || s.qdContractorPrice)

            onSelectionChange?.(allSelectedServices, total, generatedSamples, totalTests)

            const hasGroupedSection = sections.some((s) => s.sampleNames.length > 1)
            onGroupModeChange?.(hasGroupedSection)
        }, [sections])

        const focusToFirstSample = useCallback(() => {
            if (sections.length > 0) {
                const firstSectionId = sections[0].id
                setTimeout(() => {
                    document.getElementById(`tag-input-${firstSectionId}`)?.focus()
                }, 100)
            }
        }, [sections])

        useImperativeHandle(ref, () => ({
            handleAddSection,
            collapseAll: () => {
                setSections((prev) => prev.map((s) => ({ ...s, isExpanded: false })))
                setActiveSectionId('')
            },
            focusToFirstSample,
            highlightService: (id: number) => {
                setHighlightId(id)
            }
        }))

        return (
            <div className='relative'>
                <div className=''>
                    {/* Empty state removed - users can add samples immediately */}

                    {sections.map((section, sectionIndex) => (
                        <div key={section.id} className='border-b last:border-0'>
                            <div
                                className='flex flex-wrap justify-between bg-blue-50 sticky z-30'
                                style={{ top: stickyTopOffset }}
                            >
                                {/* Error Alert - Visible in all modes */}
                                {validationErrors?.[section.id] && (
                                    <div className='w-full px-2 pt-1'>
                                        <div
                                            className='flex items-center gap-2 text-destructive text-xs bg-red-50 border border-red-200 rounded px-2 py-1 mb-1 animate-in fade-in slide-in-from-top-1'
                                            role='alert'
                                        >
                                            <svg
                                                xmlns='http://www.w3.org/2000/svg'
                                                viewBox='0 0 24 24'
                                                fill='none'
                                                stroke='currentColor'
                                                strokeWidth='2'
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                className='h-4 w-4 shrink-0'
                                            >
                                                <circle cx='12' cy='12' r='10' />
                                                <line x1='12' x2='12' y1='8' y2='12' />
                                                <line x1='12' x2='12.01' y1='16' y2='16' />
                                            </svg>
                                            <span className='font-medium'>{validationErrors[section.id]}</span>
                                        </div>
                                    </div>
                                )}

                                {/* Section Header */}
                                {!isSimpleMode && (
                                    <div className='px-2 py-1 flex-1'>
                                        <div className='flex gap-2 items-center w-full'>
                                            <button
                                                type='button'
                                                onClick={() => handleToggleSectionExpand(section.id)}
                                                className='text-gray-500 hover:text-blue-600 shrink-0'
                                            >
                                                {section.isExpanded !== false ? (
                                                    <ChevronDown className='w-4 h-4' />
                                                ) : (
                                                    <ChevronRight className='w-4 h-4' />
                                                )}
                                            </button>

                                            {/* Group Tag - Show if multiple samples */}
                                            {section.sampleNames.length >= 2 && (
                                                <div className='flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-500 text-white border '>
                                                    <span className='text-[10px] font-semibold uppercase tracking-wider'>
                                                        Nhóm
                                                    </span>
                                                </div>
                                            )}

                                            {/* Label */}
                                            <span className='text-sm font-bold text-gray-700 shrink-0 '>Tên mẫu:</span>

                                            {/* Tag Input Area */}
                                            <div
                                                className={`flex flex-wrap items-center gap-2 flex-1 p-1 bg-transparent border-b transition-colors min-h-[30px] cursor-text
                                                    ${
                                                        validationErrors?.[section.id]
                                                            ? 'border-red-500 bg-red-50/10'
                                                            : 'border-gray-300 hover:border-blue-400 focus-within:border-blue-500'
                                                    }`}
                                                onClick={() => document.getElementById(`tag-input-${section.id}`)?.focus()}
                                            >
                                                {/* Chips */}
                                                {section.sampleNames.map((name, idx) => (
                                                    <EditableChip
                                                        key={idx}
                                                        name={name}
                                                        onSave={(newName) => {
                                                            setSections((prev) =>
                                                                prev.map((s) =>
                                                                    s.id === section.id
                                                                        ? {
                                                                              ...s,
                                                                              sampleNames: s.sampleNames.map((n, i) =>
                                                                                  i === idx ? newName : n
                                                                              )
                                                                          }
                                                                        : s
                                                                )
                                                            )
                                                            onClearValidationError?.(section.id)
                                                        }}
                                                        onRemove={() => handleRemoveTag(section.id, idx)}
                                                        onAfterSave={() => {
                                                            // Refocus main input to continue adding tags
                                                            document.getElementById(`tag-input-${section.id}`)?.focus()
                                                        }}
                                                    />
                                                ))}

                                                {/* Input - Uncontrolled for performance */}
                                                <input
                                                    id={`tag-input-${section.id}`}
                                                    defaultValue=''
                                                    onKeyDown={(e) => handleInputKeyDown(e, section.id)}
                                                    placeholder={
                                                        section.sampleNames.length === 0
                                                            ? 'Nhập tên mẫu và nhấn Enter'
                                                            : 'Thêm mẫu...'
                                                    }
                                                    className='flex-1 min-w-[100px] outline-none text-sm text-gray-700 h-6 px-1 placeholder:text-gray-400 bg-transparent'
                                                    autoComplete='off'
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Bulk Quantity Input */}
                                {!isSimpleMode && (
                                    <div className='flex items-center gap-1 ml-2 mr-2 shrink-0 bg-white px-2 py-0.5 rounded border border-gray-200 h-fit self-center'>
                                        <span className='text-xs font-semibold text-gray-500'>SL:</span>
                                        <input
                                            key={section.sampleNames.length}
                                            defaultValue={section.services[0]?.quantity || section.sampleNames.length || 1}
                                            type='number'
                                            min={1}
                                            className='w-10 h-6 text-center text-sm font-semibold text-gray-700 bg-transparent outline-none'
                                            onChange={(e) => {
                                                const val = parseInt(e.target.value)
                                                if (!isNaN(val) && val > 0) {
                                                    handleBulkUpdateQuantity(section.id, val)
                                                }
                                            }}
                                        />
                                    </div>
                                )}

                                {/* Section Footer: Delete Button */}
                                {!isSimpleMode && (
                                    <div className='flex items-center gap-3 mr-4 shrink-0 h-fit self-center'>
                                        <button
                                            type='button'
                                            onClick={() => handleRemoveSection(section.id)}
                                            className='text-red-400 hover:text-red-500 p-1 ml-2'
                                            title='Xóa mẫu'
                                        >
                                            <Trash2 className='w-4 h-4' />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Section Content */}
                            {(isSimpleMode || section.isExpanded !== false) && (
                                <div className='space-y-2' onClick={() => setActiveSectionId(section.id)}>
                                    {isLoadingServices ? (
                                        // Loading skeleton
                                        <div className='px-3 py-4 space-y-3'>
                                            {[...Array(20)].map((_, i) => (
                                                <div key={i} className='flex items-center gap-3 animate-pulse'>
                                                    <div className='w-4 h-5 bg-gray-200 rounded' />
                                                    <div className='flex-1 h-5 bg-gray-200 rounded' />
                                                    <div className='w-16 h-5 bg-gray-200 rounded' />
                                                    <div className='w-20 h-5 bg-gray-200 rounded' />
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <ServiceSelectTree
                                            key={section.id} // CRITICAL: Unique key per section to maintain independent state
                                            services={treeServices} // Filtered services for display
                                            allServices={allTreeServices} // All services for selection tracking
                                            selectedServices={section.services}
                                            onSelectionChange={(selected) => handleBulkSelect(selected, section.id)}
                                            className='h-auto'
                                            defaultQuantity={section.manualQuantity || section.sampleNames.length || 1}
                                            disableQuantityEdit={section.sampleNames.length > 1}
                                            highlightId={highlightId}
                                        />
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {!isSimpleMode && !hideAddButton && (
                    <div className='p-2 border-t sticky bottom-0 z-20 bg-gray-50 flex justify-start'>
                        <Button type='button' variant='outline' size='sm' onClick={handleAddSection} className='text-xs'>
                            <Plus className='w-3 h-3 mr-1' />
                            Thêm mẫu mới
                        </Button>
                    </div>
                )}
            </div>
        )
    }
)
