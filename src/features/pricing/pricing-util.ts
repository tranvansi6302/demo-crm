import type { CusServiceCatalogResType, PricingType } from "../customers/defines/cr-service-catalog/cr-service-catalog.type";

export const getSelectedServices = (services: any[]): any[] => {
    let result: any[] = [];

    services.forEach(item => {
        if (item.pricingTotal !== undefined && item.pricingTotal !== null && item.unitId) {
            result.push({
                servicesId: item.id,
                pricingTotal: item.pricingTotal,
                unitId: item.unitId,
                servName: item.servName // lấy thêm tên nếu cần
            });
        }

        // 2. Nếu có con, tiếp tục đệ quy xuống dưới
        if (item.servCatalogChildren && item.servCatalogChildren.length > 0) {
            const childResults = getSelectedServices(item.servCatalogChildren);
            result = [...result, ...childResults];
        }
    });

    return result;
};

export interface MappedService {
    id: number
    servName: string
    pricingTotal: number | null
    unitId: number | null
    unitName: string | null
}


export function mapServiceTree(data: CusServiceCatalogResType[]): PricingType[] {
    return data.map((item) => ({
        ...item,

        // đưa pricing ra ngang hàng
        pricingTotal: item.servPricing?.pricingTotal ?? null,
        unitId: item.servPricing?.unitId ?? null,
        unitName: item.servPricing?.unitName ?? null,

        // map đệ quy children
        servCatalogChildren: item.servCatalogChildren?.length
            ? mapServiceTree(item.servCatalogChildren)
            : [],
    }))
}