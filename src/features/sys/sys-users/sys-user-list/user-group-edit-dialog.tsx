import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomDialog,
    CustomDialogContent,
    CustomDialogDescription,
    CustomDialogFooter,
    CustomDialogHeader,
    CustomDialogTitle
} from '~/components/customs/cus-dialog'
import { toastSuccess } from '~/libs/toast.lib'
import { Badge } from '~/shadcn/badge'
import { Checkbox } from '~/shadcn/checkbox'
import { Input } from '~/shadcn/input'
import { useAuthStore } from '~/stores/auth.store'
import { cn } from '~/utils/cns'
import { groupCatalogApi } from '../../sys-group-catalog/group-catalog.api'
import { sysUserApi } from '../sys-user.api'
import LangText from '~/components/lang-text'

interface UserGroupEditDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    employeeId: number | null
    initialGroupIds?: number[]
}

export function UserGroupEditDialog({ open, onOpenChange, employeeId, initialGroupIds = [] }: UserGroupEditDialogProps) {
    const { info } = useAuthStore()
    const queryClient = useQueryClient()
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedGroupIds, setSelectedGroupIds] = useState<number[]>([])

    // Sync state when dialog opens or initialGroupIds changes
    useEffect(() => {
        if (open) {
            setSelectedGroupIds(initialGroupIds)
            setSearchTerm('')
        }
    }, [open, initialGroupIds])

    const { data: groupsData } = useQuery({
        queryKey: ['group-catalog', info?.companyId],
        queryFn: () => groupCatalogApi.getAll(),
        enabled: open
    })

    const updateGroupsMutation = useMutation({
        mutationFn: (data: { employeeId: number; groupIds: number[] }) => sysUserApi.create(data),
        onSuccess: () => {
            toastSuccess({ keyLang: 'Cập nhật nhóm quyền thành công' })
            queryClient.invalidateQueries({ queryKey: ['employees-disabled'] })
            onOpenChange(false)
        }
    })

    const handleSave = () => {
        if (employeeId) {
            updateGroupsMutation.mutate({
                employeeId: employeeId,
                groupIds: selectedGroupIds
            })
        }
    }

    const toggleGroup = (groupId: number) => {
        setSelectedGroupIds((prev) => {
            if (prev.includes(groupId)) {
                return prev.filter((id) => id !== groupId)
            } else {
                return [...prev, groupId]
            }
        })
    }

    const removeGroup = (groupId: number) => {
        setSelectedGroupIds((prev) => prev.filter((id) => id !== groupId))
    }

    const filteredGroups = groupsData?.filter((g) => g.name.toLowerCase().includes(searchTerm.toLowerCase())) || []

    return (
        <CustomDialog open={open} onOpenChange={onOpenChange}>
            <CustomDialogContent className='max-w-[500px]'>
                <CustomDialogHeader className='mb-0'>
                    <div>
                        <CustomDialogTitle>Chỉnh sửa nhóm quyền</CustomDialogTitle>
                        <CustomDialogDescription className='mt-1'>
                            Chọn hoặc bỏ chọn các nhóm quyền cho người dùng này.
                        </CustomDialogDescription>
                    </div>
                </CustomDialogHeader>

                <div className='space-y-4'>
                    <div className='relative'>
                        <Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
                        <Input
                            placeholder='Tìm kiếm nhóm quyền...'
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className='pl-9'
                        />
                    </div>

                    <div className='border rounded-md max-h-[300px] overflow-y-auto p-1'>
                        {filteredGroups.length === 0 ? (
                            <div className='py-8 text-center text-sm text-muted-foreground'>Không tìm thấy nhóm quyền nào</div>
                        ) : (
                            <div className='grid grid-cols-1 gap-1'>
                                {filteredGroups.map((group) => {
                                    const isSelected = selectedGroupIds.includes(group.groupId)
                                    return (
                                        <div
                                            key={group.groupId}
                                            className={cn(
                                                'flex items-center space-x-3 p-2.5 rounded hover:bg-accent cursor-pointer transition-colors',
                                                isSelected && 'bg-accent/50'
                                            )}
                                            onClick={() => toggleGroup(group.groupId)}
                                        >
                                            <Checkbox checked={isSelected} onCheckedChange={() => toggleGroup(group.groupId)} />
                                            <div className='flex-1 cursor-pointer'>
                                                <p className='text-sm font-medium leading-none text-blue-600'>{group.name}</p>
                                                {group.description && (
                                                    <p className='text-xs text-muted-foreground mt-1 line-clamp-1'>
                                                        {group.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Selected Tags Display */}
                    <p className='text-sm border-t pt-4  mt-1 text-green-600'>
                        <Check className='inline mr-1 text-green-600 size-4' />
                        Đã chọn {selectedGroupIds.length} nhóm quyền
                    </p>
                </div>

                <CustomDialogFooter>
                    <CustomButton size={'sm'} mode='soft' color='error' onClick={() => onOpenChange(false)}>
                        <LangText langKey='ERP_DIA_CANCEL_BTN' />
                    </CustomButton>
                    <CustomButton size={'sm'} color='primary' onClick={handleSave} disabled={updateGroupsMutation.isPending}>
                        {updateGroupsMutation.isPending ? 'Đang lưu...' : `Lưu (${selectedGroupIds.length})`}
                    </CustomButton>
                </CustomDialogFooter>
            </CustomDialogContent>
        </CustomDialog>
    )
}
