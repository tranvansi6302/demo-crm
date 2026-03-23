export interface WebLocationResType {
    localization: string
    isActived: boolean
    id: string
}

export interface WebLocalWardResType {
    name: string
    nameEn: string
    fullName: string
    fullNameEn: string
    latitude: number
    longitude: number
    wardPid: number
    keyLocalization: string
    childWards: WebLocalWardResType[] | null
    parentWards: WebLocalWardResType | null
    id: number
}
