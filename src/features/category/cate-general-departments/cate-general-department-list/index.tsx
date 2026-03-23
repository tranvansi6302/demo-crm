import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { queryClient } from '~/config/query-client.config'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'

import { generalDepartmentApi } from '../cate-general-department.api'
import type { GeneralDepartmentResType } from '../cate-general-department.type'
import { createColumns } from './columns'
import { filterOptions } from '../../cate-company/mocks/filter-options'
import CateGeneralDepartmentForm from '../cate-general-department-form'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import LangText from '~/components/lang-text'

export default function CateGeneralDepartmentList() {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const [searchParams, setSearchParams] = useSearchParams()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<number | null>(null)
    const [defaultPid, setDefaultPid] = useState<number>(0)
    const { canAdd } = usePermission()
    const isActivedParam = searchParams.get('isActived')
    const filterActive = isActivedParam ?? 'true'
    const setFilterActive = (value: string) => {
        searchParams.set('isActived', value)
        setSearchParams(searchParams)
    }

    const { data: items, isLoading } = useQuery({
        queryKey: ['generalDepartments', filterActive],
        queryFn: () => {
            const isActived = filterActive === 'all' ? undefined : filterActive === 'true'
            return generalDepartmentApi.getAll(isActived)
        }
    })

    console.log('items', items)

    const createMutation = useMutation({
        mutationFn: generalDepartmentApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['generalDepartments'] })
            toastSuccess({ keyLang: 'ERP_DEPARTMENT_ADD_SUCCESS' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'ERP_DEPARTMENT_ADD_FAIL' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => generalDepartmentApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['generalDepartments'] })
            toastSuccess({ keyLang: 'ERP_DEPARTMENT_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'ERP_DEPARTMENT_UPDATE_FAIL' })
    })

    const deleteMutation = useMutation({
        mutationFn: generalDepartmentApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['generalDepartments'] })
            toastSuccess({ keyLang: 'ERP_DEPARTMENT_DELETE_SUCCESS' })
        },
        onError: () => toastError({ keyLang: 'ERP_DEPARTMENT_DELETE_FAIL' })
    })

    const handleAdd = (data: any) => createMutation.mutate(data)
    const handleEdit = (item: GeneralDepartmentResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: any) => {
        if (selectedId) updateMutation.mutate({ id: String(selectedId), data })
    }
    const handleDelete = (item: GeneralDepartmentResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' />{' '}
                    <strong className='text-destructive'>{item.departmentName}</strong>?{' '}
                    <LangText langKey='ERP_DIA_CANNOT_UNDO' />
                </div>
            ),
            actionText: t('ERP_COMMON_DELETE'),

            cancelText: t('ERP_DIA_CANCEL_BTN'),

            onConfirm: () => deleteMutation.mutate(String(item.id))
        })
    }

    const handleAddSub = (item: GeneralDepartmentResType) => {
        setDefaultPid(Number(item.id))
        setOpenAdd(true)
    }

    const columns = createColumns(handleEdit, handleDelete, handleAddSub, canAdd)

    const flattenDepartments = (data: GeneralDepartmentResType[], level = 0): GeneralDepartmentResType[] => {
        return data.reduce((acc, current) => {
            // Include dynamic level directly into the object at runtime
            acc.push({ ...current, level } as unknown as GeneralDepartmentResType)
            if (current.childrens && current.childrens.length > 0) {
                acc.push(...flattenDepartments(current.childrens, level + 1))
            }
            return acc
        }, [] as GeneralDepartmentResType[])
    }

    const flatItems = flattenDepartments(items || [])

    return (
        <div className='flex flex-col h-screen'>
            <WrapDialogForm
                open={openAdd}
                setOpen={(val) => {
                    if (!val) setDefaultPid(0) // reset when modal closes
                    setOpenAdd(val)
                }}
                titleKey={t('ERP_DEPARTMENT_ADD_TITLE')}
                descriptionKey={t('ERP_DEPARTMENT_ADD_REQUIRE')}
            >
                <CateGeneralDepartmentForm
                    defaultPid={defaultPid}
                    onSuccess={handleAdd}
                    isLoading={createMutation.isPending || updateMutation.isPending}
                />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_DEPARTMENT_EDIT_TITLE')}
                descriptionKey={t('ERP_DEPARTMENT_UPDATE_TITLE')}
            >
                <CateGeneralDepartmentForm editId={selectedId || undefined} onSuccess={handleUpdate} />
            </WrapDialogForm>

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
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={[t('ERP_CPN_TB_CATEGORY'), t('ERP_DEPARTMENT_TITLE')]} />
                        <div className='flex items-center gap-2'>
                            <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                            {canAdd && (
                                <ButtonAddShortCut
                                    onShortcutTriggered={() => {
                                        setDefaultPid(0)
                                        setOpenAdd(true)
                                    }}
                                />
                            )}
                        </div>
                    </div>
                    <DataTable columns={columns} data={flatItems} isLoading={isLoading} />
                </div>
            </Main>
        </div>
    )
}
