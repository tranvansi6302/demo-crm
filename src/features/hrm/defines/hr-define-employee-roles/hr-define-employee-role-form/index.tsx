import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import DialogFooterForm from '~/components/dialog-footer'
import { employeeRoleApi } from '../hr-define-employee-role.api'
import { employeeRoleSchema } from '../hr-define-employee-role.schema'
import type { EmployeeRoleFormReqType } from '../hr-define-employee-role.type'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { CustomLabel } from '~/components/customs/cus-label'

interface EmployeeRoleFormProps {
    editId?: number
    onSuccess: (data: EmployeeRoleFormReqType) => void
}

export default function EmployeeRoleForm({ editId, onSuccess }: EmployeeRoleFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<EmployeeRoleFormReqType>({
        resolver: zodResolver(employeeRoleSchema()),
        mode: 'onChange',
        defaultValues: {
            empRoleCode: '',
            empRoleName: ''
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['employeeRole', editId],
        queryFn: () => employeeRoleApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                empRoleCode: editData.empRoleCode,
                empRoleName: editData.empRoleName
            })
        }
    }, [editData, formData])

    const onSubmit = (data: EmployeeRoleFormReqType) => {
        onSuccess(data)
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='ERP_HR_EMP_ROLE_CODE' />
                    </CustomLabel>
                    <CustomInput
                        name='empRoleCode'
                        placeholder={t('ERP_HR_EMP_ROLE_CODE_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='ERP_HR_EMP_ROLE_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='empRoleName'
                        placeholder={t('ERP_HR_EMP_ROLE_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
