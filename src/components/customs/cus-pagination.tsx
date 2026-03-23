import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious
} from '~/shadcn/pagination'

interface CustomPaginationProps {
    page: number
    pageSize: number
    totalItems: number
    onPageChange: (page: number) => void
}

export function CustomPagination({ page, pageSize, totalItems, onPageChange }: CustomPaginationProps) {
    const totalPages = Math.ceil(totalItems / pageSize)

    console.log('page, pageSize, totalItems', page, pageSize, totalItems)
    console.log('totalPages', totalPages)

    if (totalPages <= 1) return null

    const renderPageNumbers = () => {
        const items = []
        const maxVisiblePages = 5

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                items.push(
                    <PaginationItem key={i}>
                        <PaginationLink
                            href='#'
                            isActive={page === i}
                            onClick={(e) => {
                                e.preventDefault()
                                onPageChange(i)
                            }}
                        >
                            {i}
                        </PaginationLink>
                    </PaginationItem>
                )
            }
        } else {
            // Always show first page
            items.push(
                <PaginationItem key={1}>
                    <PaginationLink
                        href='#'
                        isActive={page === 1}
                        onClick={(e) => {
                            e.preventDefault()
                            onPageChange(1)
                        }}
                    >
                        1
                    </PaginationLink>
                </PaginationItem>
            )

            // Show ellipsis if current page is far from start
            if (page > 3) {
                items.push(
                    <PaginationItem key='ellipsis-start'>
                        <PaginationEllipsis />
                    </PaginationItem>
                )
            }

            // Show neighbors
            const start = Math.max(2, page - 1)
            const end = Math.min(totalPages - 1, page + 1)

            for (let i = start; i <= end; i++) {
                items.push(
                    <PaginationItem key={i}>
                        <PaginationLink
                            href='#'
                            isActive={page === i}
                            onClick={(e) => {
                                e.preventDefault()
                                onPageChange(i)
                            }}
                        >
                            {i}
                        </PaginationLink>
                    </PaginationItem>
                )
            }

            // Show ellipsis if current page is far from end
            if (page < totalPages - 2) {
                items.push(
                    <PaginationItem key='ellipsis-end'>
                        <PaginationEllipsis />
                    </PaginationItem>
                )
            }

            // Always show last page
            items.push(
                <PaginationItem key={totalPages}>
                    <PaginationLink
                        href='#'
                        isActive={page === totalPages}
                        onClick={(e) => {
                            e.preventDefault()
                            onPageChange(totalPages)
                        }}
                    >
                        {totalPages}
                    </PaginationLink>
                </PaginationItem>
            )
        }
        return items
    }

    return (
        <Pagination>
            <PaginationContent>
                <PaginationItem>
                    <PaginationPrevious
                        href='#'
                        onClick={(e) => {
                            e.preventDefault()
                            if (page > 1) onPageChange(page - 1)
                        }}
                        className={page <= 1 ? 'pointer-events-none opacity-50' : ''}
                    />
                </PaginationItem>

                {renderPageNumbers()}

                <PaginationItem>
                    <PaginationNext
                        href='#'
                        onClick={(e) => {
                            e.preventDefault()
                            if (page < totalPages) onPageChange(page + 1)
                        }}
                        className={page >= totalPages ? 'pointer-events-none opacity-50' : ''}
                    />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    )
}
