import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { FileText, MapPin, User } from 'lucide-react'
import { useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomLocationSelector } from '~/components/customs/cus-location-selector'
import { CustomMultiSelect } from '~/components/customs/cus-multi-select'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import { CustomUploadAvatar } from '~/components/customs/cus-upload-avatar'
import { LangSwitch } from '~/components/lang-swich'
import LangText from '~/components/lang-text'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { generalDepartmentApi } from '~/features/category/cate-general-departments/cate-general-department.api'
import { positionApi } from '~/features/category/cate-positions/cate-position.api'
import { webLocationApi } from '~/features/category/web-location/web-location.api'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastSuccess } from '~/libs/toast.lib'
import { cn } from '~/utils/cns'
import { companyApi } from '../company.api'
import { companySchema, type CompanyFormReqType } from '../company.schema'

export default function CateCompanyAdd() {
    const navigate = useNavigate()
    const t = useTrans()
    const contentRef = useRef<HTMLDivElement>(null)
    const formRef = useRef<HTMLFormElement>(null)

    const {
        register,
        control,
        handleSubmit,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(companySchema()),
        mode: 'onChange',
        defaultValues: {
            companyPid: 0,
            isActived: true,
            departmentIds: [],
            // positionIds: [1],
            password: undefined // Password sẽ dùng default từ schema khi submit
        }
    })

    // Fetch positions
    const { data: positionDataOptions } = useQuery({
        queryKey: ['positions'],
        queryFn: positionApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: item.positionName }))
    })

    // Fetch departments
    const { data: departmentDataOptions } = useQuery({
        queryKey: ['general-departments'],
        queryFn: () => generalDepartmentApi.getAll(),
        select: (data) => data.map((item) => ({ value: item.id, label: item.departmentName }))
    })

    // Fetch countries
    const { data: countryDataOptions } = useQuery({
        queryKey: ['countries'],
        queryFn: webLocationApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: item.localization }))
    })

    // Fetch parent companies
    const { data: parentCompanyOptions } = useQuery({
        queryKey: ['companies-simple'],
        queryFn: companyApi.getAllSimple,
        select: (data) => [
            { value: 0, label: 'Không có công ty mẹ' },
            ...data.map((item) => ({ value: item.id, label: item.name }))
        ]
    })

    // Create company mutation
    const createCompanyMutation = useMutation({
        mutationFn: companyApi.create,
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Thêm mới doanh nghiệp thành công'
            })
            navigate('/defines/companies')
        }
    })

    // On submit
    const onSubmit = (data: CompanyFormReqType) => {
        const submitData = {
            ...data,
            positionIds: [1],
            password: data.password || 'erp@123' // Dùng default từ schema
        }
        createCompanyMutation.mutate(submitData)
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => navigate('/defines/companies'),
        onSubmitShortcut: handleSubmit(onSubmit)
    })

    return (
        <div className='flex flex-col h-screen overflow-hidden bg-[#f9f9f9] dark:bg-[#1E1E1E]'>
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
            {/* Header Breadcrumb */}
            <div className={cn('z-40 h-12 pt-3 shrink-0 w-full bg-[#F9F9F9] dark:border-gray-800')}>
                <div className='flex h-full items-center gap-3 px-4 sm:gap-4'>
                    <div className='flex items-center justify-between w-full'>
                        <Breadcrumb paths={[t('Thiết lập'), t('ERP_CPN_FORM_ADD_UNIT')]} />

                        <ButtonsActionForm
                            onCancel={() => navigate('/defines/companies')}
                            isSaving={createCompanyMutation.isPending}
                            saveFormId='add-company-form'
                        />
                    </div>
                </div>
            </div>

            <Main className='flex-1 flex overflow-y-scroll p-3'>
                <form id='add-company-form' onSubmit={handleSubmit(onSubmit)} className='rounded h-full w-full' ref={formRef}>
                    <div
                        ref={contentRef}
                        className='content-scroll-container flex flex-col gap-3 overflow-y-auto min-h-full scrollbar-hide relative'
                    >
                        {/* Thông tin chung */}
                        <div
                            id='section-general'
                            className={cn('w-full scroll-mt-20 bg-white rounded p-6 transition-all duration-500')}
                        >
                            <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                                <FileText className='w-5 h-5' /> <LangText langKey='ERP_CPN_FORM_GENERAL_INFO' />
                            </h2>

                            <div className='flex mb-6 pb-6 border-b border-gray-200 dark:border-gray-700'>
                                <CustomUploadAvatar
                                    control={control}
                                    name='imageBase64'
                                    className='flex-row gap-4'
                                    size={80}
                                    mode='employee'
                                    avatarDefault='https://cdn-icons-png.flaticon.com/128/4091/4091542.png'
                                />
                            </div>

                            <div className='grid grid-cols-2 gap-y-4 gap-x-10'>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_COMPANY_NAME' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='name'
                                        register={register}
                                        errors={errors}
                                        placeholder={t('ERP_CPN_FORM_COMPANY_NAME_PLACEHOLDER')}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_TAX_CODE' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='taxCode'
                                        register={register}
                                        errors={errors}
                                        placeholder={t('ERP_CPN_FORM_TAX_CODE_PLACEHOLDER')}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_PARENT_COMPANY' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='companyPid'
                                        placeholder='Chọn công ty mẹ'
                                        options={parentCompanyOptions || []}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_PHONE' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='tel'
                                        register={register}
                                        errors={errors}
                                        placeholder={t('ERP_CPN_FORM_PHONE_PLACEHOLDER')}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>Email</CustomLabel>
                                    <CustomInput name='email' register={register} errors={errors} placeholder='Email' />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>Website</CustomLabel>
                                    <CustomInput name='website' register={register} errors={errors} placeholder='Website' />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_LICENSE' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='license'
                                        register={register}
                                        errors={errors}
                                        placeholder={t('ERP_CPN_FORM_LICENSE_PLACEHOLDER')}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_FOUNDER' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='founder'
                                        register={register}
                                        errors={errors}
                                        placeholder={t('ERP_CPN_FORM_FOUNDER_PLACEHOLDER')}
                                    />
                                </div>
                                <div className='flex gap-3 items-start col-span-2'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_DEPARTMENT' />
                                    </CustomLabel>
                                    <CustomMultiSelect
                                        control={control}
                                        name='departmentIds'
                                        options={departmentDataOptions || []}
                                        placeholder={t('ERP_CPN_FORM_DEPARTMENT_PLACEHOLDER')}
                                        errors={errors}
                                    />
                                </div>
                                {/* <div className='flex gap-3 items-start col-span-2'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_POSITION' />
                                    </CustomLabel>
                                    <CustomMultiSelect
                                        control={control}
                                        name='positionIds'
                                        options={positionDataOptions || []}
                                        placeholder={t('ERP_CPN_FORM_POSITION_PLACEHOLDER')}
                                        errors={errors}
                                    />
                                </div> */}
                            </div>
                        </div>

                        {/* Địa chỉ */}
                        <div
                            id='section-address'
                            className={cn('w-full scroll-mt-20 bg-white rounded p-6 transition-all duration-500')}
                        >
                            <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                                <MapPin className='w-5 h-5' />
                                <LangText langKey='ERP_CPN_FORM_ADDRESS' />
                            </h2>
                            <div className='grid grid-cols-2 gap-y-4 gap-x-10'>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_COUNTRY' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='countryId'
                                        placeholder={t('ERP_CPN_FORM_COUNTRY_PLACEHOLDER')}
                                        options={countryDataOptions || []}
                                        errors={errors}
                                    />
                                </div>
                                <div className='col-span-2'>
                                    <CustomLocationSelector
                                        control={control}
                                        provinceFieldName='provinceId'
                                        wardFieldName='wardId'
                                        provinceLabel={t('ERP_HR_EMP_FORM_PROVINCE')}
                                        wardLabel={t('ERP_HR_EMP_FORM_WARD')}
                                        provincePlaceholder={t('ERP_CR_CUS_FORM_PROVINCE_SELECT')}
                                        wardPlaceholder={t('ERP_HR_EMP_FORM_WARD_PLACEHOLDER')}
                                        provinceRequired={true}
                                        wardRequired={true}
                                        errors={errors}
                                        mode='horizontal'
                                        labelWidth='w-[130px]'
                                    />
                                </div>
                                <div className='flex gap-3 items-start col-span-2'>
                                    <CustomLabel className='whitespace-nowrap w-[130px] pt-2'>
                                        <LangText langKey='ERP_HR_EMP_FORM_PERMANENT_ADDRESS' />
                                    </CustomLabel>
                                    <CustomTextarea
                                        name='address'
                                        register={register}
                                        errors={errors}
                                        placeholder={t('ERP_HR_EMP_FORM_ADDRESS_PLACEHOLDER')}
                                        className='min-h-20'
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Thông tin CEO */}
                        <div
                            id='section-ceo'
                            className={cn('w-full scroll-mt-20 bg-white rounded p-6 transition-all duration-500 mb-20')}
                        >
                            <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                                <User className='w-5 h-5' /> <LangText langKey='ERP_CPN_FORM_CEO_INFO' />
                            </h2>
                            <div className='flex mb-6 pb-6 border-b border-gray-200 dark:border-gray-700'>
                                <div className='flex flex-col'>
                                    <CustomLabel className='mb-2'>
                                        <LangText langKey='ERP_CPN_FORM_CEO_AVATAR' />
                                    </CustomLabel>
                                    <CustomUploadAvatar
                                        control={control}
                                        name='ceoImageBase64'
                                        className='flex-row gap-4'
                                        size={80}
                                        mode='employee'
                                        avatarDefault='https://cdn-icons-png.flaticon.com/128/3135/3135715.png'
                                    />
                                </div>
                            </div>
                            <div className='grid grid-cols-2 gap-y-4 gap-x-10'>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_CEO_NAME' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='ceo'
                                        register={register}
                                        errors={errors}
                                        placeholder={t('ERP_CPN_FORM_CEO_NAME_PLACEHOLDER')}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_CEO_EMAIL' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='ceoEmail'
                                        register={register}
                                        errors={errors}
                                        placeholder={t('ERP_CPN_FORM_CEO_EMAIL_PLACEHOLDER')}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_CPN_FORM_CEO_PHONE' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='ceoTel'
                                        register={register}
                                        errors={errors}
                                        placeholder={t('ERP_CPN_FORM_CEO_PHONE_PLACEHOLDER')}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </Main>
        </div>
    )
}
