import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { useTrans } from '~/hooks/use-trans'
import { groupCatalogApi } from '~/features/sys/sys-group-catalog/group-catalog.api'
import { columns } from './columns'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { permissionGroupApi } from '../permission-group.api'
import { toastSuccess } from '~/libs/toast.lib'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import LangText from '~/components/lang-text'

export default function PermissionGroupList() {
    const t = useTrans()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const { openConfirm } = useDialogConfirmStore()
    const queryClient = useQueryClient()
    const { canAdd } = usePermission()
    const filterActive = searchParams.get('isActived') || 'all'

    const setFilterActive = (value: string) => {
        if (value === 'all') {
            searchParams.delete('isActived')
        } else {
            searchParams.set('isActived', value)
        }
        setSearchParams(searchParams)
    }

    // Fetch groups from API
    const { data: groups = [], isLoading } = useQuery({
        queryKey: ['permission-groups', filterActive],
        queryFn: async () => {
            const data = await groupCatalogApi.getAll()

            // Filter by isActived if needed
            if (filterActive === 'all') {
                return data
            }

            const isActived = filterActive === 'true'
            return data.filter((group) => group.isActived === isActived)
        }
    })

    const deleteMutation = useMutation({
        mutationFn: (id: number) => permissionGroupApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['permission-groups'] })
            toastSuccess({ keyLang: 'Xóa nhóm quyền thành công' })
        }
    })

    // Transform API data to match table columns
    const tableData = groups.map((group) => ({
        id: group.groupId,
        groupName: group.name,
        groupDescription: group.description,
        groupDefault: group.default,
        companyId: group.company.id,
        companyName: group.company.name || 'N/A',
        companyLogo: group.company.image || '',
        isActived: group.isActived,
        totalMenus: group.menuCatalogs?.length || 0,
        totalPermissions: group.menuCatalogs?.reduce((sum, menu) => sum + menu.permission, 0) || 0,
        createdAt: '',
        updatedAt: ''
    }))

    const handleAdd = () => {
        navigate('/permission-groups/add')
    }

    const handleEdit = (id: number) => {
        navigate(`/permission-groups/edit/${id}`)
    }

    const handleDelete = (id: number) => {
        const group = groups.find((g) => g.groupId === id)
        const groupName = group?.name || ''

        openConfirm({
            title: 'Xóa nhóm quyền',
            description: (
                <span>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' />{' '}
                    <strong className='text-gray-900 dark:text-gray-100'>{groupName}</strong> này không?
                </span>
            ),
            actionText: t('ERP_COMMON_DELETE'),

            cancelText: t('ERP_DIA_CANCEL_BTN'),

            onConfirm: () => {
                deleteMutation.mutate(id)
            },
            mode: 'DELETE'
        })
    }

    const filterOptions = [
        { label: 'Trạng thái: tất cả', value: 'all' },
        { label: 'Trạng thái: hoạt động', value: 'true' },
        { label: 'Trạng thái: ngừng hoạt động', value: 'false' }
    ]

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
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={['Quản lý người dùng', 'Nhóm quyền']} />
                        <div className='flex items-center gap-2'>
                            <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                            {canAdd && <ButtonAddShortCut onShortcutTriggered={handleAdd} />}
                        </div>
                    </div>

                    {isLoading ? (
                        <div className='flex items-center justify-center h-64'>
                            <div className='text-gray-500'>Đang tải dữ liệu...</div>
                        </div>
                    ) : (
                        <DataTable
                            columns={columns}
                            data={tableData}
                            meta={{
                                onEdit: handleEdit,
                                onDelete: handleDelete
                            }}
                        />
                    )}
                </div>
            </Main>
        </div>
    )
}
