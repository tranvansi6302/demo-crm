export interface PostCatalogResType {
    postFiles: Array<{
        postId: number
        pfUrl: string
        id: number
    }>
    employeeInfo: {
        employeeId: number
        empCitizenIdentity: string
        empCitizenIdentityDate: number | null
        empCitizenIdentityPlace: string | null
        empTaxCode: string
        empCode: string
        empFirstName: string
        empLastName: string
        empGender: boolean
        empBirthday: number
        empPlaceOfBirth: number | null
        empImage: string
        empTel: string
        empEmail: string
        empEducationLevel: string
        empJoinedDate: number
        companyId: number | null
        degreeId: number | null
        traMajId: number | null
        empAccountNumber: string
        bankId: number | null
        nationId: number | null
        religionId: number | null
        maritalId: number | null
        empRoleId: number | null
        countryId: number | null
        empPlaceOfResidenceAddress: string
        empPlaceOfResidenceWardId: number | null
        isActived: number
        id: number
    }
    postTitle: string
    postContent: string
    employeeId: number
    postCreatedDate: number
    postViews: number
    topicId: number
    isActived: number
    topicCatalog: {
        tpName: string
        tpCreatedDate: number
        isActived: number
        id: number
    }
    id: number
}

export interface PostCatalogListResType {
    items: PostCatalogResType[]
    totalPages: number
    totalItems: number
    pageSize: number
    pageNumber: number
}
