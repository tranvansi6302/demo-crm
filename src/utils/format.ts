// /
//     * Formats a Unix timestamp into a string with the format "mon day at h:mm am/pm"
//         * All text is in lowercase.
//  *
//  * @param { number } timestamp The Unix timestamp in seconds.
//  * @returns { string } The formatted date and time string.
//  */

export const formatTimestampToShortDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000)
    const monthNames = [
        // Tiếng việt
        'thg 1',
        'thg 2',
        'thg 3',
        'thg 4',
        'thg 5',
        'thg 6',
        'thg 7',
        'thg 8',
        'thg 9',
        'thg 10',
        'thg 11',
        'thg 12',
        'may',
        'thg 6',
        'thg 7',
        'thg 8',
        'thg 9',
        'thg 10',
        'thg 11',
        'thg 12'
    ]
    const month = monthNames[date.getMonth()]
    const day = date.getDate()
    let hours = date.getHours()
    const minutes = date.getMinutes()
    const ampm = hours >= 12 ? 'pm' : 'am'

    hours = hours % 12
    hours = hours ? hours : 12 // The hour '0' should be '12'
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes

    return `${month} ${day} at ${hours}:${formattedMinutes} ${ampm}`
}

export const formatTimeAgo = (timestamp: number) => {
    const now = Date.now()
    const seconds = Math.floor((now - timestamp * 1000) / 1000)

    // Time intervals in seconds
    const minute = 60
    const hour = minute * 60
    const day = hour * 24
    const week = day * 7
    const month = day * 30
    const year = day * 365

    if (seconds < minute) {
        return 'Vừa xong'
    } else if (seconds < hour) {
        const minutes = Math.floor(seconds / minute)
        return `${minutes} phút${minutes > 1 ? '' : ''} trước`
    } else if (seconds < day) {
        const hours = Math.floor(seconds / hour)
        return `${hours} giờ${hours > 1 ? '' : ''} trước`
    } else if (seconds < week) {
        const days = Math.floor(seconds / day)
        return `${days} ngày${days > 1 ? '' : ''} trước`
    } else if (seconds < month) {
        const weeks = Math.floor(seconds / week)
        return `${weeks} tuần${weeks > 1 ? '' : ''} trước`
    } else if (seconds < year) {
        const months = Math.floor(seconds / month)
        return `${months} tháng${months > 1 ? '' : ''} trước`
    } else {
        const years = Math.floor(seconds / year)
        return `${years} năm${years > 1 ? '' : ''} trước`
    }
}

export const getRemainingTime = (endDate: number): string => {
    const now = Date.now()
    const end = endDate < 1e12 ? endDate * 1000 : endDate
    const diff = end - now

    if (diff <= 0) return 'hết hạn'

    const days = diff / (1000 * 60 * 60 * 24)
    if (days >= 1) {
        return `${Math.floor(days)} ngày${Math.floor(days) > 1 ? '' : ''} còn lại`
    }

    const hours = diff / (1000 * 60 * 60)
    return `${Math.ceil(hours)} giờ${Math.ceil(hours) > 1 ? '' : ''} còn lại`
}

export const formatDate = (timestamp: number, includeTime: boolean = false) => {
    const date = new Date(timestamp * 1000);

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    // Nếu includeTime là true, thêm giờ, phút và giây vào kết quả
    if (includeTime) {
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`; // Trả về dạng 01/01/2002 14:30:45
    }

    // Nếu không, chỉ trả về ngày
    return `${day}/${month}/${year}`; // Trả về dạng 01/01/2002
}


export const toTitleCase = (str: string) => {
    return str
        .toLowerCase()
        .split(' ')
        .filter(Boolean)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

export const mapIsActivedParam = (value: string | null): 0 | 1 | 2 | undefined => {
    if (value === 'all') return undefined
    if (value === 'false') return 0
    if (value === 'delete') return 2
    return 1 // default + 'true'
}

export const mapIsActivedParamContract = (value: string | null): 0 | 1 | 2 | undefined => {
    if (value === 'all') return undefined
    if (value === 'false') return 2
    return 1 // default + 'true'
}


export const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    })
        .format(amount)
        .replace("₫", "đ");
};


export const formatCurrencyInput = (value: string | number) => {
    if (!value) return ''
    const number = value.toString().replace(/\D/g, '')
    return number.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export const parseCurrency = (value: string) => {
    return value.replace(/\./g, '')
}