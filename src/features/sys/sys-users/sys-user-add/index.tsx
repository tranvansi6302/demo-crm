import { useMutation, useQuery } from '@tanstack/react-query'
import { Check, ChevronsUpDown, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAuthStore } from '~/stores/auth.store'

import { CustomButton } from '~/components/customs/cus-button'

import {
    CustomDialog,
    CustomDialogContent,
    CustomDialogDescription,
    CustomDialogFooter,
    CustomDialogHeader,
    CustomDialogTitle
} from '~/components/customs/cus-dialog'

import { employeeApi } from '~/features/hrm/employees/employee.api'

import { toastSuccess } from '~/libs/toast.lib'
import { Badge } from '~/shadcn/badge'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '~/shadcn/command'
import { Popover, PopoverContent, PopoverTrigger } from '~/shadcn/popover'
import { cn } from '~/utils/cns'
import { sysUserApi } from '../sys-user.api'
import { groupCatalogApi } from '../../sys-group-catalog/group-catalog.api'
import LangText from '~/components/lang-text'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface UserAddDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function UserAddDialog({ open, onOpenChange }: UserAddDialogProps) {
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null)
    const [selectedGroupIds, setSelectedGroupIds] = useState<number[]>([])
    const formRef = useRef<HTMLFormElement>(null)

    const [searchEmployee, setSearchEmployee] = useState('')

    const { info } = useAuthStore()

    // Reset state when dialog opens
    useEffect(() => {
        if (open) {
            setSelectedEmployeeId(null)
            setSelectedGroupIds([])

            setSearchEmployee('')
        }
    }, [open])

    // Query employees - fetch only 8 records, search enabled
    const { data: employeesData, refetch: refetchEmployees } = useQuery({
        queryKey: ['employees-for-user-add', info?.companyId, searchEmployee],
        queryFn: () =>
            employeeApi.getAll({
                companyId: info?.empEmail != 'admin@erp.com' && Number(info?.companyId),
                pageNumber: 1,
                pageSize: 8,
                search: searchEmployee
            }),
        enabled: open && !!info
    })

    console.log('employeesData', employeesData)

    const employees = employeesData?.items || []

    const { data: groups } = useQuery({
        queryKey: ['groups-for-user-add'],
        queryFn: () => groupCatalogApi.getAll(),
        enabled: open
    })
    const createUserMutation = useMutation({
        mutationFn: (data: { employeeId: number; groupIds: number[] }) => sysUserApi.create(data),
        onSuccess: () => {
            toastSuccess({ keyLang: 'Thêm tài khoản thành công' })
            onOpenChange(false)
            refetchEmployees()
        }
    })

    // Handler for "Xác nhận và đóng"
    const handleConfirmAndClose = () => {
        // Logic to just save user with selected groups (or no groups) and close
        if (selectedEmployeeId) {
            createUserMutation.mutate({
                employeeId: selectedEmployeeId,
                groupIds: selectedGroupIds
            })
        }
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: handleConfirmAndClose
    })

    return (
        <CustomDialog open={open} onOpenChange={onOpenChange}>
            <CustomDialogContent className='max-w-[600px]'>
                <CustomDialogHeader className='mb-0'>
                    <div>
                        <CustomDialogTitle>Thêm tài khoản người dùng</CustomDialogTitle>
                        <CustomDialogDescription className='mt-1'>
                            Chọn nhân viên và chọn ít nhất 1 nhóm quyền để tạo tài khoản mới.
                        </CustomDialogDescription>
                    </div>
                </CustomDialogHeader>

                <form className='py-4 space-y-3' ref={formRef}>
                    {/* Employee Selection */}
                    <div className='space-y-3'>
                        <label className='text-sm font-medium'>
                            Chọn nhân viên <span className='text-red-500'>*</span>
                        </label>
                        <div className='flex gap-2 items-start mt-1'>
                            <div className='flex-1'>
                                <EmployeeSelector
                                    employees={employees}
                                    selectedId={selectedEmployeeId}
                                    onSelect={setSelectedEmployeeId}
                                    onSearchChange={setSearchEmployee}
                                    searchValue={searchEmployee}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Group Selection */}
                    <div className='space-y-3'>
                        <label className='text-sm font-medium'>
                            Phân quyền <span className='text-red-500'>*</span>
                        </label>
                        <div className='mt-1'>
                            <GroupSelector groups={groups || []} selectedIds={selectedGroupIds} onSelect={setSelectedGroupIds} />
                        </div>
                    </div>
                </form>

                <CustomDialogFooter>
                    <CustomButton
                        className='flex rounded-sm p-0'
                        style={{
                            alignItems: 'normal'
                        }}
                        size={'sm'}
                        onClick={() => onOpenChange(false)}
                        color='error'
                        mode='soft'
                    >
                        <LangText className='flex items-center justify-center pl-2.5' langKey='ERP_DIA_CANCEL_BTN' />
                        <span className='bg-red-100 rounded-r-sm text-red-500 text-[13px] flex items-center justify-center py-0 pr-2.5 pl-2'>
                            Esc
                        </span>
                    </CustomButton>

                    <CustomButton
                        className='flex rounded-sm bg-primary p-0'
                        size={'sm'}
                        style={{
                            alignItems: 'normal'
                        }}
                        onClick={handleConfirmAndClose}
                        isLoading={createUserMutation.isPending}
                        disabled={createUserMutation.isPending || !selectedEmployeeId || selectedGroupIds.length === 0}
                    >
                        <LangText className='flex items-center justify-center pl-2.5' langKey='ERP_DIA_SAVE_BTN' />
                        <span className='bg-[#4170ff] rounded-r-sm text-white text-[13px] flex items-center justify-center py-0 pr-2.5 pl-2'>
                            F9
                        </span>
                    </CustomButton>
                </CustomDialogFooter>
            </CustomDialogContent>
        </CustomDialog>
    )
}

