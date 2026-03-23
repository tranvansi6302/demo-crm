import { Breadcrumb } from '~/components/bread-crumb'
import { CustomButton } from '~/components/customs/cus-button'
import { DatepickerInput } from '~/components/customs/cus-datepicker'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomLocationSelector } from '~/components/customs/cus-location-selector'
import { CustomSearchableDropdown } from '~/components/customs/cus-searchable-dropdown'
import { CustomSwitch } from '~/components/customs/cus-switch'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import { CustomUploadAvatar } from '~/components/customs/cus-upload-avatar'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import type z from 'zod'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { AgeConfirmationDialog } from '~/components/dialogs/age-confirmation-dialog'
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
import { bankApi } from '../../defines/banks/bank.api'
import { degreeApi } from '../../defines/degrees/degree.api'
import { maritalApi } from '../../defines/hr-define-maritals/hr-define-marital.api'
import { nationApi } from '../../defines/hr-define-nations/hr-define-nation.api'
import { religionApi } from '../../defines/hr-define-religions/hr-define-religion.api'
import { roleApi } from '../../defines/hr-define-roles/hr-define-role.api'
import { trainingMajorApi } from '../../defines/hr-define-training-majors/hr-define-training-major.api'
import { employeeApi } from '../employee.api'
import { employeeSchema } from '../employee.schema'
import LangText from '~/components/lang-text'

