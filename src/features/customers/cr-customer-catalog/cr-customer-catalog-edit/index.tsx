import { Breadcrumb } from '~/components/bread-crumb'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { FormProvider, useForm, type SubmitHandler } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { cn } from '~/utils/cns'
import { t } from '~/utils/i18n'

import { customerSchema, type CustomerCatalogFormType } from '../cr-customer-catalog.schema'
import ContactAndAdressCustomerCatalog from '../cr-customer-catalog-add/contact-and-address'
import OverviewCustomerCatalog from '../cr-customer-catalog-add/overview-customer-catalog'
// import CategoryAndStatusCustomerCatalog from '../cr-customer-catalog-add/category-and-status'
import { customerCatalogApi } from '../cr-customer-catalog.api'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import type { CreateCustomerCatalogReqType } from '../cr-customer-catalog.type'

export default function CustomerCatalogEdit() {
    const form = useForm({
        mode: 'onChange',
        resolver: zodResolver(customerSchema())
    })
    const navigate = useNavigate()
    const { id } = useParams()

    // State for active section
    const formRef = useRef<HTMLFormElement>(null)

    // Fetch employee data for edit
    const { data: customerCatalog } = useQuery({
        queryKey: ['customer', id],
        queryFn: () => customerCatalogApi.getById(Number(id)),
        enabled: !!id
    })

    // Populate form with employee data
    useEffect(() => {
        if (customerCatalog) {
            const d = customerCatalog

            // Customer Info (Left side)
            form.setValue('fullName', (d.firstName ?? '') + ' ' + (d.lastName ?? ''))
            form.setValue('telContact', d.telContact ?? '')
            form.setValue('contactPerson', d.contactPerson ?? '')
            form.setValue('address', d.address ?? '')
            form.setValue('taxCode', d.taxCode ?? '')
            form.setValue('email', d.email ?? '')

            // Company Info (Right side)
            form.setValue('companyName', d.companyName ?? '')
            form.setValue('companyAddress', d.companyAddress ?? '')
            form.setValue('companyTaxCode', d.companyTaxCode ?? '')
            form.setValue('companyEmail', d.companyEmail ?? '')
            form.setValue('companyTel', d.companyTel ?? '')
            form.setValue('companyWebsite', d.companyWebsite ?? '')
            form.setValue('companyCode', d.companyCode ?? '')

            // Hidden/Optional fields (preserving just in case)
            form.setValue('birthday', d.birthday ?? 0)
            // form.setValue('wardId', d.wardId ?? 0)
            form.setValue('cityId', d.ward?.localProvinceInfo?.id ?? 0)
            form.setValue('companyAccountNumber', d.companyAccountNumber ?? '')
            // form.setValue('companyImageBase64', d.companyImage ?? '')
            // form.setValue('fieldId', d.fieldId ?? 0)
            // form.setValue('groupId', d.groupId ?? 0)
            // form.setValue('scaleId', d.scaleId ?? 0)
            // form.setValue('sourceId', d.sourceId ?? 0)
            // form.setValue('statusId', d.statusId ?? 0)
            // form.setValue('bankId', d.bankId ?? 0)
            form.setValue('typeId', d.typeId ?? 0)
            // form.setValue('gender', d.gender === true ? 1 : 0)
        }
    }, [customerCatalog, form])

    // ====================== UPDATE EMPLOYEE =================
    const updateEmployeeMutation = useMutation({
        mutationFn: (data: { id: number; data: CreateCustomerCatalogReqType }) => customerCatalogApi.update(data.id, data.data),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Cập nhật khách hàng thành công'
            })
            navigate(-1)
        }
    })

    useEffect(() => {
        console.log(form.formState.errors)
        if (Object.keys(form.formState.errors).length > 0) {
            toastError({
                keyLang: 'Vui lòng kiểm tra lại dữ liệu'
            })
        }
    }, [form.formState.errors])

    const onSubmit: SubmitHandler<CustomerCatalogFormType> = (data) => {
        if (!id) return

        const trimmed = data.fullName.trim().replace(/\s+/g, ' ')
        const parts = trimmed.split(' ')

        const REQUIRED_KEYS: readonly (keyof CustomerCatalogFormType)[] = [
            'fullName',
            'gender',
            'wardId',
            'birthday',
            'companyEmail',
            'companyAccountNumber',
            'companyName',
            'companyTaxCode',
            'companyTel',
            'companyWebsite',
            'telContact'
        ]

        const cleanPayload = <T extends Record<string, unknown>>(obj: T): Partial<T> => {
            const cleaned: Partial<T> = {}

            ;(Object.keys(obj) as (keyof T)[]).forEach((key) => {
                const value = obj[key]

                if (value === undefined || value === null) return

                if (REQUIRED_KEYS.includes(key as keyof CustomerCatalogFormType)) {
                    cleaned[key] = value
                    return
                }

                if (value !== '' && value !== 0) {
                    cleaned[key] = value
                }
            })

            return cleaned
        }

        const payload = cleanPayload({
            ...data,
            companyImageBase64: data.companyImageBase64,
            firstName: parts[0],
            lastName: parts.slice(1).join(' ') ?? '',
            gender: 1 ? true : false
        })

        const shouldSendImage =
            payload.companyImageBase64 &&
            typeof payload.companyImageBase64 === 'string' &&
            !payload.companyImageBase64.startsWith('http') &&
            payload.companyImageBase64 !== customerCatalog?.companyImage

        if (!shouldSendImage) {
            delete payload.companyImageBase64
        }

        if (!payload?.companyEmail) {
            delete payload.companyEmail
        }

        updateEmployeeMutation.mutate({
            id: Number(id),
            data: payload
        })
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => navigate('/crm/customer-catalog'),
        onSubmitShortcut: form.handleSubmit(onSubmit)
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
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), t('ERP_CR_CUS_FORM_EDIT')]} />

                        <ButtonsActionForm
                            onCancel={() => navigate('/crm/customer-catalog')}
                            isSaving={updateEmployeeMutation.isPending}
                            saveFormId='edit-customer-form'
                        />
                    </div>
                </div>
            </div>
            <Main className='flex-1 overflow-y-scroll bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <FormProvider {...form}>
                    <form className='rounded h-full' id='edit-customer-form' ref={formRef} onSubmit={form.handleSubmit(onSubmit)}>
                        <div className='content-scroll-container flex flex-col gap-3 overflow-y-auto min-h-full'>
                            <div className='w-full bg-white rounded p-6 shadow-sm'>
                                <div className='grid grid-cols-2'>
                                    <div className='border-r border-gray-200 pr-6'>
                                        <ContactAndAdressCustomerCatalog />
                                    </div>
                                    <div className='pl-6'>
                                        <OverviewCustomerCatalog />
                                    </div>
                                </div>
                            </div>

                            {/* <CategoryAndStatusCustomerCatalog /> */}
                        </div>
                    </form>
                </FormProvider>
            </Main>
        </div>
    )
}
