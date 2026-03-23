export type SamplePurposeType = {
    receiptFileId: number
    quotationFileId: number
    name: string
}

export const samplePurposeData: SamplePurposeType[] = [
    {
        receiptFileId: 5,
        quotationFileId: 7,
        name: 'Phục vụ yêu cầu tham khảo nội bộ'
    },
    {
        receiptFileId: 5,
        quotationFileId: 8,
        name: 'Phục vụ yêu cầu của CQNN'
    },
    {
        receiptFileId: 5,
        quotationFileId: 10,
        name: 'Hợp chuẩn hợp quy (NĐ 37/2026/NĐ-CP)'
    },
    {
        receiptFileId: 5,
        quotationFileId: 14,
        name: 'Công bố sản phẩm (NQ 66.13/2026/NQ-CP)'
    },
    {
        receiptFileId: 6,
        quotationFileId: 9,
        name: 'Chỉ định BYT'
    },
    {
        receiptFileId: 6,
        quotationFileId: 13,
        name: 'Chỉ định BNN'
    }
]
