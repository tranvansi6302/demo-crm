import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomSwitch } from '~/components/customs/cus-switch'
import { generalDepartmentApi } from '../cate-general-department.api'
import { generalDepartmentSchema } from '../cate-general-department.schema'
import type { GeneralDepartmentFormReqType, GeneralDepartmentResType } from '../cate-general-department.type'
import { CustomSearchableDropdown } from '~/components/customs/cus-searchable-dropdown'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'

interface CateGeneralDepartmentFormProps {
    editId?: number
    defaultPid?: number
    onSuccess: (data: GeneralDepartmentFormReqType) => void
    isLoading?: boolean
}

export default function CateGeneralDepartmentForm({ editId, defaultPid = 0, onSuccess, isLoading }: CateGeneralDepartmentFormProps) {
    const formRef = useRef<HTMLFormElement>(null)
    const t = useTrans()

    const formData = useForm<GeneralDepartmentFormReqType>({
        resolver: zodResolver(generalDepartmentSchema()),
        mode: 'onChange',
        defaultValues: {
            departmentCode: '',
            departmentName: '',
            isActived: true,
            departmentPid: defaultPid
        }
    })

    const { data: listDepartments } = useQuery({
        queryKey: ['generalDepartments', 'true'],
        queryFn: () => generalDepartmentApi.getAll(true)
    })

    const departmentOptions = useMemo(() => {
        const ops = [{ label: '-- Thư mục gốc --', value: 0 }]
        if (!listDepartments) return ops
        
        const traverse = (items: GeneralDepartmentResType[], level: number) => {
             items.forEach(item => {
                  if (editId && item.id === editId) return // skip itself
                  ops.push({
                      label: `${'- '.repeat(level)}${item.departmentName} - ${item.departmentCode}`.trim(),
                      value: Number(item.id)
                  })
                  if (item.childrens && item.childrens.length > 0) {
                      traverse(item.childrens, level + 1)
                  }
             })
        }
        traverse(listDepartments, 0)
        return ops
    }, [listDepartments, editId])

    const { data: editData } = useQuery({
        queryKey: ['generalDepartment', editId],
        queryFn: () => generalDepartmentApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                departmentCode: editData.departmentCode,
                departmentName: editData.departmentName,
                isActived: Boolean(editData.isActived),
                departmentPid: editData.departmentPid ? Number(editData.departmentPid) : 0
            })
        }
    }, [editData, formData])

    useEffect(() => {
        if (!editId) {
            formData.reset({
                departmentCode: '',
                departmentName: '',
                isActived: true,
                departmentPid: defaultPid
            })
        }
    }, [defaultPid, editId, formData])

    const onSubmit = (data: GeneralDepartmentFormReqType) => {
        onSuccess({
            ...data,
            isActived: Boolean(data.isActived),
            departmentPid: data.departmentPid ? Number(data.departmentPid) : 0
        })
    }
    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className='space-y-1'>
                    <CustomLabel required id='departmentCode'>
                        <LangText langKey='ERP_DEPARTMENT_CODE_LABEL' />
                    </CustomLabel>
                    <CustomInput
                        name='departmentCode'
                        placeholder={t('ERP_DEPARTMENT_CODE_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className='space-y-1'>
                    <CustomLabel required id='departmentName'>
                        <LangText langKey='ERP_DEPARTMENT_NAME_LABEL' />
                    </CustomLabel>
                    <CustomInput
                        name='departmentName'
                        placeholder={t('ERP_DEPARTMENT_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className='space-y-1'>
                    <CustomLabel id='departmentPid'>
                        <LangText langKey='ERP_DEPARTMENT_PID_LABEL' />
                    </CustomLabel>
                    <CustomSearchableDropdown
                        control={formData.control}
                        name='departmentPid'
                        options={departmentOptions}
                        placeholder={t('ERP_DEPARTMENT_PID_PLACEHOLDER')}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className=''>
                    <p className='text-sm mb-1'>
                        <LangText langKey='ERP_COMMON_STATUS' />
                    </p>
                    <CustomSwitch control={formData.control} name='isActived' defaultValue={true} />
                </div>
            </div>
            <DialogFooterForm isLoading={isLoading} editId={editId} />
        </form>
    )
}
