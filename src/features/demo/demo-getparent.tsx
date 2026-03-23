import { useQuery } from '@tanstack/react-query'
import { customerServiceCatalogApi } from '../customers/defines/cr-service-catalog/cr-service-catalog.api'
import type { CusServiceCatalogResType } from '../customers/defines/cr-service-catalog/cr-service-catalog.type'
import { useMemo } from 'react'

export const getNearestParents = (childIds: number[], nodes: CusServiceCatalogResType[]): { id: number; servName: string }[] => {
    const validIds = new Set(childIds)
    const uniqueParents = new Map<number, { id: number; servName: string }>()

    const traverse = (currentNodes: CusServiceCatalogResType[], parent?: CusServiceCatalogResType) => {
        for (const node of currentNodes) {
            if (validIds.has(node.id) && parent) {
                if (!uniqueParents.has(parent.id)) {
                    uniqueParents.set(parent.id, { id: parent.id, servName: parent.servName })
                }
            }
            if (node.servCatalogChildren?.length) {
                traverse(node.servCatalogChildren, node)
            }
        }
    }
    traverse(nodes)
    return Array.from(uniqueParents.values())
}

export default function DemoGetParent() {
    const { data: services } = useQuery({
        queryKey: ['services'],
        queryFn: () =>
            customerServiceCatalogApi.getAll({
                isActived: 1
            })
    })

    const childIdsToCheck = [5, 6] // Example IDs from the structure provided

    const uniqueParents = useMemo(() => {
        if (!services) return []
        return getNearestParents(childIdsToCheck, services)
    }, [services])

    console.log('Services Tree:', services)
    console.log('Child IDs to check:', childIdsToCheck)
    console.log('Unique Parents:', uniqueParents)

    return (
        <div className='p-4'>
            <h1 className='text-xl font-bold mb-4'>Demo Get Nearest Parent (Unique)</h1>
            <div className='mb-4'>
                <h2 className='font-semibold'>Checking Parent for IDs:</h2>
                <div className='flex gap-2 mt-1'>
                    {childIdsToCheck.map((id) => (
                        <span key={id} className='px-2 py-1 bg-gray-100 rounded border text-sm'>
                            {id}
                        </span>
                    ))}
                </div>
            </div>

            <div>
                <h2 className='font-semibold mb-2'>Unique Parents Found:</h2>
                {uniqueParents.length > 0 ? (
                    <div className='space-y-2'>
                        {uniqueParents.map((parent) => (
                            <div key={parent.id} className='flex items-center gap-2 p-3 border rounded bg-white shadow-sm'>
                                <span className='text-sm text-gray-500'>Parent: </span>
                                <span className='font-bold text-blue-600'>{parent.servName}</span>
                                <span className='text-xs text-gray-400 ml-1'>(ID: {parent.id})</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className='text-gray-500 italic'>No parents found or loading...</p>
                )}
            </div>
        </div>
    )
}
