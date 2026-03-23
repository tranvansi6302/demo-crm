import { Breadcrumb } from '~/components/bread-crumb'
import { CustomButton } from '~/components/customs/cus-button'
import { DatepickerInput } from '~/components/customs/cus-datepicker'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomSearchableDropdown } from '~/components/customs/cus-searchable-dropdown'
import { CustomTextarea } from '~/components/customs/cus-textarea'

import { CustomUploadAvatar } from '~/components/customs/cus-upload-avatar'
import { CustomHierarchicalDropdown, type HierarchicalOption } from '~/components/customs/cus-hierarchical-dropdown'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { BriefcaseIcon, PhoneIcon, UserIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm, type SubmitHandler } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { AgeConfirmationDialog } from '~/components/dialogs/age-confirmation-dialog'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { companyApi } from '~/features/category/cate-company/company.api'
import { webLocationApi } from '~/features/category/web-location/web-location.api'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'
import { cn } from '~/utils/cns'
import { t } from '~/utils/i18n'

import { companyDepartmentApi } from '~/features/category/cate-company/company-department.api'
import { bankApi } from '../../defines/hr-define-banks/hr-define-bank.api'
import { degreeApi } from '../../defines/hr-define-degrees/hr-define-degree.api'
import { maritalApi } from '../../defines/hr-define-maritals/hr-define-marital.api'
import { nationApi } from '../../defines/hr-define-nations/hr-define-nation.api'
import { religionApi } from '../../defines/hr-define-religions/hr-define-religion.api'
import { roleApi } from '../../defines/hr-define-roles/hr-define-role.api'
import { trainingMajorApi } from '../../defines/hr-define-training-majors/hr-define-training-major.api'
import { employeeApi } from '../employee.api'
import { employeeSchema, type AddEmployeeSchemaFormType } from '../employee.schema'
import LangText from '~/components/lang-text'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'

