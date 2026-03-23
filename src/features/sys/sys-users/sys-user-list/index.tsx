import { useMutation, useQuery } from '@tanstack/react-query'
import { PlusIcon, Search as SearchIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomAlertDialog,
    CustomAlertDialogAction,
    CustomAlertDialogCancel,
    CustomAlertDialogContent,
    CustomAlertDialogDescription,
    CustomAlertDialogFooter,
    CustomAlertDialogHeader,
    CustomAlertDialogTitle
} from '~/components/customs/cus-dialog-alert'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import { DataTable } from '~/components/customs/data-table'
import { filterOptions } from '~/features/category/cate-company/mocks/filter-options'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastSuccess } from '~/libs/toast.lib'
import { Input } from '~/shadcn/input'
import { useAuthStore } from '~/stores/auth.store'

import { UserChangePasswordDialog } from '../sys-user-change-password'
import { UserEditDialog } from '../sys-user-edit'
import { UserResetPasswordDialog } from '../sys-user-reset-password'
import { UserViewDialog } from '../sys-user-view'
import { sysUserApi } from '../sys-user.api'
import type { SysUserResType } from '../sys-user.type'
import { columns } from './columns'
import { UserGroupEditDialog } from './user-group-edit-dialog'
import { usePermission } from '~/hooks/use-permissions'
import LangText from '~/components/lang-text'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import PermissionGroupEditSheet from './edit-sheet-permisstion-group'

