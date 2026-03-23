import type { CompanyFormReqType } from '../company.schema'
import type { CompanyResType } from '../company.type'

// Transform API response to form data
export const transformCompanyToFormData = (company: CompanyResType): CompanyFormReqType => {
    return {
        companyPid: company.companyPid,
        taxCode: company.taxCode,
        password: undefined, // Password không được trả về từ API, sẽ dùng default khi submit
        name: company.name,
        imageBase64: company.image || '',
        tel: company.tel || '',
        email: company.email || '',
        website: company.website || '',
        founder: company.founder || '',
        ceo: company.ceo,
        ceoImageBase64: company.ceoImage || '',
        ceoEmail: company.ceoEmail || '',
        ceoTel: company.ceoTel || '',
        license: company.license || '',
        countryId: company.countryId || '',
        provinceId: company.ward?.provinceInfoV2?.id || 0,
        address: company.address,
        wardId: company.ward?.wardsInfoV2?.id || company.wardId,
        isActived: company.isActived,
        departmentIds: company.departments?.map((d) => d.id) || [],
        positionIds: company.positions?.map((p) => p.id) || []
    }
}