export default function EmployeeAdd() {
    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
        setValue,
        watch
    } = useForm({
        resolver: zodResolver(employeeSchema()),
        mode: 'onChange',
        defaultValues: {
            isActived: 1
        }
    })

    const navigate = useNavigate()
    const { info } = useAuthStore()

    // State for age confirmation dialog
    const [showAgeDialog, setShowAgeDialog] = useState(false)
    const [pendingBirthday, setPendingBirthday] = useState<number | null>(null)
    const [calculatedAge, setCalculatedAge] = useState<number>(0)
    const [previousBirthday, setPreviousBirthday] = useState<number | null>(null)
    const formRef = useRef<HTMLFormElement>(null)

    // Ref to prevent infinite loop when restoring birthday value
    const isRestoringValue = useRef(false)

    // Watch birthday field
    const empBirthday = watch('empBirthday')

    // Watch companyId to load departments when company is selected
    const companyId = watch('companyId')

    // Calculate age from birthday timestamp (in seconds)
    const calculateAge = (birthdayTimestamp: number): number => {
        const today = new Date()
        // Convert timestamp from seconds to milliseconds
        const birthDate = new Date(birthdayTimestamp * 1000)

        let age = today.getFullYear() - birthDate.getFullYear()
        const monthDiff = today.getMonth() - birthDate.getMonth()

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--
        }

        return age
    }

    // Handle birthday change
    useEffect(() => {
        // Skip if we're restoring the value
        if (isRestoringValue.current) {
            isRestoringValue.current = false
            return
        }

        if (empBirthday && empBirthday !== previousBirthday) {
            const age = calculateAge(empBirthday as number)
            console.log('Calculated age:', age)

            // Check if age is less than 18 (including negative ages for future dates)
            if (age < 18) {
                console.log('Age < 18, showing dialog')
                // Store the pending birthday and show dialog
                setPendingBirthday(empBirthday as number)
                setCalculatedAge(Math.max(0, age)) // Display 0 for negative ages
                setShowAgeDialog(true)
                // Reset to previous value temporarily
                isRestoringValue.current = true
                if (previousBirthday !== null) {
                    setValue('empBirthday', previousBirthday as any)
                } else {
                    setValue('empBirthday', undefined as any)
                }
            } else {
                console.log('Age >= 18, accepting birthday')
                // Age is valid, update previous birthday
                setPreviousBirthday(empBirthday as number)
            }
        }
    }, [empBirthday, previousBirthday, setValue])

    // Reset department when company changes
    useEffect(() => {
        setValue('cdId', undefined as any)
    }, [companyId, setValue])

    // Handle age confirmation
    const handleAgeConfirm = () => {
        if (pendingBirthday) {
            setValue('empBirthday', pendingBirthday as any)
            setPreviousBirthday(pendingBirthday)
        }
        setShowAgeDialog(false)
        setPendingBirthday(null)
    }

    // Handle age cancellation
    const handleAgeCancel = () => {
        console.log('=== AGE CANCEL CLICKED ===')
        console.log('Previous birthday:', previousBirthday)
        setShowAgeDialog(false)
        setPendingBirthday(null)
        // Explicitly restore previous value
        isRestoringValue.current = true
        if (previousBirthday !== null) {
            console.log('Restoring to previous birthday:', previousBirthday)
            setValue('empBirthday', previousBirthday as any)
        } else {
            console.log('Clearing birthday (no previous value)')
            setValue('empBirthday', undefined as any)
        }
    }

    // Các api định nghĩa để hiển thị lên dropdown
    const { data: bankDataOptions } = useQuery({
        queryKey: ['bank'],
        queryFn: bankApi.getAll,
        select: (data) => [{ value: 0, label: 'Không có' }, ...data.map((item) => ({ value: item.id, label: item.bankName }))]
    })

    const { data: countryDataOptions } = useQuery({
        queryKey: ['country'],
        queryFn: webLocationApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: `${item.localization}` }))
    })

    const { data: companyInfo } = useQuery({
        queryKey: ['companyInfo'],
        queryFn: () => companyApi.getById(info?.companyId),
        select: (data) => data
    })

    const companyDataOptions = [
        {
            value: companyInfo?.id,
            label: `${companyInfo?.name} - ${companyInfo?.taxCode}`
        }
    ]

    const { data: roleDataOptions } = useQuery({
        queryKey: ['role'],
        queryFn: roleApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: `${item.empRoleName}` }))
    })

    const { data: trainingMajorDataOptions } = useQuery({
        queryKey: ['trainingMajor'],
        queryFn: trainingMajorApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: `${item.trainingMajorName}` }))
    })

    const { data: degreeDataOptions } = useQuery({
        queryKey: ['degree'],
        queryFn: degreeApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: `${item.degreeName}` }))
    })

    const { data: nationDataOptions } = useQuery({
        queryKey: ['nation'],
        queryFn: nationApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: `${item.nationName}` }))
    })

    const { data: maritalDataOptions } = useQuery({
        queryKey: ['marital'],
        queryFn: maritalApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: `${item.maritalName}` }))
    })

    const { data: religionDataOptions } = useQuery({
        queryKey: ['religion'],
        queryFn: religionApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: `${item.religionName}` }))
    })

    const mapDepartments = (data: any): HierarchicalOption[] => {
        const items = Array.isArray(data) ? data : data?.items || []
        return items.map((item: any) => {
            const children = item?.children || item?.childrens
            return {
                value: item.ccId,
                label: item.departmentName || item?.departmentInfo?.departmentName || 'Trống',
                children: children && children.length > 0 ? mapDepartments(children) : []
            }
        })
    }

    const { data: companyDepartmentDataOptions } = useQuery({
        queryKey: ['company-departments', companyId],
        queryFn: () => companyDepartmentApi.getAll(Number(companyId)),
        select: (data: any) => mapDepartments(data),
        enabled: !!companyId && companyId !== 0
    })

    // Fetch provinces for birth place
    const { data: provinceOptions } = useQuery({
        queryKey: ['provinces', 0],
        queryFn: () => webLocationApi.getWards(0),
        select: (data) => data.map((item) => ({ value: item.id, label: item.name }))
    })

    // ====================== Xử lý api thêm mới nhân viên =================

    const createEmployeeMutation = useMutation({
        mutationFn: employeeApi.create,
        onSuccess: () => {
            toastSuccess({
                keyLang: 'ERP_HR_EMP_TOAST_ADD_SUCCESS'
            })
            navigate('/hrm/employees')
        }
    })

    useEffect(() => {
        console.log(errors)
        if (Object.keys(errors).length > 0) {
            toastError({
                keyLang: 'ERP_HR_EMP_TOAST_VALIDATE_FAIL'
            })
        }
    }, [errors])

    const onSubmit: SubmitHandler<AddEmployeeSchemaFormType> = (data) => {
        // Helper function to remove empty/default values
        const cleanPayload = (obj: any) => {
            const cleaned: any = {}
            Object.keys(obj).forEach((key) => {
                const value = obj[key]
                // Chỉ thêm vào payload nếu:
                // - Không phải undefined
                // - Không phải empty string (trừ khi là required field)
                // - Không phải 0 (trừ khi là empGender hoặc required field)
                if (value !== undefined && value !== null) {
                    // Required fields - luôn gửi
                    if (
                        [
                            'empCitizenIdentity',
                            'empTaxCode',
                            'empCode',
                            'empFullName',
                            'empFirstName',
                            'empLastName',
                            'empGender',
                            'empTel',
                            'empEmail',
                            'companyId',
                            'cdId'
                        ].includes(key)
                    ) {
                        cleaned[key] = value
                    }
                    // Optional fields - chỉ gửi nếu có giá trị thực
                    else if (value !== '' && value !== 0) {
                        cleaned[key] = value
                    }
                }
            })
            return cleaned
        }

        const payload = cleanPayload({
            ...data,
            password: null,
            companyId: data.companyId || info?.companyId,
            empGender: data.empGender === 1
            // empFirstName và empLastName giữ nguyên từ form
        })
        console.log('payload', payload)
        createEmployeeMutation.mutate(payload)
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => navigate('/hrm/employees'),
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
            {/* Breadcrumb and Action Bar - Fixed at top */}
            <div className={cn('z-40 h-12 pt-3 shrink-0 w-full bg-[#F9F9F9] dark:border-gray-800')}>
                <div className='flex h-full items-center gap-3 px-4 sm:gap-4'>
                    <div className='flex items-center justify-between w-full'>
                        <Breadcrumb paths={[t('ERP_HR_MANAGEMENT'), t('ERP_HR_EMP_FORM_ADD')]} />

                        <ButtonsActionForm
                            onCancel={() => navigate('/hrm/employees')}
                            isSaving={createEmployeeMutation.isPending}
                            saveFormId='add-employee-form'
                        />
                    </div>
                </div>
            </div>
            <Main className='flex-1 overflow-y-auto bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <form className='rounded h-full' id='add-employee-form' onSubmit={handleSubmit(onSubmit)} ref={formRef}>
                    <div className='content-scroll-container flex flex-col gap-3 overflow-y-auto min-h-full'>
                        {/* Thông tin chung - Grid 2 columns */}
                        <div
                            id='section-general'
                            className={cn('w-full scroll-mt-20 bg-white rounded p-6 transition-all duration-500')}
                        >
                            <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                                <UserIcon className='w-5 h-5' />
                                <LangText langKey='ERP_HR_EMP_FORM_BASIC_INFO' />
                            </h2>
                            <div className='flex mb-6 pb-6 border-b border-gray-200 dark:border-gray-700'>
                                <CustomUploadAvatar
                                    control={control}
                                    name='empImageBase64'
                                    className='flex-row gap-4'
                                    size={60}
                                    mode='employee'
                                />
                            </div>
                            <div className='grid grid-cols-2 gap-y-4 gap-x-10'>
                                {/* Row 1 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_EMP_CODE' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='empCode'
                                        register={register}
                                        errors={errors}
                                        placeholder={`${t('ERP_HR_EMP_FORM_EMP_CODE')} *`}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_CITIZEN_ID' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='empCitizenIdentity'
                                        placeholder={t('ERP_HR_EMP_FORM_CITIZEN_ID_PLACEHOLDER')}
                                        register={register}
                                        errors={errors}
                                    />
                                </div>

                                {/* Row 3 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_FIRST_NAME' />
                                    </CustomLabel>
                                    <CustomInput
                                        placeholder={`${t('ERP_HR_EMP_FORM_FIRST_NAME')} *`}
                                        name='empFirstName'
                                        register={register}
                                        errors={errors}
                                    />
                                </div>

                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_ISSUE_DATE' />
                                    </CustomLabel>
                                    <DatepickerInput
                                        control={control}
                                        name='empCitizenIdentityDate'
                                        placeholder={t('ERP_HR_EMP_FORM_ISSUE_DATE_PLACEHOLDER')}
                                        errors={errors}
                                    />
                                </div>

                                {/* Row 2 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_LAST_NAME' />
                                    </CustomLabel>
                                    <CustomInput
                                        placeholder={`${t('ERP_HR_EMP_FORM_LAST_NAME_INPUT')} *`}
                                        name='empLastName'
                                        register={register}
                                        errors={errors}
                                    />
                                </div>

                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_ISSUE_PLACE' />
                                    </CustomLabel>
                                    <CustomInput
                                        placeholder={t('ERP_HR_EMP_FORM_ISSUE_PLACE')}
                                        name='empCitizenIdentityPlace'
                                        register={register}
                                        errors={errors}
                                    />
                                </div>

                                {/* Row 4 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_GENDER' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='empGender'
                                        placeholder={t('ERP_HR_EMP_FORM_GENDER_PLACEHOLDER')}
                                        options={[
                                            { label: 'Nam', value: 0 },
                                            { label: 'Nữ', value: 1 }
                                        ]}
                                        errors={errors}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_TAX_CODE' />
                                    </CustomLabel>
                                    <CustomInput
                                        name='empTaxCode'
                                        placeholder={t('ERP_HR_EMP_FORM_TAX_CODE')}
                                        register={register}
                                        errors={errors}
                                    />
                                </div>

                                {/* Row 5 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_BIRTHDAY' />
                                    </CustomLabel>
                                    <DatepickerInput
                                        control={control}
                                        name='empBirthday'
                                        placeholder={t('ERP_HR_EMP_FORM_BIRTHDAY_PLACEHOLDER')}
                                        errors={errors}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_BIRTH_PLACE' />
                                    </CustomLabel>
                                    <CustomSearchableDropdown
                                        control={control}
                                        name='empPlaceOfBirth'
                                        placeholder={t('ERP_HR_EMP_FORM_BIRTH_PLACE_PLACEHOLDER')}
                                        searchPlaceholder={t('ERP_HR_EMP_FORM_SEARCH_PROVINCE')}
                                        options={provinceOptions || []}
                                        errors={errors}
                                    />
                                </div>

                                {/* Row 6 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_NATIONALITY' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='countryId'
                                        placeholder={t('ERP_HR_EMP_FORM_NATIONALITY_PLACEHOLDER')}
                                        options={countryDataOptions as []}
                                        errors={errors}
                                    />
                                </div>
                                <div></div>

                                {/* Row 7 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_ETHNICITY' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='nationId'
                                        placeholder={t('ERP_HR_EMP_FORM_ETHNICITY_PLACEHOLDER')}
                                        options={nationDataOptions as []}
                                        errors={errors}
                                    />
                                </div>
                                <div></div>

                                {/* Row 8 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_RELIGION' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='religionId'
                                        placeholder={t('ERP_HR_EMP_FORM_RELIGION_PLACEHOLDER')}
                                        options={religionDataOptions as []}
                                        errors={errors}
                                    />
                                </div>
                                <div></div>

                                {/* Row 9 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_MARITAL' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='maritalId'
                                        placeholder={t('ERP_HR_EMP_FORM_MARITAL_PLACEHOLDER')}
                                        options={maritalDataOptions as []}
                                        errors={errors}
                                    />
                                </div>
                                <div></div>
                            </div>
                        </div>

                        {/* Thông tin liên hệ - Grid 2 columns */}
                        <div
                            id='section-contact'
                            className={cn('w-full scroll-mt-20 bg-white rounded p-6 transition-all duration-500')}
                        >
                            <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                                <PhoneIcon className='w-5 h-5' />
                                <LangText langKey='ERP_HR_EMP_FORM_CONTACT_INFO' />
                            </h2>
                            <div className='grid grid-cols-2 gap-y-4 gap-x-10'>
                                {/* Row 1 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_EMAIL' />
                                    </CustomLabel>
                                    <CustomInput
                                        placeholder={t('ERP_HR_EMP_FORM_EMAIL_PLACEHOLDER')}
                                        name='empEmail'
                                        register={register}
                                        errors={errors}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_PROVINCE' />
                                    </CustomLabel>
                                    <Controller
                                        control={control}
                                        name='cityId'
                                        render={({ field }) => {
                                            const { data: provincesData } = useQuery({
                                                queryKey: ['provinces', 0],
                                                queryFn: () => webLocationApi.getWards(0)
                                            })
                                            const provinceOptions =
                                                provincesData?.map((p) => ({ value: p.id, label: p.name })) || []
                                            return (
                                                <CustomSearchableDropdown
                                                    control={control}
                                                    name='cityId'
                                                    options={provinceOptions}
                                                    placeholder={t('ERP_CR_CUS_FORM_PROVINCE_SELECT')}
                                                    searchPlaceholder={t('ERP_HR_EMP_FORM_SEARCH_PROVINCE')}
                                                    errors={errors}
                                                />
                                            )
                                        }}
                                    />
                                </div>

                                {/* Row 2 */}

                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_PHONE' />
                                    </CustomLabel>
                                    <CustomInput
                                        placeholder={t('ERP_HR_EMP_FORM_PHONE_PLACEHOLDER')}
                                        name='empTel'
                                        register={register}
                                        errors={errors}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_WARD' />
                                    </CustomLabel>
                                    <Controller
                                        control={control}
                                        name='empPlaceOfResidenceWardId'
                                        render={({ field }) => {
                                            const cityId = watch('cityId')
                                            const { data: wardsData } = useQuery({
                                                queryKey: ['wards', cityId],
                                                queryFn: () => webLocationApi.getWards(cityId),
                                                enabled: !!cityId && cityId !== 0
                                            })
                                            const wardOptions = wardsData?.map((w) => ({ value: w.id, label: w.name })) || []
                                            const isDisabled = !cityId || cityId === 0
                                            return isDisabled ? (
                                                <button
                                                    type='button'
                                                    disabled
                                                    className='flex h-9 w-full items-center justify-between rounded-md border border-input bg-muted px-3 py-1 text-sm text-muted-foreground cursor-not-allowed opacity-50'
                                                >
                                                    <span className='text-sm'>
                                                        <LangText langKey='ERP_HR_EMP_FORM_WARD_HINT' />
                                                    </span>
                                                </button>
                                            ) : (
                                                <CustomSearchableDropdown
                                                    control={control}
                                                    name='empPlaceOfResidenceWardId'
                                                    options={wardOptions}
                                                    placeholder={t('ERP_HR_EMP_FORM_WARD_PLACEHOLDER')}
                                                    searchPlaceholder={t('ERP_HR_EMP_FORM_SEARCH_WARD')}
                                                    errors={errors}
                                                />
                                            )
                                        }}
                                    />
                                </div>

                                {/* Row 3 */}
                                <div></div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_PERMANENT_ADDRESS' />
                                    </CustomLabel>
                                    <CustomTextarea
                                        name='empPlaceOfResidenceAddress'
                                        register={register}
                                        errors={errors}
                                        placeholder={t('ERP_HR_EMP_FORM_ADDRESS_PLACEHOLDER')}
                                        className='h-[83px]'
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Thông tin công việc - Grid 2 columns */}
                        <div
                            id='section-work'
                            className={cn('w-full scroll-mt-20 bg-white rounded p-6 transition-all duration-500 pb-40')}
                        >
                            <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                                <BriefcaseIcon className='w-5 h-5' /> <LangText langKey='ERP_HR_EMP_FORM_JOB_INFO' />
                            </h2>
                            <div className='grid grid-cols-2 gap-y-4 gap-x-10'>
                                {/* Row 1 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_COMPANY' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='companyId'
                                        placeholder={t('ERP_HR_EMP_FORM_COMPANY_PLACEHOLDER')}
                                        options={companyDataOptions as []}
                                        errors={errors}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_DEGREE' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='degreeId'
                                        placeholder={t('ERP_HR_EMP_FORM_DEGREE_PLACEHOLDER')}
                                        options={degreeDataOptions as []}
                                        errors={errors}
                                    />
                                </div>

                                {/* Row 2 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_DEPARTMENT' />
                                    </CustomLabel>
                                    <Controller
                                        control={control}
                                        name='cdId'
                                        render={({ field }) => {
                                            const isDisabled = !companyId || companyId === 0
                                            return isDisabled ? (
                                                <button
                                                    type='button'
                                                    disabled
                                                    className='flex h-9 w-full items-center justify-between rounded-md border border-input bg-muted px-3 py-1 text-sm text-muted-foreground cursor-not-allowed opacity-50'
                                                >
                                                    <span className='text-sm'>
                                                        <LangText langKey='ERP_HR_EMP_FORM_DEPARTMENT_HINT' />
                                                    </span>
                                                </button>
                                            ) : (
                                                <CustomHierarchicalDropdown
                                                    control={control}
                                                    name='cdId'
                                                    placeholder={t('ERP_HR_EMP_FORM_DEPARTMENT_PLACEHOLDER')}
                                                    options={companyDepartmentDataOptions || []}
                                                    errors={errors}
                                                />
                                            )
                                        }}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_EDUCATION_LEVEL' />
                                    </CustomLabel>
                                    <CustomInput
                                        placeholder={t('ERP_HR_EMP_FORM_EDUCATION_LEVEL')}
                                        name='empEducationLevel'
                                        register={register}
                                        errors={errors}
                                    />
                                </div>

                                {/* Row 3 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_ROLE' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='empRoleId'
                                        placeholder={t('ERP_HR_EMP_FORM_ROLE_PLACEHOLDER')}
                                        options={roleDataOptions as []}
                                        errors={errors}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_TRAIN_MAJOR' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='traMajId'
                                        placeholder={t('ERP_HR_EMP_FORM_TRAIN_MAJOR_PLACEHOLDER')}
                                        options={trainingMajorDataOptions as []}
                                        errors={errors}
                                    />
                                </div>

                                {/* Row 4 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_JOIN_DATE' />
                                    </CustomLabel>
                                    <DatepickerInput
                                        control={control}
                                        name='empJoinedDate'
                                        placeholder={t('ERP_HR_EMP_FORM_JOIN_DATE_PLACEHOLDER')}
                                        errors={errors}
                                    />
                                </div>
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_BANK_ACCOUNT' />
                                    </CustomLabel>
                                    <CustomInput
                                        placeholder={t('ERP_HR_EMP_FORM_BANK_ACCOUNT_PLACEHOLDER')}
                                        name='empAccountNumber'
                                        register={register}
                                        errors={errors}
                                    />
                                </div>

                                {/* Row 5 */}
                                <div className='flex gap-3 items-start'>
                                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                                        <LangText langKey='ERP_HR_EMP_FORM_BANK' />
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='bankId'
                                        placeholder={t('ERP_HR_EMP_FORM_BANK_PLACEHOLDER')}
                                        options={bankDataOptions as []}
                                        errors={errors}
                                    />
                                </div>
                                <div></div>
                            </div>
                        </div>
                    </div>
                </form>
            </Main>

            {/* Age Confirmation Dialog */}
            <AgeConfirmationDialog
                open={showAgeDialog}
                onOpenChange={setShowAgeDialog}
                onConfirm={handleAgeConfirm}
                onCancel={handleAgeCancel}
                age={calculatedAge}
            />
        </div>
    )
}
