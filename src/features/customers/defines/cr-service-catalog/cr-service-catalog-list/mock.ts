export interface Service {
    servPid: number;
    servIcon?: string;
    servCode: string;
    servName: string;
    servDescription: string;
    servOrder: number;
    isActived: number;
    id: number
    servCatalogChildren: Service[]; // Định nghĩa đệ quy
}

export const mockData: Service[] = [
    // --- KHỐI 1: QUẢN LÝ MÔI TRƯỜNG & NƯỚC (Cây sâu) ---
    {
        servPid: 0,
        servIcon: "",
        servCode: "C1_01",
        servName: "Phân tích Môi trường",
        servDescription: "Quản lý và phân tích chất lượng nước/không khí/đất.",
        servOrder: 1,
        isActived: 1,
        chilren: [
            // CẤP ĐỘ 2
            {
                servPid: 1,
                servIcon: "",
                servCode: "C2_01",
                servName: "Phân tích Nước",
                servDescription: "Thông số vô cơ và vi sinh.",
                servOrder: 1,
                isActived: 1,
                chilren: [
                    // CẤP ĐỘ 3 - DANH SÁCH PHẲNG (Sẽ có Check)
                    {
                        servPid: 2,
                        servIcon: "",
                        servCode: "C3_01",
                        servName: "Vi sinh (Tổng Coliform)",
                        servDescription: "Kiểm tra sự hiện diện của vi khuẩn Coliform.",
                        servOrder: 1,
                        isActived: 1,
                        chilren: [],
                    },
                    {
                        servPid: 2,
                        servIcon: "",
                        servCode: "C3_02",
                        servName: "Kim loại nặng (As, Pb, Hg)",
                        servDescription: "Định lượng các kim loại nặng độc hại.",
                        servOrder: 2,
                        isActived: 1,
                        chilren: [],
                    },
                    {
                        servPid: 3,
                        servIcon: "",
                        servCode: "C3_03",
                        servName: "Độ pH và Độ đục",
                        servDescription: "Các thông số vật lý cơ bản.",
                        servOrder: 3,
                        isActived: 0, // INACTIVE
                        chilren: [],
                    },
                ],
            },
            // CẤP ĐỘ 2 - Mục có cấp con sâu hơn
            {
                servPid: 1,
                servIcon: "",
                servCode: "C2_02",
                servName: "Giám sát Không khí",
                servDescription: "Theo dõi chất lượng không khí xung quanh.",
                servOrder: 2,
                isActived: 1,
                chilren: [
                    // CẤP ĐỘ 3
                    {
                        servPid: 2,
                        servIcon: "",
                        servCode: "C3_04",
                        servName: "Bụi mịn (PM2.5)",
                        servDescription: "Đo lường nồng độ bụi siêu mịn.",
                        servOrder: 1,
                        isActived: 1,
                        chilren: [
                            // CẤP ĐỘ 4 - MỤC CUỐI CÙNG (Dot + Check)
                            { servPid: 3, servIcon: "", servCode: "C4_01", servName: "Lấy mẫu tự động", servDescription: "", servOrder: 1, isActived: 1, chilren: [] },
                        ],
                    },
                ],
            },
        ],
    },

    {
        servPid: 0,
        servIcon: "",
        servCode: "C1_02",
        servName: "Dịch vụ Điện toán Đám mây",
        servDescription: "Quản lý các tài nguyên và dịch vụ Cloud.",
        servOrder: 2,
        isActived: 1,
        chilren: [
            // CẤP ĐỘ 2
            {
                servPid: 1,
                servIcon: "",
                servCode: "C2_03",
                servName: "Máy chủ ảo (VM)",
                servDescription: "Cung cấp và quản lý máy chủ ảo.",
                servOrder: 1,
                isActived: 1,
                chilren: [], // Cấp 2 là Lá (Dot + Check nếu mảng C1_02 là phẳng, nhưng không phải)
            },
            {
                servPid: 1,
                servIcon: "",
                servCode: "C2_04",
                servName: "Lưu trữ S3",
                servDescription: "Quản lý các thùng lưu trữ đối tượng.",
                servOrder: 2,
                isActived: 1,
                chilren: [], // Cấp 2 là Lá (Dot + Check nếu mảng C1_02 là phẳng, nhưng không phải)
            },
            {
                servPid: 1,
                servIcon: "",
                servCode: "C2_05",
                servName: "Mạng và Bảo mật",
                servDescription: "Quản lý VPN và Firewall.",
                servOrder: 3,
                isActived: 1,
                chilren: [
                    // CẤP ĐỘ 3
                    {
                        servPid: 2,
                        servIcon: "",
                        servCode: "C3_05",
                        servName: "Thiết lập tường lửa",
                        servDescription: "Cấu hình bảo mật mạng.",
                        servOrder: 1,
                        isActived: 1,
                        chilren: [], // Cấp 3 là Lá (Dot + Check nếu C2_05.chilren là phẳng, và nó là phẳng)
                    },
                ],
            },
        ],
    },

    {
        servPid: 0,
        servIcon: "",
        servCode: "C1_03",
        servName: "Hỗ trợ Kỹ thuật",
        servDescription: "Đăng ký và theo dõi các yêu cầu hỗ trợ.",
        servOrder: 3,
        isActived: 1,
        chilren: [], // Cấp 1 là Lá (Dot + Check nếu mảng gốc là phẳng, nhưng không phải)
    },

    {
        servPid: 0,
        servIcon: "",
        servCode: "C1_04",
        servName: "Quản lý Dự án",
        servDescription: "Theo dõi tiến độ và phân công công việc.",
        servOrder: 4,
        isActived: 1,
        chilren: [
            {
                servPid: 1, servIcon: "", servCode: "C2_06", servName: "Tạo Task", servDescription: "Thêm công việc mới.", servOrder: 1, isActived: 1, chilren: []
            },
            { servPid: 1, servIcon: "", servCode: "C2_07", servName: "Báo cáo Tiến độ", servDescription: "Tổng hợp các báo cáo.", servOrder: 2, isActived: 1, chilren: [] },
        ],
    },

    { servPid: 0, servIcon: "", servCode: "C1_05", servName: "Bảo mật & Quyền truy cập", servDescription: "Quản lý vai trò và phân quyền.", servOrder: 5, isActived: 1, chilren: [] },
    { servPid: 0, servIcon: "", servCode: "C1_06", servName: "Tài liệu Hướng dẫn", servDescription: "Tài liệu kỹ thuật và FAQ.", servOrder: 6, isActived: 1, chilren: [] },
    { servPid: 0, servIcon: "", servCode: "C1_07", servName: "Quản lý Thanh toán", servDescription: "Hóa đơn và theo dõi chi phí.", servOrder: 7, isActived: 0, chilren: [] }, // INACTIVE
    { servPid: 0, servIcon: "", servCode: "C1_08", servName: "Cấu hình Hệ thống", servDescription: "Thay đổi cài đặt chung.", servOrder: 8, isActived: 1, chilren: [] },
    { servPid: 0, servIcon: "", servCode: "C1_09", servName: "Báo cáo Tổng hợp", servDescription: "Các báo cáo hiệu suất chung.", servOrder: 9, isActived: 1, chilren: [] },

    {
        servPid: 0,
        servIcon: "",
        servCode: "C1_10",
        servName: "Hệ thống Cảnh báo",
        servDescription: "Cấu hình và theo dõi các thông báo lỗi.",
        servOrder: 10,
        isActived: 0, // INACTIVE
        chilren: [
            { servPid: 1, servIcon: "", servCode: "C2_08", servName: "Cài đặt Email Alert", servDescription: "Thiết lập cảnh báo qua Email.", servOrder: 1, isActived: 0, chilren: [] },
        ],
    },
];

export const isArrayFlat = (services: Service[] | undefined): boolean => {
    if (!services || services.length === 0) {
        // Mảng rỗng được coi là phẳng (là cấp cuối cùng).
        return true;
    }

    return services.every(
        (service) => !service.servCatalogChildren || service.servCatalogChildren.length === 0
    );
};