// --- Helper Components ---

function EmployeeSelector({
    employees,
    selectedId,
    onSelect,
    onSearchChange,
    searchValue
}: {
    employees: any[]
    selectedId: number | null
    onSelect: (id: number | null) => void
    onSearchChange: (value: string) => void
    searchValue: string
}) {
    const [open, setOpen] = useState(false)
    const selectedEmployee = employees.find((e) => e.employeeId === selectedId)
    console.log('selectedEmployee', selectedEmployee)
    return (
        <Popover open={open} onOpenChange={setOpen} modal>
            <PopoverTrigger asChild>
                <button
                    className={cn(
                        'flex h-8 w-full items-center justify-between rounded border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none',
                        !selectedId && 'text-muted-foreground'
                    )}
                >
                    {selectedEmployee
                        ? `${selectedEmployee.empCode} - ${selectedEmployee.empFirstName} ${selectedEmployee.empLastName}`
                        : selectedId
                        ? `Nhân viên ID: ${selectedId}`
                        : 'Chọn nhân viên...'}
                    <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
                </button>
            </PopoverTrigger>
            <PopoverContent className='w-[400px] p-0' align='start'>
                <Command shouldFilter={false}>
                    <CommandInput placeholder='Tìm kiếm nhân viên...' value={searchValue} onValueChange={onSearchChange} />
                    <CommandList>
                        <CommandEmpty>Không tìm thấy nhân viên.</CommandEmpty>
                        <CommandGroup>
                            {employees.map((employee) => (
                                <CommandItem
                                    key={employee.employeeId}
                                    value={`${employee.employeeId}`}
                                    onSelect={() => {
                                        onSelect(employee.employeeId)
                                        setOpen(false)
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            'mr-2 h-4 w-4',
                                            selectedId === employee.employeeId ? 'opacity-100' : 'opacity-0'
                                        )}
                                    />
                                    <div className='flex flex-col'>
                                        <span className='font-medium'>
                                            {employee.empLastName} {employee.empFirstName}
                                        </span>
                                        <span className='text-xs text-muted-foreground'>{employee.empCode}</span>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}

function GroupSelector({
    groups,
    selectedIds,
    onSelect
}: {
    groups: any[]
    selectedIds: number[]
    onSelect: (ids: number[]) => void
}) {
    const [open, setOpen] = useState(false)

    const toggleGroup = (id: number) => {
        if (selectedIds.includes(id)) {
            onSelect(selectedIds.filter((i) => i !== id))
        } else {
            onSelect([...selectedIds, id])
        }
    }

    return (
        <div className='flex flex-col gap-4'>
            <Popover open={open} onOpenChange={setOpen} modal>
                <PopoverTrigger asChild>
                    <button
                        type='button'
                        role='combobox'
                        aria-expanded={open}
                        className='flex h-8 w-full items-center justify-between rounded border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none'
                    >
                        <span className={cn('text-sm', selectedIds.length === 0 && 'text-muted-foreground')}>
                            {selectedIds.length > 0 ? `${selectedIds.length} nhóm quyền được chọn` : 'Chọn nhóm quyền...'}
                        </span>
                        <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
                    </button>
                </PopoverTrigger>
                <PopoverContent className='w-[550px] p-0' align='start'>
                    <Command>
                        <CommandInput placeholder='Tìm kiếm nhóm quyền...' />
                        <CommandList>
                            <CommandEmpty>Không tìm thấy nhóm quyền nào.</CommandEmpty>
                            <CommandGroup>
                                {groups.map((group) => (
                                    <CommandItem
                                        key={group.groupId}
                                        value={group.name}
                                        onSelect={() => {
                                            toggleGroup(group.groupId)
                                        }}
                                    >
                                        <Check
                                            className={cn(
                                                'mr-2 h-4 w-4',
                                                selectedIds.includes(group.groupId) ? 'opacity-100' : 'opacity-0'
                                            )}
                                        />
                                        <span>{group.name}</span>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            {/* Selected Badges */}
            {selectedIds.length > 0 && (
                <div className='flex flex-wrap gap-2'>
                    {selectedIds.map((id) => {
                        const group = groups.find((g) => g.groupId === id)
                        if (!group) return null
                        return (
                            <Badge key={id} variant='secondary' className='gap-1 pr-1 bg-blue-50 text-blue-500'>
                                {group.name}
                                <button
                                    onClick={() => toggleGroup(id)}
                                    className='ml-1 rounded-full hover:bg-muted p-0.5 bg-blue-50 text-blue-500'
                                    type='button'
                                >
                                    <X className='h-3 w-3' />
                                </button>
                            </Badge>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
