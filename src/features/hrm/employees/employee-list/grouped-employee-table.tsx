import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table'
import React, { memo, useMemo } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/shadcn/table'

interface EmployeeTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    meta?: Record<string, unknown>
    children?: React.ReactNode
    rowSelection?: Record<string, boolean>
    onRowSelectionChange?: (selection: Record<string, boolean>) => void
    isLoading?: boolean
    departmentDataOptions: any[]
}

// Hàm helper để tạo bản đồ mapping ID -> Tên cha
const getDepartmentMap = (departments: any[]) => {
    const map: Record<number, string> = {}

    const traverse = (list: any[], parentName?: string) => {
        list.forEach((dept) => {
            const currentName = dept.departmentInfo?.departmentName || dept.name
            // Lưu tên cha nếu có
            if (parentName) {
                map[dept.departmentInfo?.id || dept.id] = parentName
            }
            if (dept.childrens && dept.childrens.length > 0) {
                traverse(dept.childrens, currentName)
            }
        })
    }

    traverse(departments)
    return map
}

export function EmployeeTable<TData, TValue>({
    columns,
    data,
    meta,
    departmentDataOptions,
    children,
    rowSelection = {},
    onRowSelectionChange,
    isLoading
}: EmployeeTableProps<TData, TValue>) {
    // Sort data by department name to maintain sequential row indices
    // Also move 'Chưa phân bổ phòng ban' to the end
    const sortedData = useMemo(() => {
        return [...data].sort((a: any, b: any) => {
            const noDeptKey = 'Chưa phân bổ phòng ban'
            const deptA = a?.employeeCompanyDepartment?.[0]?.departmentName || noDeptKey
            const deptB = b?.employeeCompanyDepartment?.[0]?.departmentName || noDeptKey

            if (deptA === noDeptKey && deptB !== noDeptKey) return 1
            if (deptA !== noDeptKey && deptB === noDeptKey) return -1

            return deptA.localeCompare(deptB)
        })
    }, [data])

    // Removed console.log for performance

    const table = useReactTable({
        data: sortedData,
        columns,
        getCoreRowModel: getCoreRowModel(),
        meta,
        state: {
            rowSelection
        },
        enableRowSelection: true,
        onRowSelectionChange: onRowSelectionChange as any
    })

    const rows = table.getRowModel().rows

    const parentMap = useMemo(() => {
        // departmentDataOptions là mảng các phòng ban từ API của bạn
        return getDepartmentMap(departmentDataOptions || [])
    }, [departmentDataOptions])

    // Group rows by first department name
    // const groupedRows = useMemo(() => {
    //     const groups: Record<string, typeof rows> = {}
    //     const noDeptKey = 'Chưa phân bổ phòng ban'

    //     // Define order of keys to maintain some stability if needed, or just object keys
    //     // We might want to preserve the order based on first appearance or sort alphabetically?
    //     // Let's preserve order of appearance (which respects API sort)
    //     const textKeys: string[] = []

    //     rows.forEach((row) => {
    //         // Safe access to department name
    //         const original = row.original as any
    //         const deptName = original?.employeeCompanyDepartment?.[0]?.departmentName || noDeptKey

    //         if (!groups[deptName]) {
    //             groups[deptName] = []
    //             textKeys.push(deptName)
    //         }
    //         groups[deptName].push(row)
    //     })

    //     // Sort keys alphabetically, keep 'Chưa phân bổ phòng ban' at the end
    //     textKeys.sort((a, b) => {
    //         if (a === noDeptKey && b !== noDeptKey) return 1
    //         if (a !== noDeptKey && b === noDeptKey) return -1
    //         return a.localeCompare(b)
    //     })

    //     return { groups, keys: textKeys }
    // }, [rows])

    const groupedRows = useMemo(() => {
        const groups: Record<string, typeof rows> = {}
        const noDeptKey = 'Chưa phân bổ phòng ban'
        const textKeys: string[] = []

        rows.forEach((row) => {
            const original = row.original as any
            const deptInfo = original?.employeeCompanyDepartment?.[0]
            const deptId = deptInfo?.departmentId
            const currentDeptName = deptInfo?.departmentName || noDeptKey

            // Lấy tên cha từ bản đồ đã tạo
            const parentName = parentMap[deptId]
            const displayKey = parentName ? `${parentName} > ${currentDeptName}` : currentDeptName

            if (!groups[displayKey]) {
                groups[displayKey] = []
                textKeys.push(displayKey)
            }
            groups[displayKey].push(row)
        })

        // Sort logic giữ nguyên
        textKeys.sort((a, b) => {
            if (a === noDeptKey && b !== noDeptKey) return 1
            if (a !== noDeptKey && b === noDeptKey) return -1
            return a.localeCompare(b)
        })

        return { groups, keys: textKeys }
    }, [rows, parentMap]) // Thêm parentMap vào dependency

    return (
        <div className='overflow-hidden rounded bg-white dark:bg-[#18181B]'>
            {children}
            <Table>
                <TableHeader className='bg-[#F9FAFB] dark:bg-[#18181B] border-t border-gray-200 dark:border-gray-800'>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                                return (
                                    <TableHead key={header.id}>
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(header.column.columnDef.header, header.getContext())}
                                    </TableHead>
                                )
                            })}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} className='h-24 text-center'>
                                <div className='flex justify-center items-center'>
                                    <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : rows.length ? (
                        groupedRows.keys.map((deptName) => (
                            <React.Fragment key={deptName}>
                                <TableRow className='bg-gray-100/50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800'>
                                    <TableCell
                                        colSpan={columns.length}
                                        className='font-semibold px-4 py-2 text-primary bg-gray-100 dark:bg-gray-900'
                                    >
                                        {deptName} ({groupedRows.groups[deptName].length})
                                    </TableCell>
                                </TableRow>
                                {groupedRows.groups[deptName].map((row) => (
                                    <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id} className='py-1'>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </React.Fragment>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={columns.length} className='h-24 text-center'>
                                Không có dữ liệu
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}

// Memoize component để tránh re-render không cần thiết
export const EmployeeTableMemo = memo(EmployeeTable) as typeof EmployeeTable
