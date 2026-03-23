import { useQuery } from '@tanstack/react-query'
import { ChevronDown, ChevronUp, CheckIcon, MinusIcon, Search as SearchIcon } from 'lucide-react'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { useEffect, useMemo, useState } from 'react'
import { CustomLabel } from '~/components/customs/cus-label'
import { toastSuccess } from '~/libs/toast.lib'
import { cn } from '~/utils/cns'
import { sendEmailSocialPostApi } from './co-post.api'
import { useAuthStore } from '~/stores/auth.store'
import { employeeApi } from '~/features/hrm/employees/employee.api'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '~/components/customs/cus-dialog'
import { CustomCheckbox } from '~/components/customs/cus-checkbox'
import { CustomButton } from '~/components/customs/cus-button'
import { Input } from '~/shadcn/input'

const IndeterminateCheckbox = ({ checked, onCheckedChange, id, label, labelClassName, onClick }: any) => {
    return (
        <div className='flex items-center gap-1 cursor-pointer' onClick={onClick}>
            <CheckboxPrimitive.Root
                id={id}
                className={cn(
                    'peer border-input size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
                    (checked === true || checked === 'indeterminate') &&
                        'bg-primary border-primary text-primary-foreground text-white'
                )}
                checked={checked}
                onCheckedChange={onCheckedChange}
            >
                <CheckboxPrimitive.Indicator className='grid place-content-center text-current transition-none'>
                    {checked === 'indeterminate' ? (
                        <MinusIcon className='size-3.5 stroke-[3]' />
                    ) : (
                        <CheckIcon className='size-3.5 stroke-[3]' />
                    )}
                </CheckboxPrimitive.Indicator>
            </CheckboxPrimitive.Root>
            {label && (
                <CustomLabel htmlFor={id} className={cn('cursor-pointer mb-0 mx-1', labelClassName)}>
                    {label}
                </CustomLabel>
            )}
        </div>
    )
}

interface SendEmailSelectPopupProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    postId: number
    postTitle: string
    postContent: string
    onSuccess?: () => void
}

