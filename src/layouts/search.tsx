// import { SearchIcon } from 'lucide-react'
// import { cn } from '~/utils/cns'
// import { CustomButton } from '~/components/customs/cus-button'

import { useAuthStore } from '~/stores/auth.store'

// type SearchProps = {
//     className?: string
//     type?: React.HTMLInputTypeAttribute
//     placeholder?: string
// }

// export function Search({ className = '', placeholder = 'Search' }: SearchProps) {
//     return (
//         <CustomButton
//             mode='outline'
//             className={cn(
//                 'bg-muted/25 border-gray-200 group text-muted-foreground hover:bg-accent relative h-8 w-full flex-1 justify-start rounded-md text-sm font-normal shadow-none sm:w-40 sm:pe-12 md:flex-none lg:w-52 xl:w-64',
//                 className
//             )}
//         >
//             <SearchIcon aria-hidden='true' className='absolute start-1.5 top-1/2 -translate-y-1/2' size={16} />
//             <span className='ms-4'>{placeholder}</span>
//             <kbd className='bg-muted group-hover:bg-accent pointer-events-none absolute end-[0.3rem] top-[0.3rem] hidden h-5 items-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium opacity-100 select-none sm:flex'>
//                 <span className='text-xs'>⌘</span>K
//             </kbd>
//         </CustomButton>
//     )
// }

type SearchProps = {
    className?: string
    type?: React.HTMLInputTypeAttribute
    placeholder?: string
}

export function Search({ placeholder }: SearchProps) {
    const { info } = useAuthStore()
    console.log(info)

    return (
        <div className='flex min-w-0'>
            <p className='text-sm font-medium text-muted-foreground truncate'>{`${info?.employeeCompany?.name} - ${info?.employeeCompany?.taxCode}`}</p>
        </div>
    )
}
