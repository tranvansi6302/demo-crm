import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Check, Search as SearchIcon, User, XIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Breadcrumb } from '~/components/bread-crumb'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { employeeApi } from '~/features/hrm/employees/employee.api'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastSuccess } from '~/libs/toast.lib'
import { Checkbox } from '~/shadcn/checkbox'
import { Input } from '~/shadcn/input'
import { Sheet, SheetContent } from '~/shadcn/sheet'
import { useAuthStore } from '~/stores/auth.store'

import type { EmployeeResType } from '~/features/hrm/employees/employee.type'
import { PermissionGroupAddForm } from '~/features/hrm/permission-groups/permission-group-add/form'
import { groupCatalogApi } from '../../sys-group-catalog/group-catalog.api'
import { sysUserApi } from '../sys-user.api'
import { toTitleCase } from '~/utils/format'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{16,}$/

// --- Schema Definition ---
const userAddSchema = z
    .object({
        selectedEmployeeId: z.number().nullable().optional(),
        isUserAccount: z.boolean().optional(),
        empCode: z.string().trim().min(1, 'Mã nhân viên là bắt buộc').max(24, 'Mã nhân viên tối đa 24 ký tự'),
        empFullName: z.string().trim().min(1, 'Họ tên là bắt buộc').max(256, 'Họ tên tối đa 256 ký tự'),
        empEmail: z.string().trim().min(1, 'Email là bắt buộc').email('Email không hợp lệ'),
        empPassword: z.string().trim().optional(),
        groupIds: z.array(z.number()).min(1, 'Vui lòng chọn ít nhất một nhóm quyền')
    })
    .superRefine((data, ctx) => {
        if (!data.isUserAccount && !data.empPassword) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Mật khẩu là bắt buộc',
                path: ['empPassword']
            })
        }

        if (data.empPassword) {
            if (data.empPassword.length < 8) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Mật khẩu phải có ít nhất 8 ký tự',
                    path: ['empPassword']
                })
                return
            }

          
        }
    })

type UserAddFormData = z.infer<typeof userAddSchema>

type EmployeeMode = 'searching' | 'selected' | 'new'

