import * as React from 'react'
import { ChevronRightIcon } from 'lucide-react'

interface BreadcrumbProps {
    paths: string[]
}

export function Breadcrumb({ paths }: BreadcrumbProps) {
    return (
        <nav className='text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2' aria-label='breadcrumb'>
            <span className='relative flex h-3 w-3'>
                <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-green-600 opacity-75'></span>
                <span className='relative inline-flex rounded-full h-3 w-3 bg-green-600'></span>
            </span>
            {paths.map((path, index) => (
                <React.Fragment key={index}>
                    <span
                        className={`${
                            index === paths.length - 1 ? ' text-blue-700 font-medium dark:text-gray-200' : ''
                        } truncate`}
                    >
                        {path}
                    </span>
                    {index < paths.length - 1 && <ChevronRightIcon className='w-4 h-4 text-gray-400' />}
                </React.Fragment>
            ))}
        </nav>
    )
}
