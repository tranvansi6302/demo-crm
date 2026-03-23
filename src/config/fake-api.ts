import { CATE_DEPARTMENT_LANG } from "./lang/cate/cate-department"
import { ERP_ANALYSIS_METHOD_LANG } from "./lang/cate/cate-method"
import { ERP_POSITION_LANG } from "./lang/cate/cate-postion"
import { ERP_UNIT_LANG } from "./lang/cate/cate-unit"
import { LANG_CPN_FAKE_DATA } from "./lang/company/fake-company-lang"
import { LANG_CR_FAKE_DATA } from "./lang/fake-customer-lang"
import { LANG_HR_FAKE_DATA } from "./lang/hrm/fake-hrm-lang"

export interface LangType {
    id: string
    langDescription: string
    langVN: string
    langEN: string
}

export const fakeGetLanguages = (): Promise<LangType[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                {
                    id: 'ERP_LOADING_TX',
                    langDescription: '',
                    langVN: 'Đang tải...',
                    langEN: 'Loading...'
                },
                {
                    id: 'ERP_LOGOUT_BTN',
                    langDescription: '',
                    langVN: 'Đăng xuất',
                    langEN: 'Logout'
                },
                {
                    id: 'ERP_ACCOUNT_BTN',
                    langDescription: '',
                    langVN: 'Tài khoản',
                    langEN: 'Account'
                },
                {
                    id: 'ERP_LOG_TITLE',
                    langDescription: '',
                    langVN: 'Đăng nhập',
                    langEN: 'Login'
                },
                {
                    id: 'ERP_LOG_SUMMARY_TX',
                    langDescription: '',
                    langVN: 'Nhập tài khoản và mật khẩu bên dưới để đăng nhập vào tài khoản của bạn',
                    langEN: 'Enter your account and password below to log into your account'
                },
                {
                    id: 'ERP_LOG_FO_EMCODE_LAB',
                    langDescription: '',
                    langVN: 'Tài khoản',
                    langEN: 'Account'
                },
                {
                    id: 'ERP_LOG_FO_PASS_LB',
                    langDescription: '',
                    langVN: 'Mật khẩu',
                    langEN: 'Password'
                },
                // Placeholder
                {
                    id: 'ERP_LOG_FO_EMCODE_PL',
                    langDescription: '',
                    langVN: 'Nhập tài khoản',
                    langEN: 'Enter account'
                },
                {
                    id: 'ERP_LOG_FO_PASS_PL',
                    langDescription: '',
                    langVN: 'Nhập mật khẩu',
                    langEN: 'Enter password'
                },
                {
                    id: 'ERP_LOG_EMCODE_RQ_VA',
                    langDescription: '',
                    langVN: 'Vui lòng nhập tài khoản',
                    langEN: 'Please enter your account'
                },
                {
                    id: 'ERP_LOG_PASS_RQ_VA',
                    langDescription: '',
                    langVN: 'Vui lòng nhập mật khẩu',
                    langEN: 'Please enter your password'
                },
                {
                    id: 'ERP_LOG_PASS_MIN_VA',
                    langDescription: '',
                    langVN: 'Mật khẩu phải có ít nhất 3 ký tự',
                    langEN: 'Password must be at least 3 characters'
                },
                {
                    id: 'ERP_LOG_BTN',
                    langDescription: '',
                    langVN: 'Đăng nhập',
                    langEN: 'Login'
                },
                {
                    id: 'ERP_LOG_LOADING_BTN',
                    langDescription: '',
                    langVN: 'Đang đăng nhập...',
                    langEN: 'Logging in...'
                },
                //  By clicking sign in, you agree to our
                {
                    id: 'ERP_LOG_AGREE_TX',
                    langDescription: '',
                    langVN: 'Bằng việc nhấn đăng nhập, bạn đồng ý với điều khoản của chúng tôi',
                    langEN: 'By clicking sign in, you agree to our'
                },
                {
                    id: 'ERP_LOG_AND_TX',
                    langDescription: '',
                    langVN: 'và',
                    langEN: 'and'
                },
                {
                    id: 'ERP_LOG_TERN_LINK',
                    langDescription: '',
                    langVN: 'Điều khoản',
                    langEN: 'Terms of Service'
                },
                {
                    id: 'ERP_LOG_POLICY_LINK',
                    langDescription: '',
                    langVN: 'Chính sách bảo mật',
                    langEN: 'Privacy Policy'
                },
                {
                    id: 'ERP_HEADER_SEARCH_PL',
                    langDescription: '',
                    langVN: 'Tìm kiếm',
                    langEN: 'Search'
                },
                {
                    id: 'ERP_LANG_VI',
                    langDescription: '',
                    langVN: 'Tiếng Việt',
                    langEN: 'Vietnamese'
                },
                {
                    id: 'ERP_LANG_EN',
                    langDescription: '',
                    langVN: 'Tiếng Anh',
                    langEN: 'English'
                },
                {
                    id: 'ERP_DIA_DELETE_ITEM_TE',
                    langDescription: '',
                    langVN: 'Xóa mục này',
                    langEN: 'Delete this item'
                },
                {
                    id: 'ERP_DIA_DELETE_TE',
                    langDescription: '',
                    langVN: 'Bạn có chắc chắn muốn xóa mục này?',
                    langEN: 'Are you sure you want to delete this item?'
                },
                {
                    id: 'ERP_DIA_DELETE_DESC_TX',
                    langDescription: '',
                    langVN: 'Bạn có chắc chắn muốn xóa mục này?',
                    langEN: 'Are you sure you want to delete this item?'
                },
                {
                    id: 'ERP_DIA_DELETE_BTN',
                    langDescription: '',
                    langVN: 'Xóa mục này',
                    langEN: 'Delete this item'
                },
                {
                    id: 'ERP_DIA_CANCEL_BTN',
                    langDescription: '',
                    langVN: 'Hủy',
                    langEN: 'Cancel'
                },
                {
                    id: 'ERP_DIA_LOGOUT_TITLE',
                    langDescription: '',
                    langVN: 'Đăng xuất',
                    langEN: 'Logout'
                },
                {
                    id: 'ERP_DIA_LOGOUT_DESC_TX',
                    langDescription: '',
                    langVN: 'Bạn có chắc chắn muốn đăng xuất?',
                    langEN: 'Are you sure you want to logout?'
                },
                {
                    id: 'ERP_DIA_LOGOUT_BTN',
                    langDescription: '',
                    langVN: 'Đăng xuất',
                    langEN: 'Logout'
                },
                {
                    id: 'ERP_DIA_LOGOUT_CANCEL_BTN',
                    langDescription: '',
                    langVN: 'Hủy',
                    langEN: 'Cancel'
                },
                {
                    id: 'ERP_LOGIN_SUCCESS_TOAST',
                    langDescription: '',
                    langVN: 'Đăng nhập thành công',
                    langEN: 'Login successfully'
                },
                {
                    id: 'ERP_LOGOUT_BTN_SUCCESS_TOAST',
                    langDescription: '',
                    langVN: 'Đăng xuất thành công',
                    langEN: 'Logout successfully'
                },
                // An error occurred
                {
                    id: 'ERP_ERROR_AN_ERROR_OCCURRED',
                    langDescription: '',
                    langVN: 'Đã có lỗi xảy ra',
                    langEN: 'An error occurred'
                },
                {
                    id: 'ERP_LOG_FORGOT_PASS_TE',
                    langDescription: '',
                    langVN: 'Quên mật khẩu',
                    langEN: 'Forgot password'
                },
                {
                    id: 'ERP_DIA_SAVE_BTN',
                    langDescription: '',
                    langVN: 'Lưu',
                    langEN: 'Save'
                },
                {
                    id: 'ERP_DIA_ADD_BTN',
                    langDescription: '',
                    langVN: 'Thêm mới',
                    langEN: 'Add new'
                },
                {
                    id: 'ERP_DIA_LOADDING_BTN',
                    langDescription: '',
                    langVN: 'Đang xử lý...',
                    langEN: 'Loading...'
                },

                {
                    id: 'ERP_COMMON_VIEW_DETAIL',
                    langDescription: '',
                    langVN: 'Xem chi tiết',
                    langEN: 'View details'
                },


                {
                    id: 'ERP_DIA_CONFIRM_DELETE_TITLE',
                    langDescription: '',
                    langVN: 'Xác nhận xóa',
                    langEN: 'Delete confirmation'
                },
                {
                    id: 'ERP_DIA_CONFIRM_DELETE',
                    langDescription: '',
                    langVN: 'Bạn có chắc chắn muốn xóa mục',
                    langEN: 'Are you sure you want to delete this item'
                },
                {
                    id: 'ERP_DIA_CANNOT_UNDO',
                    langDescription: '',
                    langVN: 'Hành động này không thể hoàn tác.',
                    langEN: 'This action cannot be undone.'
                },

                {
                    id: 'ERP_DIA_CONFIRM_REACTIVE_TITLE',
                    langDescription: '',
                    langVN: 'Xác nhận kích hoạt lại khách hàng',
                    langEN: 'Confirm reactivating customer'
                },
                {
                    id: 'ERP_DIA_CONFIRM_REACTIVE_CONTENT',
                    langDescription: '',
                    langVN: 'Bạn có chắc chắn muốn kích hoạt lại khách hàng',
                    langEN: 'Are you sure you want to reactivate this customer'
                },
                {
                    id: 'ERP_DIA_CONFIRM_REACTIVE_NOTE',
                    langDescription: '',
                    langVN: 'Khách hàng sẽ có thể hoạt động trở lại trong hệ thống.',
                    langEN: 'The customer will be able to operate again in the system.'
                },

                {
                    id: 'ERP_DIA_CONFIRM_DEACTIVATE_TITLE',
                    langDescription: '',
                    langVN: 'Xác nhận vô hiệu hóa khách hàng',
                    langEN: 'Confirm deactivating customer'
                },
                {
                    id: 'ERP_DIA_DEACTIVATE_BTN',
                    langDescription: '',
                    langVN: 'Vô hiệu hóa',
                    langEN: 'Deactivate'
                },
                {
                    id: 'ERP_DIA_ACTIVATING_LOADING',
                    langDescription: '',
                    langVN: 'Đang kích hoạt...',
                    langEN: 'Activating...'
                },
                {
                    id: 'ERP_DIA_DEACTIVATING_LOADING',
                    langDescription: '',
                    langVN: 'Đang vô hiệu hóa...',
                    langEN: 'Deactivating...'
                },
                {
                    id: 'ERP_DIA_CONFIRM_STOP_WORKING',
                    langDescription: '',
                    langVN: 'Bạn có chắc chắn muốn ngừng làm việc với khách hàng',
                    langEN: 'Are you sure you want to stop working with this customer'
                },
                {
                    id: 'ERP_DIA_ACTION',
                    langDescription: '',
                    langVN: 'Thao tác',
                    langEN: 'Action'
                },

                {
                    id: 'ERP_COMMON_UPLOAD_ACCEPT',
                    langDescription: '',
                    langVN: 'Chỉ chấp nhận file ảnh có định dạng png, jpg, jpeg (tối đa 1MB)',
                    langEN: 'Only accept image files in png, jpg, jpeg format (max 1MB)'
                },
                {
                    id: 'ERP_COMMON_UPLOAD_BUTTON',
                    langDescription: '',
                    langVN: 'Tải lên hình ảnh',
                    langEN: 'Upload image'
                },
                {
                    id: 'ERP_CHANGE_PERSONAL_INFO',
                    langDescription: '',
                    langVN: 'Thay đổi thông tin cá nhân',
                    langEN: 'Update personal information'
                },
                {
                    id: 'ERP_DES',
                    langDescription: '',
                    langVN: 'Mô tả',
                    langEN: 'Description'
                },


                // CUSTOMER

                {
                    id: 'ERP_SEND_EMAIL_SOCIAL_POST',
                    langDescription: 'Chào bạn, hệ thống có bài viết mới: {{POST_TITLE}}. Vui lòng truy cập để xem chi tiết.',
                    langVN: '[Thông báo] Có bài viết mới từ Truyền thông nội bộ',
                    langEN: '[Notification] New social post'
                },
                ...LANG_CR_FAKE_DATA,
                ...LANG_HR_FAKE_DATA,
                ...LANG_CPN_FAKE_DATA,
                ...CATE_DEPARTMENT_LANG,
                ...ERP_POSITION_LANG,
                ...ERP_UNIT_LANG,
                ...ERP_ANALYSIS_METHOD_LANG
            ])
        }, 500) // delay 500ms
    })
}