export default function UserAddPage() {
    const navigate = useNavigate()
    const { info } = useAuthStore()
    const queryClient = useQueryClient()

    const [employeeMode, setEmployeeMode] = useState<EmployeeMode>('searching')
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeResType | null>(null)
    const [isAddGroupOpen, setIsAddGroupOpen] = useState(false)
    const [groupSearchKeyword, setGroupSearchKeyword] = useState('')
    const formRef = useRef<HTMLFormElement>(null)

    // --- React Hook Form ---
    const {
        register,
        handleSubmit,
        setValue,
        watch,
        control,
        reset,
        formState: { errors }
    } = useForm<UserAddFormData>({
        resolver: zodResolver(userAddSchema),
        defaultValues: {
            selectedEmployeeId: null,
            isUserAccount: false,
            empCode: '',
            empFullName: '',
            empEmail: '',
            empPassword: '',
            groupIds: []
        },
        mode: 'onChange'
    })

    const empCode = watch('empCode')
    const groupIds = watch('groupIds')
    const empPasswordData = watch('empPassword')

    // Search employees using empCode (debouncing could be added if needed, currently direct)
    const { data: employeesData, isLoading: isSearching } = useQuery({
        queryKey: ['employees-search', info?.companyId, empCode],
        queryFn: () =>
            employeeApi.getAll({
                companyId: info?.empEmail != 'admin@erp.com' ? Number(info?.companyId) : 0,
                pageNumber: 1,
                pageSize: 10,
                search: empCode
            }),
        enabled: !!info && !!empCode && empCode.length > 0
    })

    const employees = employeesData?.items || []

    // Get permission groups
    const { data: groups } = useQuery({
        queryKey: ['groups-for-user-add'],
        queryFn: () => groupCatalogApi.getAll()
    })

    const filteredGroups = groups?.filter(
        (group) =>
            group.name.toLowerCase().includes(groupSearchKeyword.toLowerCase()) ||
            (group.description && group.description.toLowerCase().includes(groupSearchKeyword.toLowerCase()))
    )

    // Helper function to split full name
    const splitFullName = (fullName: string): { empFirstName: string; empLastName: string } => {
        const trimmed = fullName.trim()
        const lastSpaceIndex = trimmed.lastIndexOf(' ')
        if (lastSpaceIndex === -1) {
            return { empFirstName: '', empLastName: trimmed }
        }
        return {
            empFirstName: trimmed.substring(0, lastSpaceIndex).trim(),
            empLastName: trimmed.substring(lastSpaceIndex + 1).trim()
        }
    }

    // Mutations
    const createUserMutation = useMutation({
        mutationFn: (data: { employeeId: number; groupIds: number[] }) => sysUserApi.create(data),
        onSuccess: () => {
            toastSuccess({ keyLang: 'Thêm tài khoản thành công' })
            navigate('/users')
        }
    })

    const updatePasswordMutation = useMutation({
        mutationFn: ({ id, password }: { id: number; password: string }) => {
            const updateData = {
                password: password,
                empCode: selectedEmployee?.empCode || '',
                empFirstName: selectedEmployee?.empFirstName || '',
                empLastName: selectedEmployee?.empLastName || '',
                empEmail: selectedEmployee?.empEmail || '',
                empTel: selectedEmployee?.empTel || '',
                empGender: selectedEmployee?.empGender ?? true,
                empBirthday: selectedEmployee?.empBirthday || Math.floor(Date.now() / 1000),
                companyId: selectedEmployee?.companyId || 0,
                degreeId: selectedEmployee?.degreeId || 0,
                traMajId: selectedEmployee?.traMajId || 0,
                bankId: selectedEmployee?.bankId || 0,
                nationId: selectedEmployee?.nationId || 0,
                religionId: selectedEmployee?.religionId || 0,
                maritalId: selectedEmployee?.maritalId || 0,
                empRoleId: selectedEmployee?.empRoleId || 0,
                countryId: selectedEmployee?.countryId || 'VIETNAM',
                empPlaceOfResidenceWardId: selectedEmployee?.empPlaceOfResidenceWardId || 0,
                empCitizenIdentity: selectedEmployee?.empCitizenIdentity || '',
                empJoinedDate: selectedEmployee?.empJoinedDate || Math.floor(Date.now() / 1000),
                empPlaceOfResidenceAddress: selectedEmployee?.empPlaceOfResidenceAddress || '',
                empTaxCode: selectedEmployee?.empTaxCode || '',
                empAccountNumber: selectedEmployee?.empAccountNumber || '',
                isActived: selectedEmployee?.isActived ?? 1,
                positionIds: [],
                departmentIds: selectedEmployee?.employeeCompanyDepartment?.map((d: any) => d.cdId) || [],
                empFullName: `${selectedEmployee?.empLastName || ''} ${selectedEmployee?.empFirstName || ''}`.trim(),
                empEducationLevel: selectedEmployee?.empEducationLevel || '',
                empImageBase64: ''
            }
            return employeeApi.update(id, updateData as any)
        },
        onSuccess: () => {
            toastSuccess({ keyLang: 'Cập nhật mật khẩu thành công' })
            if (selectedEmployee && groupIds.length > 0) {
                createUserMutation.mutate({
                    employeeId: selectedEmployee.employeeId,
                    groupIds: groupIds
                })
            } else {
                navigate('/users')
            }
        }
    })

    const createEmployeeMutation = useMutation({
        mutationFn: (data: any) => employeeApi.create(data),
        onSuccess: (res, variables) => {
            toastSuccess({ keyLang: 'Thêm nhân viên thành công' })
            if (groupIds.length > 0) {
                setTimeout(() => {
                    employeeApi
                        .getAll({
                            companyId: info?.empEmail != 'admin@erp.com' ? Number(info?.companyId) : 0,
                            pageNumber: 1,
                            pageSize: 1,
                            search: variables.empEmail
                        })
                        .then((data) => {
                            if (data.items && data.items.length > 0) {
                                const newEmployee = data.items[0]
                                createUserMutation.mutate({
                                    employeeId: newEmployee.employeeId,
                                    groupIds: groupIds
                                })
                            } else {
                                navigate('/users')
                            }
                        })
                        .catch(() => navigate('/users'))
                }, 500)
            } else {
                navigate('/users')
            }
        }
    })

    // Handlers
    const handleSelectEmployee = (employee: EmployeeResType) => {
        setSelectedEmployee(employee)
        setEmployeeMode('selected')
        // Update Form
        setValue('selectedEmployeeId', employee.employeeId)
        setValue('empCode', employee.empCode)
        setValue('empFullName', `${employee.empFirstName} ${employee.empLastName}`.trim())
        setValue('empEmail', employee.empEmail)
        setValue('isUserAccount', employee.isUserAccount)
        setValue('empPassword', '') // Clear password input
    }

    const handleClearSelection = () => {
        setSelectedEmployee(null)
        setEmployeeMode('searching')
        // Reset Form Fields
        setValue('selectedEmployeeId', null)
        setValue('empCode', '')
        setValue('empFullName', '')
        setValue('empEmail', '')
        setValue('isUserAccount', false)
        setValue('empPassword', '')
    }

    // Determine mode based on empCode change
    useEffect(() => {
        if (!selectedEmployee) {
            if (empCode && empCode.length > 0) {
                setEmployeeMode('searching')
            } else {
                setEmployeeMode('searching')
            }
        }
    }, [empCode, selectedEmployee])

    const onSubmit = (data: UserAddFormData) => {
        if (employeeMode === 'selected' && selectedEmployee) {
            // Existing
            if (data.empPassword) {
                updatePasswordMutation.mutate({
                    id: selectedEmployee.employeeId,
                    password: data.empPassword
                })
            } else {
                createUserMutation.mutate({
                    employeeId: selectedEmployee.employeeId,
                    groupIds: data.groupIds
                })
            }
        } else {
            // New Employee
            const { empFirstName, empLastName } = splitFullName(data.empFullName)
            const now = Math.floor(Date.now() / 1000)
            const newEmployeeData = {
                companyId: Number(info?.companyId),
                empCode: data.empCode,
                empFirstName,
                empLastName,
                empEmail: data.empEmail,
                password: data.empPassword || 'crm123@',
                empGender: true,
                empBirthday: now,
                empTel: now.toString(),
                empPlaceOfBirth: 0,
                degreeId: 0,
                traMajId: 0,
                bankId: 0,
                nationId: 0,
                religionId: 0,
                maritalId: 0,
                empRoleId: 0,
                countryId: 'VIETNAM',
                empPlaceOfResidenceWardId: 0,

                // Additional fields
                empJoinedDate: now,
                empPlaceOfResidenceAddress: '',
                empTaxCode: '',
                empAccountNumber: '',
                isActived: 1,
                positionIds: [],
                departmentIds: [],
                empFullName: data.empFullName,
                empCitizenIdentity: '',
                empEducationLevel: '',
                empImageBase64: ''
            }
            createEmployeeMutation.mutate(newEmployeeData)
        }
    }

    const toggleGroup = (id: number) => {
        const currentIds = groupIds || []
        if (currentIds.includes(id)) {
            setValue(
                'groupIds',
                currentIds.filter((i) => i !== id),
                { shouldValidate: true }
            )
        } else {
            setValue('groupIds', [...currentIds, id], { shouldValidate: true })
        }
    }

    // Watch for typing in fields to switch to 'new' mode if not selected
    const isNewMode = !selectedEmployee && (!!empCode || !!watch('empFullName') || !!watch('empEmail'))
    useEffect(() => {
        if (isNewMode && employeeMode !== 'new') {
            setEmployeeMode('new')
        }
    }, [isNewMode, employeeMode])

    useEnterAsTab(formRef, {
        onActionShortcut: () => navigate('/users'),
        onSubmitShortcut: handleSubmit(onSubmit)
    })

    const isLoading = createEmployeeMutation.isPending || updatePasswordMutation.isPending || createUserMutation.isPending

    return (
        <div className='flex flex-col h-screen'>
            <Header fixed>
                <div className={`ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full`}>
                    <Search className='w-full' placeholder='Tìm kiếm...' />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>

            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1E1E1E]'>
                <div className='space-y-4'>
                    {/* Breadcrumb and Actions */}
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={['Hệ thống', 'Người dùng', 'Thêm mới']} />
                        <ButtonsActionForm
                            isSaving={isLoading}
                            onCancel={() => navigate('/users')}
                            onSubmit={handleSubmit(onSubmit)}
                        />
                    </div>

                    {/* Main Content - 2 Column Layout */}
                    <form ref={formRef}>
                        <div className='grid grid-cols-1 lg:grid-cols-[35%_65%] gap-4'>
                            {/* Left Column: Employee Information (35%) */}
                            <div className='bg-white dark:bg-[#1E1E1E] rounded p-4'>
                                <div className='flex items-center justify-between mb-4'>
                                    <div className='flex items-center gap-2'>
                                        <div className='flex flex-col gap-2'>
                                            <h2 className='font-semibold flex gap-2 items-center'>Thông tin nhân viên</h2>

                                            {/* Dynamic Status Message */}
                                            <div className='text-xs mt-1'>
                                                {selectedEmployee ? (
                                                    <span className='text-green-600 bg-green-50 px-2 py-1 rounded'>
                                                        Đã chọn: {toTitleCase(selectedEmployee?.empFirstName)}{' '}
                                                        {toTitleCase(selectedEmployee?.empLastName)}
                                                    </span>
                                                ) : empCode ? (
                                                    employees.length > 0 ? (
                                                        <span className='text-blue-600 bg-blue-50 px-2 py-1 rounded'>
                                                            Tìm thấy {employees.length} nhân viên
                                                        </span>
                                                    ) : (
                                                        <span className='text-orange-600 bg-orange-50 px-2 py-1 rounded'>
                                                            Không tìm thấy. Nhập đầy đủ thông tin để thêm mới.
                                                        </span>
                                                    )
                                                ) : (
                                                    <span className='text-muted-foreground'>
                                                        Nhập mã nhân viên để tìm kiếm hoặc thêm mới.
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className='space-y-4 relative'>
                                    {/* Employee Code / Search Field */}
                                    <div className='space-y-1 mb-2'>
                                        <CustomLabel required>Tìm kiếm mã nhân viên</CustomLabel>
                                        <div className='relative'>
                                            <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                                            <Controller
                                                name='empCode'
                                                control={control}
                                                render={({ field }) => (
                                                    <Input
                                                        {...field}
                                                        placeholder='Nhập mã nhân viên...'
                                                        className='pl-10 h-[32px] rounded'
                                                        disabled={!!selectedEmployee}
                                                    />
                                                )}
                                            />

                                            {selectedEmployee && (
                                                <button
                                                    onClick={() => {
                                                        setSelectedEmployee(null)
                                                        setValue('selectedEmployeeId', null)
                                                        setValue('empPassword', '')
                                                    }}
                                                    className='absolute  flex items-center justify-center bg-red-100 rounded right-1 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground'
                                                >
                                                    <XIcon className='w-4 h-4 text-red-500' />
                                                </button>
                                            )}
                                        </div>
                                        {errors.empCode && <p className='text-destructive text-xs'>{errors.empCode.message}</p>}

                                        {/* Search Results Dropdown - Absolute Position */}
                                        {empCode && employees.length > 0 && !selectedEmployee && (
                                            <div className='absolute z-50 top-[65px] left-0 w-full bg-white dark:bg-[#1E1E1E] border border-input rounded-lg shadow-lg max-h-60 overflow-y-auto'>
                                                {employees.map((employee) => (
                                                    <div
                                                        key={employee.employeeId}
                                                        className='flex items-center gap-3 p-3 hover:bg-accent cursor-pointer border-b last:border-b-0'
                                                        onClick={() => handleSelectEmployee(employee)}
                                                    >
                                                        <div className='shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center'>
                                                            <User className='w-5 h-5 text-primary' />
                                                        </div>
                                                        <div className='flex-1'>
                                                            <div className='font-medium text-sm'>
                                                                {toTitleCase(employee?.empFirstName)}{' '}
                                                                {toTitleCase(employee.empLastName)}
                                                            </div>
                                                            <div className='text-xs text-muted-foreground'>
                                                                {employee.empCode} • {employee.empEmail}
                                                            </div>
                                                        </div>
                                                        <Check className='w-4 h-4 text-green-600' />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Full Name Field */}
                                    <div className='space-y-1 mb-2'>
                                        <CustomLabel required>Họ tên</CustomLabel>
                                        <CustomInput
                                            name='empFullName'
                                            register={register}
                                            errors={errors}
                                            placeholder='Nhập họ và tên đầy đủ'
                                            disabled={!!selectedEmployee}
                                        />
                                    </div>

                                    {/* Email Field */}
                                    <div className='space-y-1 mb-2'>
                                        <CustomLabel required>Email</CustomLabel>
                                        <CustomInput
                                            name='empEmail'
                                            type='email'
                                            register={register}
                                            errors={errors}
                                            placeholder='Nhập email'
                                            disabled={!!selectedEmployee}
                                        />
                                    </div>

                                    {/* Password Field */}
                                    <div className='space-y-1 mb-2'>
                                        <CustomLabel>
                                            Mật khẩu{' '}
                                            {selectedEmployee ? (
                                                <span className='text-orange-600 text-xs'>(Để trống nếu không đổi)</span>
                                            ) : (
                                                <span></span>
                                            )}
                                        </CustomLabel>
                                        <Controller
                                            name='empPassword'
                                            control={control}
                                            render={({ field }) => (
                                                <Input
                                                    {...field}
                                                    type='password'
                                                    placeholder={
                                                        selectedEmployee ? 'Nhập mật khẩu mới (tùy chọn)' : 'Nhập mật khẩu'
                                                    }
                                                />
                                            )}
                                        />
                                        {errors.empPassword && (
                                            <p className='text-destructive text-xs'>{errors.empPassword.message}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Permission Groups (65%) */}
                            <div className='bg-white dark:bg-[#1E1E1E] rounded p-4'>
                                <h2 className=' font-semibold mb-4'>
                                    Nhóm quyền <span className='text-red-500'>*</span>
                                </h2>
                                <div className='space-y-4'>
                                    {/* Toolbar: Search + Add Button */}
                                    <div className='flex items-center gap-2'>
                                        <div className='relative flex-1'>
                                            <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                                            <Input
                                                placeholder='Tìm kiếm nhóm quyền...'
                                                className='pl-10 h-[32px] rounded'
                                                value={groupSearchKeyword}
                                                onChange={(e) => setGroupSearchKeyword(e.target.value)}
                                            />
                                        </div>
                                        <CustomButton
                                            type='button'
                                            size='sm'
                                            className='h-[32px] shrink-0'
                                            onClick={() => setIsAddGroupOpen(true)}
                                        >
                                            Thêm mới
                                        </CustomButton>
                                    </div>

                                    {/* Checkbox List */}
                                    <div className='min-h-[200px]'>
                                        {/* Show error if permissions not selected */}
                                        {errors.groupIds && (
                                            <p className='text-destructive text-xs mb-2'>{errors.groupIds.message}</p>
                                        )}

                                        {filteredGroups && filteredGroups?.length > 0 ? (
                                            <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-2'>
                                                {filteredGroups.map((group) => (
                                                    <div
                                                        key={group.groupId}
                                                        className='flex items-start space-x-3 p-2 rounded border border-input hover:bg-accent/50 cursor-pointer transition-colors'
                                                        onClick={() => toggleGroup(group.groupId)}
                                                    >
                                                        <div onClick={(e) => e.stopPropagation()}>
                                                            <Checkbox
                                                                checked={groupIds.includes(group.groupId)}
                                                                onCheckedChange={() => toggleGroup(group.groupId)}
                                                                className='mt-0.5'
                                                            />
                                                        </div>
                                                        <div className='flex-1'>
                                                            <div className='font-medium text-sm text-blue-600'>{group.name}</div>
                                                            {group.description && (
                                                                <div className='text-xs text-muted-foreground mt-0.5'>
                                                                    {group.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className='flex flex-col items-center justify-center h-[200px] text-muted-foreground border border-dashed rounded-lg bg-muted/30'>
                                                <SearchIcon className='h-8 w-8 mb-2 opacity-50' />
                                                <p className='text-sm'>Không tìm thấy nhóm quyền nào</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Selected Count */}
                                    {groupIds.length > 0 && (
                                        <div className='pt-3 border-t border-input'>
                                            <p className='text-sm text-muted-foreground'>
                                                Đã chọn <span className='font-semibold text-foreground'>{groupIds.length}</span>{' '}
                                                nhóm quyền
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </Main>

            <Sheet open={isAddGroupOpen} onOpenChange={setIsAddGroupOpen}>
                <SheetContent side='right' className='sm:max-w-[1000px] w-full p-0'>
                    <PermissionGroupAddForm
                        onSuccess={() => {
                            setIsAddGroupOpen(false)
                            queryClient.invalidateQueries({ queryKey: ['groups-for-user-add'] })
                        }}
                        onCancel={() => setIsAddGroupOpen(false)}
                    />
                </SheetContent>
            </Sheet>
        </div>
    )
}
