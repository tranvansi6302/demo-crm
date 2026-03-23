import React, { useEffect, useCallback, useState } from 'react'
import { CustomButton } from '../cus-button'
import LangText from '~/components/lang-text'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '~/shadcn/dropdown-menu'
import { usePermission } from '~/hooks/use-permissions'

interface ButtonAddShortCutProps {
    onShortcutTriggered: () => void
    onExportExcel?: () => void
    isMenu?: boolean
    disabled?: boolean
    optionMenu?: {
        title: string
        action: () => void
    }[]
}

const ButtonAddShortCut: React.FC<ButtonAddShortCutProps> = ({
    onShortcutTriggered,
    onExportExcel,
    isMenu = false,
    disabled = false,
    optionMenu
}) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    const handleKeyDown = useCallback(
        (event: KeyboardEvent) => {
            const isF4 = event.key === 'F4' || event.keyCode === 115
            const isF11 = event.key === 'F11' || event.keyCode === 122

            if (isF4 && !disabled) {
                event.preventDefault()
                onShortcutTriggered()
            }

            if (isF11 && onExportExcel) {
                event.preventDefault()
                onExportExcel()
            }
        },
        [onShortcutTriggered, onExportExcel]
    )

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [handleKeyDown])

    return (
        <div className='flex items-center gap-2'>
            {onExportExcel && (
                <CustomButton
                    className={`flex rounded p-0`}
                    style={{
                        alignItems: 'normal'
                    }}
                    color={'success'}
                    size={'sm'}
                    onClick={onExportExcel}
                >
                    <LangText langKey='ERP_HR_TB_EXPORT_EXCEL' className='`h-8 flex items-center pl-2.5 ' />
                    <span className='bg-green-500 rounded text-white text-[13px] items-center justify-center py-0 pr-2.5 pl-2 hidden md:flex'>
                        F11
                    </span>
                </CustomButton>
            )}

            <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <CustomButton
                    className={`flex rounded bg-primary p-0`}
                    size={'sm'}
                    style={{
                        alignItems: 'normal'
                    }}
                    onClick={onShortcutTriggered}
                    disabled={disabled}
                >
                    <div className={`flex items-center justify-center gap-2 ${isMenu ? '' : ' pl-2.5 '}`}>
                        {isMenu && (
                            <DropdownMenuTrigger asChild>
                                <span
                                    className={`h-8 flex items-center ${!isMenu ? '' : ' pl-2.5 '}`}
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setIsMenuOpen(true)
                                    }}
                                >
                                    {isMenuOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                </span>
                            </DropdownMenuTrigger>
                        )}

                        <LangText className='' langKey='ERP_DIA_ADD_BTN' />
                    </div>
                    <span className='bg-[#4170ff] rounded text-white text-[13px] items-center justify-center py-0 pr-2.5 pl-2 hidden md:flex'>
                        F4
                    </span>
                </CustomButton>
                {isMenu && (
                    <DropdownMenuContent className='w-40px'>
                        {optionMenu &&
                            optionMenu?.length > 0 &&
                            optionMenu.map((item) => (
                                <DropdownMenuItem
                                    onClick={() => {
                                        item.action()
                                        setIsMenuOpen(false) // Đóng menu sau khi click
                                    }}
                                >
                                    {item.title}
                                </DropdownMenuItem>
                            ))}
                    </DropdownMenuContent>
                )}
            </DropdownMenu>
        </div>
    )
}

export default ButtonAddShortCut
