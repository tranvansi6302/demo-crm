// Error Response
export type ErrorResponse = {
    statusCode: number
    isSuccess: boolean
    messageCode: string
    error: {
        details: string[] | null
        stackTrace: string
    }
}

// Action = create, update, delete
export type SuccessResponseAction = {
    statusCode: number
    isSuccess: boolean
}

// Pagination Response
export type PaginationResponse<T> = {
    items: T[]
    totalItems: number
    pageNumber: number
    pageSize: number
    totalPages: number
}
