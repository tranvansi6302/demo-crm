import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomSearchableDropdown } from '~/components/customs/cus-searchable-dropdown'
import { CustomSwitch } from '~/components/customs/cus-switch'
import { CustomUploadAvatar } from '~/components/customs/cus-upload-avatar'
import { employeeApi } from '~/features/hrm/employees/employee.api'
import { useAuthStore } from '~/stores/auth.store'
import { employeeVerifyApi } from '../hr-define-employee-verify.api'
import { employeeVerifyInputSchema } from '../hr-define-employee-verify.schema'
import type { EmployeeVerifyFormInputType, EmployeeVerifyFormReqType } from '../hr-define-employee-verify.type'
import DialogFooterForm from '~/components/dialog-footer'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface EmployeeVerifyFormProps {
    editId?: number
    onSuccess: (data: EmployeeVerifyFormReqType) => void
}

export default function EmployeeVerifyForm({ editId, onSuccess }: EmployeeVerifyFormProps) {
    const t = useTrans()
    const { info } = useAuthStore()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<EmployeeVerifyFormInputType>({
        resolver: zodResolver(employeeVerifyInputSchema()),
        mode: 'onChange',
        defaultValues: {
            employeeId: 0,
            verImageBase64: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['employeeVerify', editId],
        queryFn: () => employeeVerifyApi.getById(String(editId)),
        enabled: !!editId
    })

    const { data: employeesData } = useQuery({
        queryKey: ['employees-for-verify', info?.companyId],
        queryFn: () =>
            employeeApi.getAll({
                companyId: Number(info?.companyId),
                isActived: 1,
                pageNumber: 1,
                pageSize: 1000
            }),
        enabled: !!info?.companyId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                employeeId: editData.employeeId,
                verImageBase64: editData.verImage,
                isActived: Boolean(editData.isActived)
            })
        }
    }, [editData, formData])

    const onSubmit = (data: EmployeeVerifyFormInputType) => {
        const outputData = {
            ...data,
            userIdVerify: info?.id,
            isActived: typeof data.isActived === 'boolean' ? (data.isActived ? 1 : 0) : data.isActived ?? 1
        }
        onSuccess(outputData)
    }

    const employeeOptions =
        employeesData?.items?.map((emp) => ({
            label: `${emp.empCode} - ${emp.empFirstName} ${emp.empLastName}`,
            value: emp.id
        })) || []

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-4'>
                <div className=''>
                    <p className='text-sm mb-1'>
                        <LangText langKey='ERP_EMP_VERIFY_EMPLOYEE' />
                    </p>
                    <CustomSearchableDropdown
                        control={formData.control}
                        name='employeeId'
                        placeholder={t('ERP_EMP_VERIFY_EMPLOYEE_PLACEHOLDER')}
                        searchPlaceholder={t('ERP_EMP_VERIFY_SEARCH_EMPLOYEE')}
                        options={employeeOptions}
                        errors={formData.formState.errors}
                    />
                </div>

                <div className=''>
                    <p className='text-sm mb-1'>
                        <LangText langKey='ERP_EMP_VERIFY_IMAGE' />
                    </p>
                    <CustomUploadAvatar
                        control={formData.control}
                        name='verImageBase64'
                        defaultValue={editData?.verImage}
                        className='mt-2'
                    />
                </div>

                <div className=''>
                    <p className='text-sm mb-1'>
                        <LangText langKey='ERP_COMMON_STATUS' />
                    </p>
                    <CustomSwitch control={formData.control} name='isActived' defaultValue={true} />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
