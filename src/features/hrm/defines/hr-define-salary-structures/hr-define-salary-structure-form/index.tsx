import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import DialogFooterForm from '~/components/dialog-footer'
import { salaryStructureApi } from '../hr-define-salary-structure.api'
import { salaryStructureSchema } from '../hr-define-salary-structure.schema'
import type { SalaryStructureFormReqType } from '../hr-define-salary-structure.type'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface SalaryStructureFormProps {
    editId?: number
    onSuccess: (data: SalaryStructureFormReqType) => void
}

export default function SalaryStructureForm({ editId, onSuccess }: SalaryStructureFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<SalaryStructureFormReqType>({
        resolver: zodResolver(salaryStructureSchema()),
        mode: 'onChange',
        defaultValues: {
            salaryStructCode: '',
            salaryStructName: ''
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['salaryStructure', editId],
        queryFn: () => salaryStructureApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                salaryStructCode: editData.salaryStructCode,
                salaryStructName: editData.salaryStructName
            })
        }
    }, [editData, formData])

    const onSubmit = (data: SalaryStructureFormReqType) => {
        onSuccess(data)
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className=''>
                    <p className='text-sm mb-1'>
                        <LangText langKey='ERP_HR_SALARY_CODE' />
                    </p>
                    <CustomInput
                        name='salaryStructCode'
                        placeholder={t('ERP_HR_SALARY_CODE_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className=''>
                    <p className='text-sm mb-1'>
                        <LangText langKey='ERP_HR_SALARY_NAME' />
                    </p>
                    <CustomInput
                        name='salaryStructName'
                        placeholder={t('ERP_HR_SALARY_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
