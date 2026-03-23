// components/ui/DialogFooter.tsx (hoặc đặt tên file phù hợp)
import React from 'react'
import { CustomDialogClose, CustomDialogFooter } from './customs/cus-dialog'
import { CustomButton } from './customs/cus-button'
import LangText from './lang-text'
interface DialogFooterFormProps {
    editId?: string | number | null // ID để kiểm tra chế độ edit (nếu có thì "Cập nhật", không thì "Thêm mới")
    onCancel?: () => void // Optional: Callback khi hủy (nếu cần tùy chỉnh)
    onSubmit?: React.FormEventHandler // Optional: Callback khi submit (nếu cần tùy chỉnh)
    isLoading?: boolean // Optional: Trạng thái loading để disable nút submit
}

export default function DialogFooterForm({ onCancel, onSubmit, isLoading }: DialogFooterFormProps) {
    return (
        <CustomDialogFooter>
            <CustomDialogClose asChild>
                <CustomButton
                    className='flex rounded p-0'
                    style={{
                        alignItems: 'normal'
                    }}
                    size={'sm'}
                    type='button'
                    color={'error'}
                    mode='soft'
                    onClick={onCancel}
                >
                    <LangText className='flex items-center justify-center pl-2.5' langKey='ERP_DIA_CANCEL_BTN' />
                    <span className='bg-red-100 rounded-r-sm text-red-500 text-[13px] flex items-center justify-center py-0 pr-2.5 pl-2'>
                        Esc
                    </span>
                </CustomButton>
            </CustomDialogClose>

            <CustomButton
                className='flex rounded bg-primary p-0'
                size={'sm'}
                onClick={onSubmit}
                type='submit'
                style={{
                    alignItems: 'normal'
                }}
                disabled={isLoading}
            >
                <LangText className='flex items-center justify-center pl-2.5' langKey='ERP_DIA_SAVE_BTN' />
                <span className='bg-[#4170ff] rounded-r-sm text-white text-[13px] flex items-center justify-center py-0 pr-2.5 pl-2'>
                    F9
                </span>
            </CustomButton>
        </CustomDialogFooter>
    )
}
