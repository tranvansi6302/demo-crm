import { SearchIcon } from 'lucide-react'
import { Input } from '~/shadcn/input'
import { cn } from '~/utils/cns'

interface SearchInputProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
}

const SearchInput = ({ value, onChange, placeholder = 'Search...', className }: SearchInputProps) => {
    return (
        <div className={cn('relative w-full max-w-xs', className)}>
            <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
            <Input
                placeholder={placeholder}
                className='pl-9 bg-white h-8 rounded'
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    )
}

export default SearchInput
