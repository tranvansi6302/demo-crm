import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { menuCatalogApi } from '../menu-catalog.api'
import { menuCatalogSchema } from '../menu-catalog.schema'
import type { MenuFormReqType } from '../menu-catalog.type'
import { Switch } from '~/shadcn/switch'
import { Label } from '~/shadcn/label'

interface MenuFormProps {
    editId?: number
    parentId?: number // For adding child
    onSuccess: (data: MenuFormReqType) => void
    isSubmitting?: boolean
}

export default function MenuCatalogForm({ editId, parentId, onSuccess }: MenuFormProps) {
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<MenuFormReqType>({
        resolver: zodResolver(menuCatalogSchema()),
        mode: 'onChange',
        defaultValues: {
            menuPid: parentId ?? 0,
            menuName: '',
            menuNameEn: '',
            menuLink: '',
            menuOrder: 0,
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['menu-catalog', editId],
        queryFn: () => menuCatalogApi.getById(Number(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                menuPid: editData.menuPid, // Keep existing parent ID on edit
                menuName: editData.menuName,
                menuNameEn: editData.menuNameEn || '',
                menuLink: editData.menuLink,
                menuOrder: editData.menuOrder,
                isActived: editData.isActived
            })
        } else if (parentId !== undefined) {
            formData.setValue('menuPid', parentId)
        }
    }, [editData, formData, parentId])

    const onSubmit = (data: MenuFormReqType) => {
        onSuccess(data)
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-4 py-4'>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        Tên Menu (VN)
                    </CustomLabel>
                    <CustomInput
                        name='menuName'
                        placeholder='Nhập tên menu'
                        register={formData.register}
                        errors={formData.formState.errors}
                        autoFocus
                    />
                </div>

                <div className=''>
                    <CustomLabel className='text-sm mb-1'>Tên Menu (EN)</CustomLabel>
                    <CustomInput
                        name='menuNameEn'
                        placeholder='Nhập tên menu tiếng Anh'
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>

                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        Link
                    </CustomLabel>
                    <CustomInput
                        name='menuLink'
                        placeholder='Nhập đường dẫn (vd: /sys/menu)'
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>

                <div className=''>
                    <CustomLabel className='text-sm mb-1'>Thứ tự</CustomLabel>
                    <CustomInput
                        name='menuOrder'
                        type='number'
                        placeholder='0'
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>

                <div className='flex items-center space-x-2'>
                    <Controller
                        control={formData.control}
                        name='isActived'
                        render={({ field }) => <Switch id='isActived' checked={field.value} onCheckedChange={field.onChange} />}
                    />
                    <Label htmlFor='isActived'>Kích hoạt</Label>
                </div>
            </div>

            <DialogFooterForm editId={editId?.toString()} />
        </form>
    )
}
