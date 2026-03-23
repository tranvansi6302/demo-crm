import { CR_CUSTOMER_LANG } from './cr-customer-lang'
import { CR_FIELD_LANG } from './cr-field-lang'
import { CR_GROUP_LANG } from './cr-group-lang'
import { CR_SACLE_LANG } from './cr-scale-lang'
import { CR_SOURCE_LANG } from './cr-source-lang'
import { CR_STATUS_LANG } from './cr-status-lang'
import { CR_TYPE_LANG } from './cr-type-lang'

export const LANG_CR_FAKE_DATA = [
    {
        id: 'ERP_CR_CUSTOMER_MANAGE',
        langDescription: '',
        langVN: 'Quản lý khách hàng',
        langEN: 'Customer management'
    },
    ...CR_CUSTOMER_LANG,

    //  COMMON
    {
        id: 'ERP_COMMON_DECLARE',
        langDescription: '',
        langVN: 'Khai báo',
        langEN: 'Declare'
    },
    {
        id: 'ERP_COMMON_STATUS',
        langDescription: '',
        langVN: 'Trạng thái',
        langEN: 'Status'
    },
    {
        id: 'ERP_COMMON_DELETE',
        langDescription: '',
        langVN: 'Xóa',
        langEN: 'Delete'
    },
    {
        id: 'ERP_COMMON_MODIFY',
        langDescription: '',
        langVN: 'Chỉnh sửa',
        langEN: 'Modify'
    },
    {
        id: 'ERP_COMMON_EDIT',
        langDescription: '',
        langVN: 'Sửa',
        langEN: 'Edit'
    },
    {
        id: 'ERP_COMMON_CANCEL',
        langDescription: '',
        langVN: 'Hủy',
        langEN: 'Cancel'
    },
    {
        id: 'ERP_COMMON_CREATE',
        langDescription: '',
        langVN: 'Thêm mới',
        langEN: 'Add new'
    },
    {
        id: 'ERP_COMMON_ACTIVE',
        langDescription: '',
        langVN: 'Hoạt động',
        langEN: 'Active'
    },
    {
        id: 'ERP_COMMON_INACTIVE',
        langDescription: '',
        langVN: 'Ngừng hoạt động',
        langEN: 'Inactive'
    },
    {
        id: 'ERP_COMMON_UPDATE',
        langDescription: '',
        langVN: 'Cập nhật',
        langEN: 'Update'
    },

    {
        id: 'ERP_CR_ACTION_ACTIVE_AGAIN',
        langDescription: '',
        langVN: 'Kích hoạt lại',
        langEN: 'Activate again'
    },
    {
        id: 'ERP_CR_ACTION_WORKING',
        langDescription: '',
        langVN: 'Đang làm việc',
        langEN: 'Working'
    },
    {
        id: 'ERP_CR_ACTION_STOP_WORKING',
        langDescription: '',
        langVN: 'Ngừng làm việc',
        langEN: 'Stopped working'
    },
    {
        id: 'ERP_CR_ACTION_ALL_STATUS',
        langDescription: '',
        langVN: 'Tất cả trạng thái',
        langEN: 'All statuses'
    },

    {
        id: 'ERP_CR_COMMON_SHOW',
        langDescription: '',
        langVN: 'Hiển thị',
        langEN: 'Show'
    },
    {
        id: 'ERP_CR_COMMON_CLEAR_FILTER',
        langDescription: '',
        langVN: 'Xóa bộ lọc',
        langEN: 'Clear filters'
    },
    {
        id: 'ERP_CR_COMMON_SHOW_NEWEST',
        langDescription: '',
        langVN: 'Hiển thị mới nhất',
        langEN: 'Show newest'
    },
    {
        id: 'ERP_CR_COMMON_SHOW_OLDEST',
        langDescription: '',
        langVN: 'Hiển thị cũ nhất',
        langEN: 'Show oldest'
    },
    {
        id: 'ERP_CR_COMMON_PAGE',
        langDescription: '',
        langVN: 'trang',
        langEN: 'page'
    },

    // CUSTOMER STAUTS
    ...CR_STATUS_LANG,

    //  CUSTOMER FIELD
    ...CR_FIELD_LANG,

    // CUSTOMER GROUPS
    ...CR_GROUP_LANG,

    //  CUSTOMER SCALE
    ...CR_SACLE_LANG,

    // CUSTOMER TYPE
    ...CR_TYPE_LANG,

    // SOURCE
    ...CR_SOURCE_LANG
]