export default function UserList() {
    const t = useTrans()
    const { info } = useAuthStore()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const { canAdd } = usePermission()
    const keywordParam = searchParams.get('keyword') || ''
    const [editIdPermission, setEditIdPermission] = useState<number | null>(null)

    const [keyword, setKeyword] = useState(keywordParam)
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [viewDialogOpen, setViewDialogOpen] = useState(false)

    // Sync local keyword state with URL param
    useEffect(() => {
        setKeyword(keywordParam)
    }, [keywordParam])

    // Debounce search update
    useEffect(() => {
        const timer = setTimeout(() => {
            if (keyword !== keywordParam) {
                setSearchParams((prev) => {
                    if (keyword) {
                        prev.set('keyword', keyword)
                    } else {
                        prev.delete('keyword')
                    }
                    prev.set('page', '1') // Reset to page 1 on search
                    return prev
                })
            }
        }, 100)

        return () => clearTimeout(timer)
    }, [keyword, keywordParam, setSearchParams])

    // No filter options needed for user list

    const isActivedParam = searchParams.get('isActived')
    const filterActive = isActivedParam ?? 'true'
    const setFilterActive = (value: string) => {
        searchParams.set('isActived', value)
        setSearchParams(searchParams)
    }

    const {
        data: employees,
        isLoading,
        refetch
    } = useQuery({
        queryKey: ['employees-disabled', info?.companyId, keywordParam, filterActive],
        queryFn: () => {
            const isActived = filterActive === 'all' ? undefined : filterActive === 'true'
            return sysUserApi.getAll(keywordParam, isActived, info?.companyId)
        },
        enabled: !!info
    })

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [selectedEmployee, setSelectedEmployee] = useState<{ id: number; name: string; code: string } | null>(null)
    const [changePasswordDialogOpen, setChangePasswordDialogOpen] = useState(false)
    const [resetPasswordDialogOpen, setResetPasswordDialogOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<{ id: number; name: string } | null>(null)

    // Group Management State
    const [groupEditDialogOpen, setGroupEditDialogOpen] = useState(false)
    const [selectedUserForGroup, setSelectedUserForGroup] = useState<SysUserResType | null>(null)
    const [deleteGroupDialogOpen, setDeleteGroupDialogOpen] = useState(false)
    const [groupToDelete, setGroupToDelete] = useState<{
        employeeId: number
        group: { groupId: number; name: string; description?: string }
        currentGroups: any[]
    } | null>(null)

    const handleView = (id: number) => {
        setSelectedUser({ id, name: '' }) // Name not needed for view dialog fetch
        setViewDialogOpen(true)
    }

    const deleteEmployeeMutation = useMutation({
        mutationFn: (id: number) => sysUserApi.delete(id),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Xóa người dùng thành công'
            })
            refetch()
            setDeleteDialogOpen(false)
            setSelectedEmployee(null)
        }
    })

    const handleDelete = (id: number, name: string, code: string) => {
        setSelectedEmployee({ id, name, code })
        setDeleteDialogOpen(true)
    }

    const confirmDelete = () => {
        if (selectedEmployee) {
            deleteEmployeeMutation.mutate(selectedEmployee.id)
        }
    }

    const handleChangePassword = (id: number, name: string) => {
        setSelectedUser({ id, name })
        setChangePasswordDialogOpen(true)
    }

    const handleResetPassword = (id: number, name: string) => {
        setSelectedUser({ id, name })
        setResetPasswordDialogOpen(true)
    }

    const handleEdit = (id: number) => {
        setSelectedUser({ id, name: '' }) // Name not needed for edit dialog logic but state requires it
        setEditDialogOpen(true)
    }

    // --- Group methods ---
    const handleEditGroups = (user: SysUserResType) => {
        setSelectedUserForGroup(user)
        setGroupEditDialogOpen(true)
    }

    const handleDeleteGroup = (
        employeeId: number,
        group: { groupId: number; name: string; description?: string },
        currentGroups: any[]
    ) => {
        setGroupToDelete({ employeeId, group, currentGroups })
        setDeleteGroupDialogOpen(true)
    }

    const deleteGroupMutation = useMutation({
        mutationFn: (data: { employeeId: number; groupIds: number[] }) => sysUserApi.create(data),
        onSuccess: () => {
            toastSuccess({ keyLang: 'Xóa nhóm quyền thành công' })
            refetch()
            setDeleteGroupDialogOpen(false)
            setGroupToDelete(null)
        }
    })

    const confirmDeleteGroup = () => {
        if (groupToDelete) {
            const newGroupIds = groupToDelete.currentGroups
                .map((g) => g.groupId)
                .filter((id) => id !== groupToDelete.group.groupId)

            deleteGroupMutation.mutate({
                employeeId: groupToDelete.employeeId,
                groupIds: newGroupIds
            })
        }
    }

    const handleEditPermisstion = (id: number) => {
        setEditIdPermission(id)
    }

    return (
        <div className='flex flex-col h-screen'>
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
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1E1E1E]'>
                <div className='space-y-2'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={['Quản lý người dùng', 'Người dùng hệ thống']} />
                        <div className='flex items-center gap-2'>
                            {canAdd && <ButtonAddShortCut onShortcutTriggered={() => navigate('/users/add')} />}
                        </div>
                    </div>

                    <DataTable
                        columns={columns}
                        isLoading={isLoading}
                        data={employees || []}
                        meta={{
                            onDelete: handleDelete,
                            onChangePassword: handleChangePassword,
                            onResetPassword: handleResetPassword,
                            onEdit: handleEdit,
                            onEditPermisstion: handleEditPermisstion,
                            onView: handleView,
                            onDeleteGroup: handleDeleteGroup,
                            onEditGroups: handleEditGroups
                        }}
                    >
                        {/* Filters and Search Row */}
                        <div className='flex items-center justify-between gap-3 p-3'>
                            <div className='flex items-start gap-3 flex-1 flex-wrap'>
                                {/* Search Input */}
                                <div className='relative w-full max-w-xs h-8 rounded'>
                                    <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                                    <Input
                                        placeholder='Tìm kiếm tên, mã người dùng...'
                                        className='pl-9 bg-white rounded'
                                        value={keyword}
                                        onChange={(e) => setKeyword(e.target.value)}
                                    />
                                </div>
                                <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                                {/* No filters for user list */}
                            </div>

                            <div className='flex items-center gap-2'>
                                {/* Sort Button */}
                                {/* <CustomButton
                                    mode='soft'
                                    size='sm'
                                    onClick={toggleSort}
                                    className='gap-2 bg-white dark:bg-[#1E1E1E] border border-input hover:bg-accent text-foreground'
                                    title={isDescendingParam ? 'Sắp xếp cũ nhất' : 'Sắp xếp mới nhất'}
                                >
                                    {isDescendingParam ? (
                                        <>
                                            <ArrowDownAZ className='h-4 w-4' />
                                            <span className='hidden sm:inline'>
                                                <LangText langKey='ERP_CR_COMMON_SHOW_NEWEST' />
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <ArrowUpAZ className='h-4 w-4' />
                                            <span className='hidden sm:inline'>
                                                <LangText langKey='ERP_CR_COMMON_SHOW_OLDEST' />
                                            </span>
                                        </>
                                    )}
                                </CustomButton> */}
                            </div>
                        </div>
                    </DataTable>

                    {/* Pagination - Moved to footer */}
                    {/* <div className='w-full mt-4 flex justify-end  items-center gap-2 flex-nowrap'>
                        <div className='flex items-center gap-1.5 shrink-0'>
                            <span className='text-sm text-muted-foreground whitespace-nowrap'>
                                <LangText langKey='ERP_CR_COMMON_SHOW' />
                            </span>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className='flex items-center gap-1 px-2 py-1 bg-white dark:bg-[#1E1E1E] border border-input rounded-md text-sm hover:bg-accent hover:text-accent-foreground min-w-[60px] justify-between'>
                                        <span>{pageSize}</span>
                                        <ChevronDown className='h-3 w-3 opacity-50' />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align='end'>
                                    {[5, 10, 15, 20, 25, 30].map((size) => (
                                        <DropdownMenuItem
                                            key={size}
                                            onClick={() => {
                                                setSearchParams((prev) => {
                                                    prev.set('pageSize', String(size))
                                                    prev.set('page', '1') // Reset to page 1 when changing page size
                                                    return prev
                                                })
                                            }}
                                        >
                                            {size}
                                            {pageSize === size && <Check className='ml-auto h-4 w-4' />}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <span className='text-sm text-muted-foreground whitespace-nowrap'>
                                / <LangText langKey='ERP_CR_COMMON_PAGE' />
                            </span>
                        </div>
                        <CustomPagination
                            page={page}
                            pageSize={pageSize}
                            totalItems={employees?.length || 0}
                            onPageChange={handlePageChange}
                        />
                    </div> */}
                </div>
            </Main>

            {/* Delete User Dialog */}
            <CustomAlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <CustomAlertDialogContent>
                    <CustomAlertDialogHeader>
                        <CustomAlertDialogTitle>Xác nhận xóa tài khoản</CustomAlertDialogTitle>
                        <CustomAlertDialogDescription>
                            Bạn có chắc chắn muốn xóa tài khoản người dùng{' '}
                            <span className='font-semibold text-foreground'>
                                {selectedEmployee?.name} - {selectedEmployee?.code}
                            </span>
                            ? Người dùng sẽ không thể đăng nhập vào hệ thống.
                        </CustomAlertDialogDescription>
                    </CustomAlertDialogHeader>
                    <CustomAlertDialogFooter className='mt-5'>
                        <CustomAlertDialogCancel>
                            <LangText langKey='ERP_DIA_CANCEL_BTN' />
                        </CustomAlertDialogCancel>
                        <CustomAlertDialogAction
                            onClick={confirmDelete}
                            className='bg-red-600 hover:bg-red-700 text-white'
                            disabled={deleteEmployeeMutation.isPending}
                        >
                            {deleteEmployeeMutation.isPending ? 'Đang xóa...' : 'Xóa'}
                        </CustomAlertDialogAction>
                    </CustomAlertDialogFooter>
                </CustomAlertDialogContent>
            </CustomAlertDialog>

            {/* Delete Group Dialog */}
            <CustomAlertDialog open={deleteGroupDialogOpen} onOpenChange={setDeleteGroupDialogOpen}>
                <CustomAlertDialogContent>
                    <CustomAlertDialogHeader>
                        <CustomAlertDialogTitle>Xác nhận xóa nhóm quyền</CustomAlertDialogTitle>
                        <CustomAlertDialogDescription>
                            Bạn có chắc chắn muốn xóa nhóm quyền{' '}
                            <span className='font-bold text-foreground'>{groupToDelete?.group.name}</span>
                            {groupToDelete?.group.description && (
                                <>
                                    {' '}
                                    (<span className='italic'>{groupToDelete?.group.description}</span>)
                                </>
                            )}{' '}
                            khỏi người dùng không?
                        </CustomAlertDialogDescription>
                    </CustomAlertDialogHeader>
                    <CustomAlertDialogFooter className='mt-5'>
                        <CustomAlertDialogCancel>
                            <LangText langKey='ERP_DIA_CANCEL_BTN' />
                        </CustomAlertDialogCancel>
                        <CustomAlertDialogAction
                            onClick={confirmDeleteGroup}
                            className='bg-red-600 hover:bg-red-700 text-white'
                            disabled={deleteGroupMutation.isPending}
                        >
                            {deleteGroupMutation.isPending ? 'Đang xóa...' : 'Xóa'}
                        </CustomAlertDialogAction>
                    </CustomAlertDialogFooter>
                </CustomAlertDialogContent>
            </CustomAlertDialog>

            {/* Change Password Dialog */}
            <UserChangePasswordDialog
                open={changePasswordDialogOpen}
                onOpenChange={setChangePasswordDialogOpen}
                userId={selectedUser?.id || null}
                userName={selectedUser?.name || ''}
            />

            {/* Reset Password Dialog */}
            <UserResetPasswordDialog
                open={resetPasswordDialogOpen}
                onOpenChange={setResetPasswordDialogOpen}
                userId={selectedUser?.id || null}
                userName={selectedUser?.name || ''}
            />

            {/* Edit User Dialog */}
            <UserEditDialog open={editDialogOpen} onOpenChange={setEditDialogOpen} id={selectedUser?.id || null} />

            {/* View User Dialog */}
            <UserViewDialog open={viewDialogOpen} onOpenChange={setViewDialogOpen} id={selectedUser?.id || null} />

            {/* Group Edit Dialog */}
            <UserGroupEditDialog
                open={groupEditDialogOpen}
                onOpenChange={setGroupEditDialogOpen}
                employeeId={selectedUserForGroup?.employeeInfo.employeeId || null}
                initialGroupIds={selectedUserForGroup?.groupUsersInfor?.map((g) => g.groupId) || []}
            />

            {editIdPermission && (
                <PermissionGroupEditSheet open groupId={editIdPermission} onClose={() => setEditIdPermission(null)} />
            )}
        </div>
    )
}
