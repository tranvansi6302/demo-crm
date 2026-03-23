# User List - Soft Delete (Disable) Implementation

## Thay đổi

Thay đổi chức năng "Xóa" người dùng từ **hard delete** sang **soft delete** (vô hiệu hóa) bằng cách gọi API `/hrm/Employee/Disabled/{id}`.

## Lý do

-   ✅ **Bảo toàn dữ liệu**: Không xóa vĩnh viễn người dùng khỏi database
-   ✅ **Có thể khôi phục**: Người dùng có thể được kích hoạt lại sau này
-   ✅ **An toàn hơn**: Tránh mất dữ liệu quan trọng do nhầm lẫn
-   ✅ **Audit trail**: Giữ lại lịch sử người dùng

## Chi tiết thay đổi

### 1. Employee API (`employee.api.ts`)

**Thêm API endpoint mới:**

```typescript
disabled: (id: number) => http.put<SuccessResponseAction>(`/hrm/Employee/Disabled/${id}`)
```

**API endpoints:**

-   ❌ **Hard Delete**: `DELETE /hrm/Employee/{id}` - Xóa vĩnh viễn
-   ✅ **Soft Delete**: `PUT /hrm/Employee/Disabled/{id}` - Vô hiệu hóa

### 2. User List (`user-list/index.tsx`)

#### A. Mutation Update

**Trước:**

```typescript
const deleteEmployeeMutation = useMutation({
    mutationFn: (id: number) => employeeApi.delete(id),
    onSuccess: () => {
        toastSuccess({
            keyLang: 'Xóa nhân viên thành công'
        })
        // ...
    },
    onError: () => {
        toastError({
            keyLang: 'Xóa nhân viên thất bại'
        })
    }
})
```

**Sau:**

```typescript
const deleteEmployeeMutation = useMutation({
    mutationFn: (id: number) => employeeApi.disabled(id),
    onSuccess: () => {
        toastSuccess({
            keyLang: 'Vô hiệu hóa người dùng thành công'
        })
        // ...
    },
    onError: () => {
        toastError({
            keyLang: 'Vô hiệu hóa người dùng thất bại'
        })
    }
})
```

#### B. Dialog Messages Update

**Trước:**

```tsx
<CustomAlertDialogTitle>Xác nhận xóa</CustomAlertDialogTitle>
<CustomAlertDialogDescription>
    Bạn có chắc chắn muốn xóa nhân viên{' '}
    <span className='font-semibold text-foreground'>
        {selectedEmployee?.name} - {selectedEmployee?.code}
    </span>
    ? Hành động này không thể hoàn tác.
</CustomAlertDialogDescription>
```

**Sau:**

```tsx
<CustomAlertDialogTitle>Xác nhận vô hiệu hóa</CustomAlertDialogTitle>
<CustomAlertDialogDescription>
    Bạn có chắc chắn muốn vô hiệu hóa người dùng{' '}
    <span className='font-semibold text-foreground'>
        {selectedEmployee?.name} - {selectedEmployee?.code}
    </span>
    ? Người dùng sẽ không thể đăng nhập vào hệ thống.
</CustomAlertDialogDescription>
```

**Button text:**

```tsx
// Trước
{
    deleteEmployeeMutation.isPending ? 'Đang xóa...' : 'Xóa'
}

// Sau
{
    deleteEmployeeMutation.isPending ? 'Đang vô hiệu hóa...' : 'Vô hiệu hóa'
}
```

## API Flow

### Hard Delete (Cũ)

```
User click "Xóa"
    ↓
Confirm dialog
    ↓
DELETE /hrm/Employee/{id}
    ↓
Employee bị xóa vĩnh viễn khỏi database
    ↓
Không thể khôi phục
```

### Soft Delete (Mới)

```
User click "Xóa" (icon vẫn giữ nguyên)
    ↓
Confirm dialog: "Xác nhận vô hiệu hóa"
    ↓
PUT /hrm/Employee/Disabled/{id}
    ↓
Employee.isActived = 0 (hoặc tương tự)
    ↓
Người dùng không thể đăng nhập
    ↓
Có thể kích hoạt lại sau này
```

## Database Impact

### Hard Delete (Cũ)

```sql
DELETE FROM Employee WHERE id = {id}
```

-   ❌ Dữ liệu bị xóa vĩnh viễn
-   ❌ Mất lịch sử
-   ❌ Không thể khôi phục

### Soft Delete (Mới)

```sql
UPDATE Employee SET isActived = 0 WHERE id = {id}
```

-   ✅ Dữ liệu vẫn còn
-   ✅ Giữ lịch sử
-   ✅ Có thể kích hoạt lại

## User Experience

### Trước:

```
1. User click nút "Xóa" (Trash icon)
2. Dialog: "Xác nhận xóa"
3. Message: "Hành động này không thể hoàn tác"
4. Button: "Xóa"
5. Toast: "Xóa nhân viên thành công"
6. → Nhân viên biến mất vĩnh viễn
```

### Sau:

```
1. User click nút "Xóa" (Trash icon - giữ nguyên)
2. Dialog: "Xác nhận vô hiệu hóa"
3. Message: "Người dùng sẽ không thể đăng nhập vào hệ thống"
4. Button: "Vô hiệu hóa"
5. Toast: "Vô hiệu hóa người dùng thành công"
6. → Nhân viên vẫn trong database nhưng không active
```

## Messages Summary

| Context                | Old                                | New                                 |
| ---------------------- | ---------------------------------- | ----------------------------------- |
| **Dialog Title**       | "Xác nhận xóa"                     | "Xác nhận vô hiệu hóa"              |
| **Dialog Description** | "muốn xóa nhân viên"               | "muốn vô hiệu hóa người dùng"       |
| **Warning**            | "Hành động này không thể hoàn tác" | "Người dùng sẽ không thể đăng nhập" |
| **Button**             | "Xóa"                              | "Vô hiệu hóa"                       |
| **Loading**            | "Đang xóa..."                      | "Đang vô hiệu hóa..."               |
| **Success Toast**      | "Xóa nhân viên thành công"         | "Vô hiệu hóa người dùng thành công" |
| **Error Toast**        | "Xóa nhân viên thất bại"           | "Vô hiệu hóa người dùng thất bại"   |

## Benefits

### ✅ Data Safety

-   Không mất dữ liệu vĩnh viễn
-   Có thể khôi phục nếu cần
-   Giữ lại audit trail

### ✅ Business Logic

-   Người dùng bị vô hiệu hóa không thể login
-   Admin có thể kích hoạt lại sau
-   Dữ liệu liên quan vẫn còn (reports, history, etc.)

### ✅ Compliance

-   Tuân thủ quy định về lưu trữ dữ liệu
-   Có thể audit được
-   Đáp ứng yêu cầu pháp lý

## Future Enhancements

### 1. Activate User

Thêm chức năng kích hoạt lại người dùng:

```typescript
activate: (id: number) => http.put<SuccessResponseAction>(`/hrm/Employee/Activate/${id}`)
```

### 2. Filter by Status

Thêm filter để xem người dùng đã vô hiệu hóa:

```typescript
// Query params
isActived: 0 // Xem người dùng đã vô hiệu hóa
isActived: 1 // Xem người dùng đang hoạt động
```

### 3. Bulk Disable

Cho phép vô hiệu hóa nhiều người dùng cùng lúc:

```typescript
disableMultiple: (ids: number[]) => http.put<SuccessResponseAction>(`/hrm/Employee/DisableMultiple`, { ids })
```

## Files Changed

1. ✅ `src/features/hrm/employees/employee.api.ts`

    - Thêm `disabled` API endpoint

2. ✅ `src/features/users/user-list/index.tsx`
    - Cập nhật `deleteEmployeeMutation` để dùng `employeeApi.disabled`
    - Cập nhật toast messages
    - Cập nhật dialog title và description
    - Cập nhật button text

## Testing

### Test 1: Disable user

```typescript
// Action
User click "Xóa" → Confirm "Vô hiệu hóa"

// Expected
✓ API call: PUT /hrm/Employee/Disabled/{id}
✓ Toast: "Vô hiệu hóa người dùng thành công"
✓ User list refresh
✓ User không còn trong danh sách (nếu filter isActived=1)
```

### Test 2: Disabled user cannot login

```typescript
// Action
Disabled user cố gắng đăng nhập

// Expected
✓ Login failed
✓ Message: "Tài khoản đã bị vô hiệu hóa"
```

### Test 3: Error handling

```typescript
// Action
API error khi disable

// Expected
✓ Toast: "Vô hiệu hóa người dùng thất bại"
✓ Dialog vẫn mở
✓ User vẫn trong danh sách
```

## Summary

| Aspect           | Before                    | After                              |
| ---------------- | ------------------------- | ---------------------------------- |
| **API Endpoint** | DELETE /hrm/Employee/{id} | PUT /hrm/Employee/Disabled/{id} ✅ |
| **Action**       | Hard delete               | Soft delete ✅                     |
| **Data**         | Xóa vĩnh viễn             | Giữ lại ✅                         |
| **Recoverable**  | ❌ No                     | ✅ Yes                             |
| **Dialog title** | "Xác nhận xóa"            | "Xác nhận vô hiệu hóa" ✅          |
| **Warning**      | "Không thể hoàn tác"      | "Không thể đăng nhập" ✅           |

**Kết quả:** ✅ User list bây giờ sử dụng soft delete (disable) thay vì hard delete!
