import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Maximize2, Minimize2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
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
import { postApi } from '../co-post.api'
import { type PostFormData, postSchema } from '../co-post.schema'
import { topicApi } from '../../co-defines/co-define-topics/co-define-topic.api'
import { useAuthStore } from '~/stores/auth.store'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { SendEmailSelectPopup } from '../send-email-select-popup'

const STATUS_OPTIONS = [
    { value: 0, label: 'Bản nháp' },
    { value: 1, label: 'Xuất bản' }
]

export function CreatePost() {
    const t = useTrans()
    const { info } = useAuthStore()
    const navigate = useNavigate()
    const [isEditorFullscreen, setIsEditorFullscreen] = useState(false)
    const formRef = useRef<HTMLFormElement>(null)

    // Trạng thái modal chọn nhân sự
    const [isEmailPopupOpen, setIsEmailPopupOpen] = useState(false)
    const [createdPostId, setCreatedPostId] = useState<number | null>(null)
    const [tempPostData, setTempPostData] = useState<{ title: string; content: string } | null>(null)

    // Lấy danh sách chủ đề từ API
    const { data: topics } = useQuery({
        queryKey: ['topics-active'],
        queryFn: () => topicApi.getAll(true) // Chỉ lấy các chủ đề đang hoạt động
    })

    // Chuyển đổi chủ đề sang định dạng options cho dropdown
    const topicOptions =
        topics?.map((topic) => ({
            value: topic.id,
            label: topic.tpName
        })) || []

    const {
        control,
        register,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm<PostFormData>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

    const createPostMutation = useMutation({
        mutationFn: async (data: PostFormData) => {
            // Xử lý hình ảnh base64: loại bỏ tiền tố data URL
            const processedData = {
                ...data,
                postCatalogImageBase64:
                    data.postCatalogImageBase64?.map((img) => {
                        return img.split(',')[1] || img // Loại bỏ tiền tố "data:image/...;base64,"
                    }) || []
            }

            const response = await postApi.create(processedData)
            return response
        },
        onSuccess: (response: any, variables) => {
            toastSuccess({ keyLang: 'Tạo bài viết thành công' })

            // @ts-ignore
            const postId = response?.data?.data?.id || response?.data?.id || response?.data?.postId

            if (variables.isActived === 1 && postId) {
                setCreatedPostId(postId)
                setTempPostData({
                    title: variables.postTitle,
                    content: variables.postContent
                })
                setIsEmailPopupOpen(true)
            } else {
                reset()
                navigate('/communications-internal')
            }
        },
        onError: () => {
            toastError({ keyLang: 'Tạo bài viết thất bại' })
        }
    })

    const onSubmit = (data: PostFormData) => {
        createPostMutation.mutate(data)
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => navigate('/communications-internal'),
        onSubmitShortcut: handleSubmit(onSubmit)
    })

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
                <div className='flex  mb-3 items-center gap-3 px-4 sm:gap-4'>
                    <div className='flex items-center justify-between w-full'>
                        <Breadcrumb paths={['Truyền thông nội bộ', 'Tạo bài viết']} />

                        <ButtonsActionForm
                            onCancel={() => navigate('/communications-internal')}
                            isSaving={createPostMutation.isPending}
                            saveFormId='add-post-form'
                        />
                    </div>
                </div>
                <form id='add-post-form' onSubmit={handleSubmit(onSubmit)} className='flex flex-col h-full gap-4' ref={formRef}>
                    <div className='flex flex-1 overflow-hidden gap-4'>
                        {/* Left Column - 40% */}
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
                                />
                                <p className='text-xs text-orange-500 mt-2'>
                                    Tải lên tối đa 4 file, định dạng file: .png, .jpg, .jpeg
                                </p>
                            </div>
                            {/* Chọn trạng thái */}
                            <div className='space-y-1 mt-2'>
                                <CustomLabel required>Trạng thái</CustomLabel>
                                <CustomDropdownInput
                                    control={control}
                                    name='isActived'
                                    placeholder='Chọn trạng thái'
                                    options={STATUS_OPTIONS}
                                    errors={errors}
                                />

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

                {createdPostId && tempPostData && (
                    <SendEmailSelectPopup
                        isOpen={isEmailPopupOpen}
                        onOpenChange={setIsEmailPopupOpen}
                        postId={createdPostId}
                        postTitle={tempPostData.title}
                        postContent={tempPostData.content}
                        onSuccess={() => {
                            reset()
                            navigate('/communications-internal')
                        }}
                    />
                )}
            </Main>
        </div>
    )
}
