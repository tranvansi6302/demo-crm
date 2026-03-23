import { ArrowDownAZ, ArrowUpAZ } from 'lucide-react'
import { CustomButton } from '../cus-button'
import LangText from '~/components/lang-text'

interface SortToggleButtonProps {
    isDescending: boolean
    onToggle: () => void
    newestLabel?: string
    oldestLabel?: string
    newestTitle?: string
    oldestTitle?: string
}

export function SortToggleButton({
    isDescending,
    onToggle,
    newestTitle = 'Sắp xếp mới nhất',
    oldestTitle = 'Sắp xếp cũ nhất',
    newestLabel = 'ERP_CR_COMMON_SHOW_NEWEST',
    oldestLabel = 'ERP_CR_COMMON_SHOW_OLDEST'
}: SortToggleButtonProps) {
    return (
        <CustomButton
            mode='soft'
            size='sm'
            onClick={onToggle}
            className='gap-2 bg-white dark:bg-[#1E1E1E] border border-input hover:bg-accent text-foreground'
            title={isDescending ? oldestTitle : newestTitle}
        >
            {isDescending ? (
                <>
                    <ArrowDownAZ className='h-4 w-4' />
                    <LangText langKey={newestLabel} className='hidden sm:inline' />
                </>
            ) : (
                <>
                    <ArrowUpAZ className='h-4 w-4' />
                    <LangText langKey={oldestLabel} className='hidden sm:inline' />
                </>
            )}
        </CustomButton>
    )
}
