import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, ChevronUp, Maximize2, Minimize2, CheckIcon, MinusIcon } from 'lucide-react'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomUploadMultiImage } from '~/components/customs/cus-upload-multi-image'
import { TipTapEditor } from '~/components/customs/tiptap-editor'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastSuccess, toastError } from '~/libs/toast.lib'
import { cn } from '~/utils/cns'
import { postApi, postFileApi, sendEmailSocialPostApi } from '../co-post.api'
import { type PostFormData, postSchema } from '../co-post.schema'
import { Breadcrumb } from '~/components/bread-crumb'
import { topicApi } from '../../co-defines/co-define-topics/co-define-topic.api'
import { useAuthStore } from '~/stores/auth.store'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { employeeApi } from '~/features/hrm/employees/employee.api'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogClose
} from '~/components/customs/cus-dialog'
import { CustomCheckbox } from '~/components/customs/cus-checkbox'
import { Input } from '~/shadcn/input'
import { Search as SearchIcon } from 'lucide-react'

const IndeterminateCheckbox = ({ checked, onCheckedChange, id, label, labelClassName, onClick }: any) => {
    return (
        <div className='flex items-center gap-1 cursor-pointer' onClick={onClick}>
            <CheckboxPrimitive.Root
                id={id}
                className={cn(
                    'peer border-input size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
                    (checked === true || checked === 'indeterminate') && 'bg-primary border-primary text-primary-foreground text-white'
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

const STATUS_OPTIONS_EDIT = [
    { value: 0, label: 'Bản nháp' },
    { value: 1, label: 'Xuất bản' },
    { value: 2, label: 'Chuyển vào thùng rác' }
]

export function EditPost() {
    const t = useTrans()
    const navigate = useNavigate()
    const { info } = useAuthStore()
    const { id } = useParams<{ id: string }>()
    const queryClient = useQueryClient()
    const [isEditorFullscreen, setIsEditorFullscreen] = useState(false)
    const [originalImages, setOriginalImages] = useState<Array<{ id: number; url: string }>>([])
    const formRef = useRef<HTMLFormElement>(null)

    // Trạng thái modal chọn nhân sự
    const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false)
    const [selectedEmployees, setSelectedEmployees] = useState<Record<number, boolean>>({})
    const [employeeSearchTerm, setEmployeeSearchTerm] = useState('')
    const [tempFormData, setTempFormData] = useState<PostFormData | null>(null)
    const [expandedDepartments, setExpandedDepartments] = useState<Record<string, boolean>>({})

    // Lấy danh sách toàn bộ nhân viên đang hoạt động để chọn
    const { data: allEmployeesData, isLoading: isLoadingEmployees } = useQuery({
        queryKey: ['employees-active', info?.companyId],
        queryFn: () =>
            employeeApi.getAll({
                companyId: Number(info?.companyId),
                isActived: 1, // Chỉ lấy nhân viên đang hoạt động
                pageNumber: 1,
                pageSize: 1000 // Lấy số lượng lớn
            }),
        enabled: !!info?.companyId && isEmployeeModalOpen
    })

    const employees = allEmployeesData?.items || []

    const filteredEmployees = employees.filter((emp) => {
        const fullName = `${emp.empFirstName} ${emp.empLastName}`.toLowerCase()
        return fullName.includes(employeeSearchTerm.toLowerCase()) || emp.empCode.toLowerCase().includes(employeeSearchTerm.toLowerCase())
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
        return filteredEmployees.reduce((acc, emp) => {
            const deptName = emp.employeeCompanyDepartment?.[0]?.departmentName || 'Chưa phân phòng ban'
            if (!acc[deptName]) {
                acc[deptName] = []
            }
            acc[deptName].push(emp)
            return acc
        }, {} as Record<string, typeof employees>)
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
        if (isEmployeeModalOpen && employees.length > 0) {
            const initialSelection: Record<number, boolean> = {}
            employees.forEach((emp) => {
                initialSelection[emp.employeeId] = true
            })
            setSelectedEmployees(initialSelection)
        }
        // Chỉ chạy một lần khi mở modal
    }, [isEmployeeModalOpen, employees.length > 0])

    // Lấy danh sách chủ đề từ API
    const { data: topics } = useQuery({
        queryKey: ['topics-active'],
        queryFn: () => topicApi.getAll(true) // Chỉ lấy chủ đề đang hoạt động
    })

    // Chuyển đổi chủ đề thành các tùy chọn cho dropdown
    const topicOptions =
        topics?.map((topic) => ({
            value: topic.id,
            label: topic.tpName
        })) || []

    const { data: post, isLoading } = useQuery({
        queryKey: ['post', id],
        queryFn: () => postApi.getById(Number(id)),
        enabled: !!id
    })

    const {
        control,
        register,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm<PostFormData>({
        resolver: zodResolver(postSchema) as any,
        defaultValues: {
            postTitle: '',
            postContent: '',
            isActived: 1,
            employeeId: info?.employeeId,
            topicId: 0,
            postCatalogImageBase64: []
        }
    })

    // Cập nhật form khi dữ liệu bài viết được tải xong
    useEffect(() => {
        if (post) {
            const imageUrls = post.postFiles?.map((file) => file.pfUrl) || []
            const imageData = post.postFiles?.map((file) => ({ id: file.id, url: file.pfUrl })) || []

            setOriginalImages(imageData)

            reset({
                postTitle: post.postTitle,
                postContent: post.postContent,
                isActived: post.isActived,
                topicId: post.topicId,
                employeeId: post.employeeId,
                postCatalogImageBase64: imageUrls
            })
        }
    }, [post, reset])

    // Xử lý thêm ảnh mới - gọi API ngay lập tức
    const handleAddImage = async (base64: string, _preview: string) => {
        try {
            await postFileApi.create({
                postId: Number(id),
                pfUrl: base64
            })
            toastSuccess({ keyLang: 'Thêm ảnh thành công' })
            // Làm mới dữ liệu bài viết để lấy ảnh mới cùng ID bài viết
            queryClient.invalidateQueries({ queryKey: ['post', id] })
        } catch (error) {
            toastError({ keyLang: 'Thêm ảnh thất bại' })
            throw error // Re-throw to prevent UI update
        }
    }

    // Xử lý xóa ảnh - gọi API ngay lập tức
    const handleRemoveImage = async (_index: number, value: string, _preview: string) => {
        try {
            // Tìm ID ảnh từ originalImages
            const imageToDelete = originalImages.find((img) => img.url === value)

            if (imageToDelete) {
                await postFileApi.delete(imageToDelete.id)
                toastSuccess({ keyLang: 'Xóa ảnh thành công' })
                // Cập nhật originalImages để loại bỏ ảnh đã xóa
                setOriginalImages((prev) => prev.filter((img) => img.id !== imageToDelete.id))
                // Làm mới dữ liệu bài viết
                queryClient.invalidateQueries({ queryKey: ['post', id] })
            }
        } catch (error) {
            toastError({ keyLang: 'Xóa ảnh thất bại' })
            throw error // Re-throw to prevent UI update
        }
    }

    const updatePostMutation = useMutation({
        mutationFn: async (data: PostFormData & { postEmployeeReceivers?: { employeeId: number }[] }) => {
            // Chỉ cập nhật thông tin bài viết, hình ảnh đã được xử lý riêng
            const { postCatalogImageBase64, ...postData } = data
            await postApi.update(Number(id), postData as PostFormData)

            if (data.isActived === 1 && data.postEmployeeReceivers && data.postEmployeeReceivers.length > 0) {
                const toEmployeeIds = data.postEmployeeReceivers.map((r: any) => r.employeeId)
                try {
                    const postId = Number(id)
                    const contentPreview = data.postContent ? data.postContent.replace(/<[^>]*>/g, '').substring(0, 200) + '...' : ''
                    const postUrl = `${window.location.origin}/communications-internal/post-detail/${postId}`
                    const authorName = `${info?.empFirstName || ''} ${info?.empLastName || ''}`
                    const postDate = new Date().toLocaleDateString('vi-VN')

                    await sendEmailSocialPostApi.send({
                        sendEmployeeId: info?.employeeId,
                        toEmployeeIds,
                        replaceKeys: [
                            { key: '{{POST_TITLE}}', value: data.postTitle },
                            { key: '{{POST_CONTENT_PREVIEW}}', value: contentPreview },
                            { key: '{{POST_URL}}', value: postUrl },
                            { key: '{{AUTHOR_NAME}}', value: authorName },
                            { key: '{{POST_DATE}}', value: postDate }
                        ],
                        postId,
                        isType: true,
                        keyLangConfig: 'ERP_SEND_EMAIL_SOCIAL_POST'
                    })
                } catch (emailError) {
                    console.error('Failed to send email notification:', emailError)
                }
            }

            return true
        },
        onSuccess: () => {
            toastSuccess({ keyLang: 'Cập nhật bài viết thành công' })
            queryClient.invalidateQueries({ queryKey: ['post', id] })
            queryClient.invalidateQueries({ queryKey: ['posts'] })
            queryClient.invalidateQueries({ queryKey: ['post-list'] })
            navigate('/communications-internal')
        },
        onError: () => {
            toastError({ keyLang: 'Cập nhật bài viết thất bại' })
        }
    })

    const onSubmit = (data: PostFormData) => {
        if (data.isActived === 1) {
            // If publishing, open the employee selection modal
            setTempFormData(data)
            setIsEmployeeModalOpen(true)
        } else {
            // If draft or trash, update immediately
            updatePostMutation.mutate(data)
        }
    }

    const handleConfirmUpdate = () => {
        if (!tempFormData) return

        const selectedIds = Object.keys(selectedEmployees).map(Number)
        const postEmployeeReceivers = selectedIds.map((employeeId) => ({
            postId: Number(id),
            employeeId
        }))

        const finalData = {
            ...tempFormData,
            postEmployeeReceivers
        }

        updatePostMutation.mutate(finalData)
        setIsEmployeeModalOpen(false)
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => navigate('/communications-internal'),
        onSubmitShortcut: handleSubmit(onSubmit)
    })

    if (isLoading) {
        return <div>Đang tải...</div>
    }

    return (
        <div className='flex flex-col h-screen overflow-hidden'>
            <Header fixed>
                <div className={`ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full`}>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            <Main fixed className='flex-1 flex flex-col overflow-hidden pb-4 bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <div className='flex mb-3 items-center gap-3 px-4 sm:gap-4'>
                    <div className='flex items-center justify-between w-full'>
                        <Breadcrumb paths={['Truyền thông nội bộ', 'Chỉnh sửa thông báo']} />

                        <ButtonsActionForm
                            onCancel={() => navigate('/communications-internal')}
                            isSaving={updatePostMutation.isPending}
                            saveFormId='edit-post-form'
                        />
                    </div>
                </div>
                <form id='edit-post-form' onSubmit={handleSubmit(onSubmit)} className='flex flex-col h-full gap-4' ref={formRef}>
                    <div className='flex flex-1 overflow-hidden gap-4'>
                        {/* Cột trái - 40% */}
                        <div className='w-[40%] flex flex-col gap-3 overflow-y-auto bg-white dark:bg-gray-800 p-4 rounded'>
                            {/* Nhập tiêu đề */}
                            <div className='space-y-1'>
                                <CustomLabel required>Tiêu đề bài viết</CustomLabel>
                                <CustomInput
                                    register={register}
                                    name='postTitle'
                                    placeholder='Nhập tiêu đề bài viết...'
                                    errors={errors}
                                />
                            </div>

                            {/* Chọn chủ đề */}
                            <div className='space-y-1'>
                                <CustomLabel required>Chủ đề</CustomLabel>
                                <CustomDropdownInput
                                    control={control}
                                    name='topicId'
                                    placeholder='Chọn chủ đề'
                                    options={topicOptions}
                                    errors={errors}
                                />
                            </div>

                            {/* Tải lên hình ảnh */}
                            <div className='space-y-1'>
                                <CustomUploadMultiImage
                                    control={control}
                                    name='postCatalogImageBase64'
                                    label='Hình ảnh đính kèm'
                                    maxFiles={4}
                                    error={errors.postCatalogImageBase64?.message}
                                    onAdd={handleAddImage}
                                    onRemove={handleRemoveImage}
                                />
                                <p className='text-xs text-orange-500 mt-2'>
                                    Tải lên tối đa 4 file, định dạng file: .png, .jpg, .jpeg
                                </p>

                                {/* Chọn trạng thái - Phiên bản chỉnh sửa với 3 tùy chọn */}
                                <div className='space-y-1 mt-2'>
                                    <CustomLabel required>Trạng thái</CustomLabel>

                                    <CustomDropdownInput
                                        control={control}
                                        name='isActived'
                                        placeholder='Chọn trạng thái'
                                        options={STATUS_OPTIONS_EDIT}
                                        errors={errors}
                                    />
                                </div>
                                <div className='text-xs text-orange-500 space-y-2 mt-2 p-3 bg-orange-50 dark:bg-gray-900 rounded'>
                                    <p>Lưu ý:</p>
                                    <p>
                                        <strong>Bản nháp:</strong> Bài viết sẽ được lưu nhưng chưa hiển thị cho người dùng. Bạn có
                                        thể chỉnh sửa và xuất bản sau.
                                    </p>
                                    <p>
                                        <strong>Xuất bản:</strong> Bài viết sẽ được hiển thị ngay lập tức cho tất cả người dùng.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Trình soạn thảo nội dung */}
                        <div
                            className={cn(
                                'flex flex-col bg-white dark:bg-gray-800 p-4 rounded overflow-hidden transition-all duration-300 ease-in-out',
                                isEditorFullscreen ? 'fixed inset-0 z-50 flex-1' : 'flex-1'
                            )}
                        >
                            <div className='flex items-center justify-between mb-1'>
                                <CustomLabel required>Nội dung bài viết</CustomLabel>
                                <button
                                    type='button'
                                    onClick={() => setIsEditorFullscreen(!isEditorFullscreen)}
                                    className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors'
                                    title={isEditorFullscreen ? 'Thu gọn' : 'Mở rộng'}
                                >
                                    {isEditorFullscreen ? (
                                        <Minimize2 className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                    ) : (
                                        <Maximize2 className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                    )}
                                </button>
                            </div>
                            <div className='flex-1 overflow-hidden relative'>
                                <Controller
                                    control={control}
                                    name='postContent'
                                    render={({ field }) => (
                                        <TipTapEditor
                                            value={field.value}
                                            onChange={field.onChange}
                                            placeholder='Viết nội dung bài viết ở đây...'
                                            className='absolute inset-0'
                                        />
                                    )}
                                />
                            </div>
                            {errors.postContent && <p className='text-xs text-red-500 mt-1'>{errors.postContent.message}</p>}
                        </div>
                    </div>
                </form>

                {/* Modal chọn nhân sự */}
                <Dialog open={isEmployeeModalOpen} onOpenChange={setIsEmployeeModalOpen}>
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
                                    id='select-all-employees-edit'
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
                                                        onCheckedChange={(checked: any) => handleSelectDepartment(deptName, checked === 'indeterminate' ? true : !!checked)}
                                                        onClick={(e: any) => e.stopPropagation()}
                                                    />
                                                    <span className='text-sm font-bold flex-1'>{deptName} ({deptEmployees.length})</span>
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
                                                                    handleSelectEmployee(emp.employeeId, !selectedEmployees[emp.employeeId])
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
                                    <div className='text-center py-10 text-muted-foreground'>
                                        Không tìm thấy nhân sự nào
                                    </div>
                                )}
                            </div>
                        </div>

                        <DialogFooter className='border-t pt-4'>
                            <DialogClose asChild>
                                <CustomButton color='primary' mode='outline'>
                                    Đóng
                                </CustomButton>
                            </DialogClose>
                            <CustomButton
                                onClick={handleConfirmUpdate}
                                disabled={Object.keys(selectedEmployees).length === 0}
                            >
                                Gửi Email
                            </CustomButton>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </Main>
        </div>
    )
}