export default function EmployeeAdd() {
    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
        setValue,
        watch
    } = useForm<z.infer<typeof employeeSchema>>({
        resolver: zodResolver(employeeSchema),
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

    // Watch birthday field
    const empBirthday = watch('empBirthday')

    // Calculate age from birthday timestamp (in seconds)
    const calculateAge = (birthdayTimestamp: number): number => {
        const today = new Date()
        // Convert timestamp from seconds to milliseconds
        const birthDate = new Date(birthdayTimestamp * 1000)

        console.log('Today:', today.toLocaleDateString())
        console.log('Birth date:', birthDate.toLocaleDateString())

        let age = today.getFullYear() - birthDate.getFullYear()
        const monthDiff = today.getMonth() - birthDate.getMonth()

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--
        }

        return age
    }

    // Handle birthday change
    useEffect(() => {
        console.log('Birthday changed:', empBirthday, 'Previous:', previousBirthday)

        if (empBirthday && empBirthday !== previousBirthday) {
            const age = calculateAge(empBirthday)
            console.log('Calculated age:', age)

            // Check if age is less than 18 (including negative ages for future dates)
            if (age < 18) {
                console.log('Age < 18, showing dialog')
                // Store the pending birthday and show dialog
                setPendingBirthday(empBirthday)
                setCalculatedAge(Math.max(0, age)) // Display 0 for negative ages
                setShowAgeDialog(true)
                // Reset to previous value temporarily
                if (previousBirthday !== null) {
                    setValue('empBirthday', previousBirthday as any)
                } else {
                    setValue('empBirthday', undefined as any)
                }
            } else {
                console.log('Age >= 18, accepting birthday')
                // Age is valid, update previous birthday
                setPreviousBirthday(empBirthday)
            }
        }
    }, [empBirthday, previousBirthday, setValue])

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
        setShowAgeDialog(false)
        setPendingBirthday(null)
        // Keep the previous value (already set in useEffect)
    }

    // Các api định nghĩa để hiển thị lên dropdown
    const { data: bankDataOptions } = useQuery({
        queryKey: ['bank'],
        queryFn: bankApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: item.bankName }))
    })

    const { data: countryDataOptions } = useQuery({
        queryKey: ['country'],
        queryFn: webLocationApi.getAll,
        select: (data) => data.map((item) => ({ value: item.id, label: `${item.localization}` }))
    })

    const { data: companyDataOptions } = useQuery({
        queryKey: ['company'],
        queryFn: () =>
            companyApi.getAll({
                isActived: true
            }),
        select: (data) => data.map((item) => ({ value: item.id, label: `${item.name} - ${item.taxCode}` }))
    })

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
                keyLang: 'Thêm mới nhân viên thành công'
            })
            navigate('/hrm/employees')
        }
    })

    useEffect(() => {
        console.log(errors)
        if (Object.keys(errors).length > 0) {
            toastError({
                keyLang: 'Vui lòng kiểm tra lại dữ liệu'
            })
        }
    }, [errors])
    const onSubmit: SubmitHandler<z.infer<typeof employeeSchema>> = (data) => {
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
                            'empGender',
                            'empTel',
                            'empEmail',
                            'companyId'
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
            companyId: info?.companyId,
            empGender: data.empGender === 1,
            empFirstName: data.empFullName.split(' ')[0],
            empLastName: data.empFullName.split(' ').slice(1).join(' ')
        })

        createEmployeeMutation.mutate(payload)
    }

    return (
        <div className='flex flex-col min-h-screen'>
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
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1e1e1e] '>
                <form className='bg-white rounded p-4' id='add-employee-form' onSubmit={handleSubmit(onSubmit)}>
                    <div className='m-auto flex h-full w-full gap-10'>
                        <div className='w-[27%] px-4 py-3 rounded-md bg-linear-to-t from-white to-blue-50 dark:from-gray-900 dark:to-gray-800 border border-blue-200 dark:border-gray-700'>
                            <div className='flex justify-between items-center mb-4'>
                                <h2 className='text-[14px] text-gray-500 dark:text-gray-400 font-medium'>
                                    <LangText langKey='ERP_HR_EMP_FORM_BASIC_INFO' />
                                </h2>
                                <CustomSwitch
                                    control={control}
                                    name='isActived'
                                    className='[&_button[data-state=checked]]:bg-green-600'
                                />
                            </div>
                            <CustomUploadAvatar control={control} name='empImageBase64' className='mb-4' />
                            <section className='mt-3 border-t border-gray-200 dark:border-gray-700'>
                                <div className='flex gap-3 mt-3 items-start'>
                                    <CustomInput
                                        name='empCode'
                                        register={register}
                                        errors={errors}
                                        placeholder='Mã nhân viên *'
                                    />
                                </div>
                            </section>
                            <section className='mt-3'>
                                <div className='flex gap-3 mt-3 items-start'>
                                    <CustomInput
                                        placeholder='Nhập họ tên *'
                                        name='empFullName'
                                        register={register}
                                        errors={errors}
                                    />
                                </div>
                            </section>
                            <section className='mt-3'>
                                <div className='flex gap-3 mt-3 items-start'>
                                    <DatepickerInput
                                        control={control}
                                        name='empBirthday'
                                        placeholder='Chọn ngày sinh'
                                        errors={errors}
                                    />
                                </div>
                            </section>
                            <section className='mt-3'>
                                <div className='flex gap-3 mt-3 items-start'>
                                    <div className='w-full'>
                                        <CustomDropdownInput
                                            control={control}
                                            name='empGender'
                                            placeholder='Chọn giới tính'
                                            options={[
                                                { label: 'Nam', value: 1 },
                                                { label: 'Nữ', value: 0 }
                                            ]}
                                            errors={errors}
                                        />
                                    </div>
                                </div>
                            </section>
                            <section className='mt-3'>
                                <div className='flex gap-3 mt-3 items-start'>
                                    <div className='w-full'>
                                        <CustomSearchableDropdown
                                            control={control}
                                            name='empPlaceOfBirth'
                                            placeholder='Chọn nơi sinh'
                                            searchPlaceholder='Tìm kiếm tỉnh/thành phố...'
                                            options={provinceOptions || []}
                                            errors={errors}
                                        />
                                    </div>
                                </div>
                            </section>
                            <section className='mt-3 border-t border-gray-200 dark:border-gray-700'>
                                <div className='flex gap-3 mt-3 items-start'>
                                    <CustomInput
                                        placeholder='Nhập số tài khoản'
                                        name='empAccountNumber'
                                        register={register}
                                        errors={errors}
                                    />
                                </div>
                            </section>
                            <section className='mt-3'>
                                <div className='flex gap-3 mt-3 items-start'>
                                    <CustomDropdownInput
                                        control={control}
                                        name='bankId'
                                        placeholder='Chọn ngân hàng'
                                        options={bankDataOptions as []}
                                        errors={errors}
                                    />
                                </div>
                            </section>
                        </div>
                        <div className='w-[73%]'>
                            <div className='flex gap-3'>
                                <div className='w-1/2 '>
                                    <h2 className='text-[14px] text-gray-500 font-medium mb-4'>
                                        <LangText langKey='ERP_HR_EMP_FORM_CONTACT_INFO' />
                                    </h2>
                                    <section className='mt-3  '>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                                Địa chỉ email
                                            </CustomLabel>
                                            <CustomInput
                                                placeholder='Nhập địa chỉ email'
                                                name='empEmail'
                                                register={register}
                                                errors={errors}
                                            />
                                        </div>
                                    </section>
                                    <section className='mt-3  '>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                                Số điện thoại
                                            </CustomLabel>
                                            <CustomInput
                                                placeholder='Nhập số điện thoại'
                                                name='empTel'
                                                register={register}
                                                errors={errors}
                                            />
                                        </div>
                                    </section>

                                    <CustomLocationSelector
                                        control={control}
                                        provinceFieldName='cityId'
                                        wardFieldName='empPlaceOfResidenceWardId'
                                        provinceLabel='Tỉnh/Thành phố'
                                        wardLabel='Phường/Xã'
                                        provincePlaceholder='Chọn tỉnh/thành phố *'
                                        wardPlaceholder='Chọn phường/xã *'
                                        errors={errors}
                                    />

                                    <section className='mt-3  '>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Địa chỉ chi tiết</CustomLabel>
                                            <CustomTextarea
                                                name='empPlaceOfResidenceAddress'
                                                register={register}
                                                errors={errors}
                                                placeholder='Nhập địa chỉ chi tiết'
                                                className='h-[83px]'
                                            />
                                        </div>
                                    </section>
                                </div>
                                <div className='w-1/2 '>
                                    <h2 className='text-[14px] text-gray-500 font-medium mb-4'>
                                        <LangText langKey='ERP_HR_EMP_FORM_JOB_INFO' />
                                    </h2>
                                    <section className='mt-3  '>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                                Công ty
                                            </CustomLabel>
                                            <CustomDropdownInput
                                                control={control}
                                                name='companyId'
                                                placeholder='Chọn công ty'
                                                options={companyDataOptions as []}
                                                errors={errors}
                                            />
                                        </div>
                                    </section>
                                    <section className='mt-3  '>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Ngày gia nhập</CustomLabel>
                                            <DatepickerInput
                                                control={control}
                                                name='empJoinedDate'
                                                placeholder='Chọn ngày gia nhập'
                                                errors={errors}
                                            />
                                        </div>
                                    </section>
                                    <section className='mt-3  '>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Chức vụ</CustomLabel>
                                            <CustomDropdownInput
                                                control={control}
                                                name='empRoleId'
                                                placeholder='Chọn chức vụ'
                                                options={roleDataOptions as []}
                                                errors={errors}
                                            />
                                        </div>
                                    </section>
                                    <section className='mt-3  '>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Ngành đào tạo</CustomLabel>
                                            <CustomDropdownInput
                                                control={control}
                                                name='traMajId'
                                                placeholder='Chọn ngành đào tạo'
                                                options={trainingMajorDataOptions as []}
                                                errors={errors}
                                            />
                                        </div>
                                    </section>
                                    <section className='mt-3  '>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Trình độ văn hóa</CustomLabel>
                                            <CustomInput
                                                placeholder={t('ERP_HR_EMP_FORM_DEGREE')}
                                                name='empEducationLevel'
                                                register={register}
                                                errors={errors}
                                            />
                                        </div>
                                    </section>
                                    <section className='mt-3  '>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Bằng cấp</CustomLabel>
                                            <CustomDropdownInput
                                                control={control}
                                                name='degreeId'
                                                placeholder='Chọn bằng cấp'
                                                options={degreeDataOptions as []}
                                                errors={errors}
                                            />
                                        </div>
                                    </section>
                                </div>
                            </div>
                            <section className='mt-3  '>
                                <h2 className='text-[14px] text-gray-500 font-medium mb-3'>Thông tin pháp lý</h2>
                                <div className='w-full flex gap-6'>
                                    <div className='w-1/2'>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel required className='whitespace-nowrap w-[130px]'>
                                                Căn cước
                                            </CustomLabel>
                                            <CustomInput
                                                placeholder='Nhập căn cước'
                                                name='empCitizenIdentity'
                                                register={register}
                                                errors={errors}
                                            />
                                        </div>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Mã số thuế</CustomLabel>
                                            <CustomInput
                                                placeholder='Mã số thuế'
                                                name='empTaxCode'
                                                register={register}
                                                errors={errors}
                                            />
                                        </div>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Quốc gia</CustomLabel>
                                            <CustomDropdownInput
                                                control={control}
                                                name='countryId'
                                                placeholder='Chọn quốc gia'
                                                options={countryDataOptions as []}
                                                errors={errors}
                                            />
                                        </div>
                                    </div>
                                    <div className='w-1/2'>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Dân tộc</CustomLabel>
                                            <CustomDropdownInput
                                                control={control}
                                                name='nationId'
                                                placeholder='Chọn dân tộc'
                                                options={nationDataOptions as []}
                                                errors={errors}
                                            />
                                        </div>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Hôn nhân</CustomLabel>
                                            <CustomDropdownInput
                                                control={control}
                                                name='maritalId'
                                                placeholder='Chọn tình trạng hôn nhân'
                                                options={maritalDataOptions as []}
                                                errors={errors}
                                            />
                                        </div>
                                        <div className='flex gap-3 mt-3 items-start'>
                                            <CustomLabel className='whitespace-nowrap w-[130px]'>Tôn giáo</CustomLabel>
                                            <CustomDropdownInput
                                                control={control}
                                                name='religionId'
                                                placeholder='Chọn tôn giáo'
                                                options={religionDataOptions as []}
                                                errors={errors}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </div>
                </form>
            </Main>
            <footer className={cn('z-50 h-12 sticky bottom-0 w-full shadow border-t border-gray-200 dark:border-gray-800')}>
                <div
                    className={cn(
                        'relative flex h-full items-center gap-3 p-4 sm:gap-4 after:bg-background/95 after:absolute after:inset-0 after:-z-10 after:backdrop-blur-sm'
                    )}
                >
                    <div className='flex items-center justify-between w-full'>
                        <Breadcrumb paths={[t('ERP_HR_MANAGEMENT'), 'Thêm mới nhân viên']} />
                        <div className='flex gap-2'>
                            <CustomButton onClick={() => navigate('/hrm/employees')} color={'error'} mode='soft'>
                                <LangText langKey='ERP_DIA_CANCEL_BTN' />
                            </CustomButton>
                            <CustomButton isLoading={createEmployeeMutation.isPending} form='add-employee-form' type='submit'>
                                <LangText className='hidden md:block' langKey='ERP_DIA_ADD_BTN' />
                            </CustomButton>
                        </div>
                    </div>
                </div>
            </footer>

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
