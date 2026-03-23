import type { ColumnDef } from '@tanstack/react-table'
import { Checkbox } from '~/shadcn/checkbox'
import TableActionButtons from '~/components/table-action-button'
import LangText from '~/components/lang-text'
import type { DefineLangsResType } from '../df-langs.type'
import { useState, useEffect } from 'react'
import { Input } from '~/shadcn/input' // Assuming input.tsx exports Input

interface EditableCellProps {
    value: string
    row: DefineLangsResType
    columnId: string
    updateData: (id: string, columnId: string, value: string) => void
}

const EditableCell = ({ value: initialValue, row, columnId, updateData }: EditableCellProps) => {
    const [value, setValue] = useState(initialValue)

    useEffect(() => {
        setValue(initialValue)
    }, [initialValue])

    const onBlur = () => {
        if (value !== initialValue) {
            updateData(row.id, columnId, value)
        }
    }

    return (
        <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={onBlur}
            onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    e.currentTarget.blur()
                }
            }}
            className='h-8 w-full bg-transparent border-transparent hover:border-gray-300 focus:bg-white focus:border-blue-500 rounded px-2 transition-colors'
        />
    )
}

export const createColumns = (
    handleEdit: (item: DefineLangsResType) => void,
    handleDelete: (item: DefineLangsResType) => void,
    handleUpdateCell: (id: string, columnId: string, value: string) => void
): ColumnDef<DefineLangsResType>[] => [
    {
        id: 'select',
        header: ({ table }) => (
            <Checkbox
                checked={table.getIsAllPageRowsSelected()}
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label='Select all'
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label='Select row'
            />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 40
    },
    {
        accessorKey: 'id',
        header: () => <LangText langKey='Mã ngôn ngữ' />,
        cell: ({ row }) => <div className='font-medium px-2'>{row.getValue('id')}</div>
    },
    {
        accessorKey: 'langDescription',
        header: () => <LangText langKey='Mô tả' />,
        cell: ({ row }) => (
            <EditableCell
                value={row.getValue('langDescription')}
                row={row.original}
                columnId='langDescription'
                updateData={handleUpdateCell}
            />
        )
    },
    {
        accessorKey: 'langVN',
        header: () => <LangText langKey='Tiếng Việt' />,
        cell: ({ row }) => (
            <EditableCell value={row.getValue('langVN')} row={row.original} columnId='langVN' updateData={handleUpdateCell} />
        )
    },
    {
        accessorKey: 'langEN',
        header: () => <LangText langKey='Tiếng Anh' />,
        cell: ({ row }) => (
            <EditableCell value={row.getValue('langEN')} row={row.original} columnId='langEN' updateData={handleUpdateCell} />
        )
    },
    {
        id: 'actions',
        cell: ({ row }) => <TableActionButtons item={row.original} onEdit={handleEdit} onDelete={handleDelete} />,
        size: 80
    }
]
