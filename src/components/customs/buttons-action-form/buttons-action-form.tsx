import React from 'react'
import { CustomButton } from '../cus-button'
import LangText from '~/components/lang-text'

interface ActionButtonsProps {
    isSaving?: boolean
    onCancel?: () => void
    onSubmit?: () => void
    saveFormId?: string
    buttons?: { label: string; type: string; color?: string; onClick: () => void; shortcut?: string }[]
    hideSubmit?: boolean
    onSubmitWrapper?: () => void
    titleCancel?: string
    titleSubmit?: string
    onSubmitType?: 'primary' | 'success'
}

const ButtonsActionForm: React.FC<ActionButtonsProps> = ({
    isSaving,
    onCancel, // Giá trị mặc định
    onSubmit,
    saveFormId = 'add-company-form', // Giá trị mặc định
    buttons,
    hideSubmit = false,
    titleCancel = 'ERP_DIA_CANCEL_BTN',
    titleSubmit = 'ERP_DIA_SAVE_BTN',
    onSubmitWrapper,
    onSubmitType = 'primary'
}) => {
    return (
        <div className='flex justify-end gap-3'>
            <CustomButton
                className='flex rounded p-0'
                style={{
                    alignItems: 'normal'
                }}
                size={'sm'}
                onClick={onCancel}
                color={'error'}
                mode='soft'
            >
                <LangText className='flex items-center justify-center pl-2.5 pr-2.5 md:pr-0' langKey={titleCancel} />
                <span className='bg-red-100 rounded-r-sm text-red-500 text-[13px] items-center justify-center py-0 pr-2.5 pl-2 hidden md:flex'>
                    F12
                </span>
            </CustomButton>

            {buttons?.map((btn, idx) => (
                <CustomButton
                    key={idx}
                    className={`flex rounded p-0 ${btn.color === 'success' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                    size={'sm'}
                    type={btn.type as any}
                    onClick={btn.onClick}
                    color={btn.color as any}
                    style={{ alignItems: 'normal' }}
                    disabled={isSaving}
                >
                    <span className='flex items-center justify-center px-4'>{btn.label}</span>
                    {btn.shortcut && (
                        <span
                            className={`${
                                btn.color === 'success' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                            } rounded-r-sm text-[13px] flex items-center justify-center py-0 pr-2.5 pl-2`}
                        >
                            {btn.shortcut}
                        </span>
                    )}
                </CustomButton>
            ))}

            {!hideSubmit && (
                <CustomButton
                    className={`flex rounded p-0 ${
                        onSubmitType === 'success' ? 'bg-green-600 hover:bg-green-700' : 'bg-primary'
                    }`}
                    size={'sm'}
                    form={saveFormId}
                    type='submit'
                    onClick={onSubmit}
                    style={{
                        alignItems: 'normal'
                    }}
                    disabled={isSaving}
                >
                    <LangText className='flex items-center justify-center pl-2.5 text-white pr-2.5 md:pr-0' langKey={titleSubmit} />
                    <span
                        className={`${
                            onSubmitType === 'success' ? 'bg-green-500' : 'bg-[#4170ff]'
                        } rounded-r-sm text-white text-[13px]  items-center justify-center py-0 pr-2.5 pl-2 hidden md:flex`}
                    >
                        F9
                    </span>
                </CustomButton>
            )}
        </div>
    )
}

export default ButtonsActionForm