export function SendEmailSelectPopup({
    isOpen,
    onOpenChange,
    postId,
    postTitle,
    postContent,
    onSuccess
}: SendEmailSelectPopupProps) {
    const { info } = useAuthStore()
    const [selectedEmployees, setSelectedEmployees] = useState<Record<number, boolean>>({})
    const [employeeSearchTerm, setEmployeeSearchTerm] = useState('')
    const [expandedDepartments, setExpandedDepartments] = useState<Record<string, boolean>>({})
    const [isSending, setIsSending] = useState(false)

    // Lấy danh sách toàn bộ nhân viên đang hoạt động để chọn
    const { data: allEmployeesData, isLoading: isLoadingEmployees } = useQuery({
        queryKey: ['employees-active', info?.companyId],
        queryFn: () =>
            employeeApi.getAll({
                companyId: Number(info?.companyId),
                isActived: 1, // Chỉ lấy nhân viên đang hoạt động
                pageNumber: 1,
                pageSize: 1000 // Lấy danh sách lớn
            }),
        enabled: !!info?.companyId && isOpen
    })

    const employees = allEmployeesData?.items || []

    const filteredEmployees = employees.filter((emp) => {
        const fullName = `${emp.empFirstName} ${emp.empLastName}`.toLowerCase()
        return (
            fullName.includes(employeeSearchTerm.toLowerCase()) ||
            emp.empCode.toLowerCase().includes(employeeSearchTerm.toLowerCase())
        )
    })

    const isAllSelected = filteredEmployees.length > 0 && filteredEmployees.every((emp) => selectedEmployees[emp.employeeId])
    const isAnySelected = filteredEmployees.length > 0 && filteredEmployees.some((emp) => selectedEmployees[emp.employeeId])
    const isSelectAllIndeterminate = isAnySelected && !isAllSelected

    const handleSelectAll = (checked: boolean) => {
        const newSelection = { ...selectedEmployees }
        filteredEmployees.forEach((emp) => {
            if (checked) {
                newSelection[emp.employeeId] = true
            } else {
                delete newSelection[emp.employeeId]
            }
        })
        setSelectedEmployees(newSelection)
    }

    const handleSelectEmployee = (id: number, checked: boolean) => {
        const newSelection = { ...selectedEmployees }
        if (checked) {
            newSelection[id] = true
        } else {
            delete newSelection[id]
        }
        setSelectedEmployees(newSelection)
    }

    // Nhóm nhân viên theo phòng ban
    const groupedEmployees = useMemo(() => {
        return filteredEmployees.reduce(
            (acc, emp) => {
                const deptName = emp.employeeCompanyDepartment?.[0]?.departmentName || 'Chưa phân phòng ban'
                if (!acc[deptName]) {
                    acc[deptName] = []
                }
                acc[deptName].push(emp)
                return acc
            },
            {} as Record<string, typeof employees>
        )
    }, [filteredEmployees])

    const handleSelectDepartment = (deptName: string, checked: boolean) => {
        const newSelection = { ...selectedEmployees }
        const deptEmployees = groupedEmployees[deptName] || []
        deptEmployees.forEach((emp) => {
            if (checked) {
                newSelection[emp.employeeId] = true
            } else {
                delete newSelection[emp.employeeId]
            }
        })
        setSelectedEmployees(newSelection)
    }

    const toggleDepartment = (deptName: string) => {
        setExpandedDepartments((prev) => ({
            ...prev,
            [deptName]: !prev[deptName]
        }))
    }

    // Mặc định chọn tất cả khi nhân viên được tải lần đầu khi mở modal
    useEffect(() => {
        if (isOpen && employees.length > 0) {
            const initialSelection: Record<number, boolean> = {}
            employees.forEach((emp) => {
                initialSelection[emp.employeeId] = true
            })
            setSelectedEmployees(initialSelection)
        }
    }, [isOpen, employees.length > 0])

    const handleConfirmPublication = async () => {
        const selectedIds = Object.keys(selectedEmployees).map(Number)
        if (selectedIds.length === 0) return

        setIsSending(true)
        try {
            // Sơ chế nội dung: bỏ tag HTML và lấy 200 ký tự đầu
            const contentPreview = postContent ? postContent.replace(/<[^>]*>/g, '').substring(0, 200) + '...' : ''
            const postUrl = `${window.location.origin}/communications-internal/post-detail/${postId}`
            const authorName = `${info?.empFirstName || ''} ${info?.empLastName || ''}`
            const postDate = new Date().toLocaleDateString('vi-VN')

            await sendEmailSocialPostApi.send({
                sendEmployeeId: info?.employeeId || null,
                toEmployeeIds: selectedIds,
                replaceKeys: [
                    { key: '{{POST_TITLE}}', value: postTitle },
                    { key: '{{POST_CONTENT_PREVIEW}}', value: contentPreview },
                    { key: '{{POST_URL}}', value: postUrl },
                    { key: '{{AUTHOR_NAME}}', value: authorName },
                    { key: '{{POST_DATE}}', value: postDate }
                ],
                postId,
                isType: true,
                keyLangConfig: 'ERP_SEND_EMAIL_SOCIAL_POST'
            })
            toastSuccess({ keyLang: 'Đã gửi thông báo email đến các nhân sự được chọn' })
            onOpenChange(false)
            onSuccess?.()
        } catch (error) {
            console.error('Failed to send email notification:', error)
        } finally {
            setIsSending(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className='max-w-2xl max-h-[90vh] flex flex-col'>
                <DialogHeader>
                    <DialogTitle>Chọn nhân sự nhận bài viết</DialogTitle>
                </DialogHeader>

                <div className='flex flex-col gap-4 overflow-hidden'>
                    {/* Thanh tìm kiếm */}
                    <div className='relative'>
                        <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                        <Input
                            placeholder='Tìm kiếm nhân sự theo tên hoặc mã...'
                            className='pl-9'
                            value={employeeSearchTerm}
                            onChange={(e) => setEmployeeSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Chọn tất cả */}
                    <div className='flex items-center px-2 py-1 border-b'>
                        <IndeterminateCheckbox
                            id='select-all-employees'
                            checked={isSelectAllIndeterminate ? 'indeterminate' : isAllSelected}
                            onCheckedChange={(checked: any) => handleSelectAll(checked === 'indeterminate' ? true : !!checked)}
                            label='Chọn tất cả'
                            labelClassName='font-semibold'
                        />
                        <span className='ml-auto text-xs text-muted-foreground'>
                            Đã chọn {Object.keys(selectedEmployees).length} nhân sự
                        </span>
                    </div>

                    {/* Danh sách nhân sự được nhóm theo phòng ban */}
                    <div className='flex-1 overflow-y-auto pr-1 space-y-2 min-h-[300px]'>
                        {isLoadingEmployees ? (
                            <div className='flex items-center justify-center py-10'>
                                <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
                            </div>
                        ) : filteredEmployees.length > 0 ? (
                            Object.entries(groupedEmployees).map(([deptName, deptEmployees]) => {
                                const isDeptSelected = deptEmployees.every((emp) => selectedEmployees[emp.employeeId])
                                const isDeptAnySelected = deptEmployees.some((emp) => selectedEmployees[emp.employeeId])
                                const isDeptIndeterminate = isDeptAnySelected && !isDeptSelected
                                const isExpanded = expandedDepartments[deptName] !== false // Mặc định là mở rộng

                                return (
                                    <div key={deptName} className='border rounded-sm overflow-hidden'>
                                        <div
                                            className='flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-900 cursor-pointer'
                                            onClick={() => toggleDepartment(deptName)}
                                        >
                                            <IndeterminateCheckbox
                                                checked={isDeptIndeterminate ? 'indeterminate' : isDeptSelected}
                                                onCheckedChange={(checked: any) =>
                                                    handleSelectDepartment(
                                                        deptName,
                                                        checked === 'indeterminate' ? true : !!checked
                                                    )
                                                }
                                                onClick={(e: any) => e.stopPropagation()}
                                            />
                                            <span className='text-sm font-bold flex-1'>
                                                {deptName} ({deptEmployees.length})
                                            </span>
                                            {isExpanded ? (
                                                <ChevronUp className='h-4 w-4 text-gray-500' />
                                            ) : (
                                                <ChevronDown className='h-4 w-4 text-gray-500' />
                                            )}
                                        </div>

                                        {isExpanded && (
                                            <div className='divide-y dark:divide-gray-700'>
                                                {deptEmployees.map((emp) => (
                                                    <div
                                                        key={emp.employeeId}
                                                        className='flex items-center gap-3 p-2 pl-8 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer transition-colors'
                                                        onClick={() =>
                                                            handleSelectEmployee(
                                                                emp.employeeId,
                                                                !selectedEmployees[emp.employeeId]
                                                            )
                                                        }
                                                    >
                                                        <CustomCheckbox
                                                            checked={!!selectedEmployees[emp.employeeId]}
                                                            onCheckedChange={(checked) =>
                                                                handleSelectEmployee(emp.employeeId, !!checked)
                                                            }
                                                            onClick={(e) => e.stopPropagation()}
                                                        />
                                                        <div className='flex flex-col'>
                                                            <span className='text-sm font-medium'>
                                                                {emp.empFirstName} {emp.empLastName}
                                                            </span>
                                                            <span className='text-xs text-muted-foreground'>{emp.empCode}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )
                            })
                        ) : (
                            <div className='text-center py-10 text-muted-foreground'>Không tìm thấy nhân sự nào</div>
                        )}
                    </div>
                </div>

                <DialogFooter className='border-t pt-4'>
                    <DialogClose asChild>
                        <CustomButton color='primary' mode='outline' disabled={isSending}>
                            Đóng
                        </CustomButton>
                    </DialogClose>
                    <CustomButton
                        onClick={handleConfirmPublication}
                        disabled={Object.keys(selectedEmployees).length === 0 || isSending}
                    >
                        {isSending ? 'Đang gửi...' : 'Xác nhận và Xuất bản'}
                    </CustomButton>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
