import {
    flexRender,
    getCoreRowModel,
    getExpandedRowModel,
    useReactTable,
    type ColumnDef,
    type ExpandedState,
    type Row
} from '@tanstack/react-table'
import React, { useState } from 'react'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/shadcn/table'

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    meta?: Record<string, unknown>
    children?: React.ReactNode
    rowSelection?: Record<string, boolean>
    onRowSelectionChange?: (selection: Record<string, boolean>) => void
    isLoading?: boolean
    renderSubComponent?: (props: { row: Row<TData> }) => React.ReactElement
    getRowCanExpand?: (row: Row<TData>) => boolean
}

export function DataTable<TData, TValue>({
    columns,
    data,
    meta,
    children,
    rowSelection = {},
    onRowSelectionChange,
    isLoading,
    renderSubComponent,
    getRowCanExpand
}: DataTableProps<TData, TValue>) {
    const [expanded, setExpanded] = useState<ExpandedState>({})

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        meta,
        state: {
            rowSelection,
            expanded
        },
        enableRowSelection: true,
        onRowSelectionChange: onRowSelectionChange as any,
        onExpandedChange: setExpanded,
        getRowCanExpand
    })

    return (
        // Có thêm px
        <div className='overflow-hidden rounded  bg-white dark:bg-[#18181B]'>
            {children}
            <Table>
                <TableHeader className='bg-[#F9FAFB] dark:bg-[#18181B] border-t border-gray-200 dark:border-gray-800'>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                                return (
                                    <TableHead
                                        key={header.id}
                                        colSpan={header.colSpan}
                                        className={(header.column.columnDef.meta as any)?.className}
                                        style={(header.column.columnDef.meta as any)?.style}
                                    >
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
                    ) : table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((row) => (
                            <React.Fragment key={row.id}>
                                <TableRow
                                    data-state={row.getIsSelected() && 'selected'}
                                    className={row.getIsExpanded() ? 'border-b-0' : ''}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell
                                            key={cell.id}
                                            className={`py-1 ${(cell.column.columnDef.meta as any)?.className || ''}`}
                                            style={(cell.column.columnDef.meta as any)?.style}
                                        >
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                                {row.getIsExpanded() && renderSubComponent && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={row.getVisibleCells().length}
                                            className='p-0 bg-gray-50/50 dark:bg-gray-900/50'
                                        >
                                            {renderSubComponent({ row })}
                                        </TableCell>
                                    </TableRow>
                                )}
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
