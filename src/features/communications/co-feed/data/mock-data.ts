export interface PostImage {
    id: string
    url: string
}

export interface Post {
    id: number
    author: {
        name: string
        avatar: string
        action: string // e.g., "chia sẻ: Thông báo"
    }
    createdAt: string
    title: string
    content: string
    images: PostImage[]
    likes: number
    comments: number
    shares: number
}

export const MOCK_POSTS: Post[] = [
    {
        id: 1,
        author: {
            name: 'HUỲNH MINH HOÀNG',
            avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026024d',
            action: 'chia sẻ: Thông báo'
        },
        createdAt: '19/05/2025 16:10',
        title: 'THƯ NGỎ KẾT NỐI FANPAGE FACEBOOK CHÍNH THỨC CỦA PHÒNG TCNS',
        content: `Kính gửi: Quý Anh/Chị, Quý Đối tác và Toàn thể Người lao động,

Với sứ mệnh tạo ra và phát triển nguồn nhân lực bền vững, Phòng Tổ chức Nhân sự – Công ty VISSAN chính thức ra mắt Fanpage nhằm trở thành kênh thông tin chính thống về:

- Cơ hội nghề nghiệp tại VISSAN,
- Phúc lợi – Quyền lợi người lao động,
- Các hoạt động liên quan đến môi trường làm việc năng động, chuyên nghiệp và nhân văn tại công ty.

👉 Fanpage chính thức: https://www.facebook.com/vissantuyendungthongtinchedo

📌 Mã QR đính kèm tại hình ảnh bài viết

Cách thực hiện: quét mã => Like => Theo dõi => Share

Để hỗ trợ hiệu quả hơn trong công tác tuyển dụng và giúp người lao động, cũng như người thân, dễ dàng tiếp cận thông tin việc làm phù hợp, chúng tôi rất mong nhận được sự quan tâm, tương tác và chia sẻ Fanpage rộng rãi đến cộng đồng.`,
        images: [
            { id: '1', url: 'https://picsum.photos/id/1/800/600' },
            { id: '2', url: 'https://picsum.photos/id/2/800/600' }
        ],
        likes: 120,
        comments: 15,
        shares: 5
    },
    {
        id: 2,
        author: {
            name: 'NGUYỄN VĂN A',
            avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d',
            action: 'đã đăng một ảnh mới'
        },
        createdAt: '20/05/2025 09:00',
        title: 'HOẠT ĐỘNG TEAM BUILDING 2025',
        content: `Chào mọi người,
        
Dưới đây là một số hình ảnh về hoạt động Team Building vừa qua tại Vũng Tàu. Cảm ơn tất cả mọi người đã tham gia nhiệt tình và tạo nên những kỷ niệm đáng nhớ.

Hẹn gặp mọi người ở những chuyến đi tiếp theo!`,
        images: [
            { id: '1', url: 'https://picsum.photos/id/10/800/600' },
            { id: '2', url: 'https://picsum.photos/id/11/800/600' },
            { id: '3', url: 'https://picsum.photos/id/12/800/600' },
            { id: '4', url: 'https://picsum.photos/id/13/800/600' },
            { id: '5', url: 'https://picsum.photos/id/14/800/600' }
        ],
        likes: 45,
        comments: 10,
        shares: 2
    },
    {
        id: 3,
        author: {
            name: 'TRẦN THỊ B',
            avatar: 'https://i.pravatar.cc/150?u=a04258114e29026302d',
            action: 'thông báo cuộc họp'
        },
        createdAt: '21/05/2025 14:30',
        title: 'THÔNG BÁO HỌP GIAO BAN THÁNG 6',
        content: `Thông báo đến toàn thể nhân viên về lịch họp giao ban tháng 6.
        
Thời gian: 08:00 Thứ Hai, ngày 02/06/2025.
Địa điểm: Phòng họp A, Lầu 3.
Thành phần tham dự: Ban Giám đốc và các Trưởng/Phó phòng ban.

Đề nghị các phòng ban chuẩn bị báo cáo theo nội dung đã gửi qua email.`,
        images: [],
        likes: 20,
        comments: 2,
        shares: 0
    }
]

export const MOCK_TOPICS = ['Sự kiện công ty', 'Thông báo nhân sự', 'Tin tức nội bộ', 'Hoạt động công đoàn', 'Góc chia sẻ']

export const MOCK_ACTIVITIES = [
    {
        id: 1,
        text: 'Sắp tới là sinh nhật của TRẦN THÀNH ĐẠT và 310 người khác',
        icon: 'calendar'
    }
]

export const MOCK_NOTIFICATIONS = [
    {
        id: 1,
        user: 'ĐỒNG THỊ HIỀN',
        action: 'đã thích',
        target: 'Thông báo: THƯ NGỎ KẾT NỐI...',
        time: 'Thứ 4, 19/11/2025',
        avatar: 'https://i.pravatar.cc/150?u=hien'
    },
    {
        id: 2,
        user: 'ĐÀO NGUYỄN DUY KHANG',
        action: 'đã thích',
        target: 'Thông báo: THƯ NGỎ KẾT NỐI...',
        time: 'Thứ 4, 30/07/2025',
        avatar: 'https://i.pravatar.cc/150?u=khang'
    },
    {
        id: 3,
        user: 'LÊ NGUYỄN MINH TRÍ',
        action: 'đã thích',
        target: 'Thông báo: THƯ NGỎ KẾT NỐI...',
        time: 'Thứ 3, 01/07/2025',
        avatar: 'https://i.pravatar.cc/150?u=tri'
    }
]
