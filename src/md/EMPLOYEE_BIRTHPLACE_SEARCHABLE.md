# Employee Birth Place - Use CustomSearchableDropdown

## Thay đổi

Thay thế `CustomDropdownInput` bằng `CustomSearchableDropdown` cho field "Nơi sinh" (empPlaceOfBirth) để có thể search tỉnh/thành phố.

## Lý do

-   ✅ **Searchable**: User có thể gõ để tìm tỉnh/thành phố
-   ✅ **Better UX**: Không cần scroll qua 63 tỉnh/thành phố
-   ✅ **Faster**: Tìm nhanh hơn bằng cách gõ tên

## Chi tiết thay đổi

### Employee Add (`employee-add/index.tsx`)

**Import:**

```typescript
import { CustomSearchableDropdown } from '~/components/customs/cus-searchable-dropdown'
```

**Trước:**

```tsx
<CustomDropdownInput
    control={control}
    name='empPlaceOfBirth'
    placeholder='Chọn nơi sinh *'
    options={provinceOptions || []}
    errors={errors}
/>
```

**Sau:**

```tsx
<CustomSearchableDropdown
    control={control}
    name='empPlaceOfBirth'
    placeholder='Chọn nơi sinh *'
    searchPlaceholder='Tìm kiếm tỉnh/thành phố...'
    options={provinceOptions || []}
    errors={errors}
/>
```

### Employee Edit (`employee-edit/index.tsx`)

**Import:**

```typescript
import { CustomSearchableDropdown } from '~/components/customs/cus-searchable-dropdown'
```

**Trước:**

```tsx
<CustomDropdownInput
    control={control}
    name='empPlaceOfBirth'
    placeholder='Chọn nơi sinh *'
    options={provinceOptions || []}
    errors={errors}
/>
```

**Sau:**

```tsx
<CustomSearchableDropdown
    control={control}
    name='empPlaceOfBirth'
    placeholder='Chọn nơi sinh *'
    searchPlaceholder='Tìm kiếm tỉnh/thành phố...'
    options={provinceOptions || []}
    errors={errors}
/>
```

## Features

### 1. Search Functionality

```
User gõ: "ha"
→ Hiển thị:
  - Hà Nội
  - Hà Giang
  - Hà Nam
  - Hà Tĩnh
  - Thái Nguyên (Hà Tĩnh)
```

### 2. Debounced Search

-   Search được debounce để tối ưu performance
-   Không gọi API mỗi lần gõ phím

### 3. Clear Search

-   User có thể xóa search và xem lại toàn bộ danh sách
-   Click vào dropdown sẽ focus vào search input

## UI/UX Flow

### Before (CustomDropdownInput):

```
1. Click dropdown
2. Scroll qua 63 tỉnh/thành phố
3. Click chọn
```

### After (CustomSearchableDropdown):

```
1. Click dropdown
2. Gõ "hcm" hoặc "ho chi"
3. Thấy "Thành phố Hồ Chí Minh"
4. Click chọn
```

## Example Usage

### Search Examples:

| User gõ | Kết quả                           |
| ------- | --------------------------------- |
| `"ha"`  | Hà Nội, Hà Giang, Hà Nam, Hà Tĩnh |
| `"hcm"` | Thành phố Hồ Chí Minh             |
| `"sai"` | Sài Gòn (nếu có), ...             |
| `"cao"` | Cao Bằng, Lào Cai (nếu có "cao")  |
| `"bac"` | Bắc Ninh, Bắc Giang, Bắc Kạn      |

### Case Insensitive:

```
"HÀ NỘI" = "hà nội" = "Ha Noi" = "ha noi"
```

## Component Props

```typescript
<CustomSearchableDropdown
    control={control} // React Hook Form control
    name='empPlaceOfBirth' // Field name
    placeholder='Chọn nơi sinh *' // Placeholder khi chưa chọn
    searchPlaceholder='Tìm kiếm tỉnh/thành phố...' // Placeholder trong search input
    options={provinceOptions || []} // Danh sách options
    errors={errors} // Form errors
/>
```

## Comparison

| Feature          | CustomDropdownInput | CustomSearchableDropdown |
| ---------------- | ------------------- | ------------------------ |
| **Search**       | ❌ No               | ✅ Yes                   |
| **Scroll**       | ✅ Yes              | ✅ Yes                   |
| **Debounce**     | -                   | ✅ Yes                   |
| **Clear search** | -                   | ✅ Yes                   |
| **Performance**  | Good                | Better (with search)     |
| **UX**           | OK                  | Excellent                |

## Benefits

### ✅ User Experience

-   Tìm nhanh hơn với 63 tỉnh/thành phố
-   Không cần nhớ vị trí trong danh sách
-   Gõ tên tiếng Việt có dấu hoặc không dấu đều được

### ✅ Performance

-   Debounced search giảm re-render
-   Filter local không cần call API

### ✅ Accessibility

-   Keyboard navigation
-   Focus management
-   Screen reader friendly

## Files Changed

1. ✅ `src/features/hrm/employees/employee-add/index.tsx`

    - Import `CustomSearchableDropdown`
    - Thay `CustomDropdownInput` → `CustomSearchableDropdown`
    - Thêm `searchPlaceholder` prop

2. ✅ `src/features/hrm/employees/employee-edit/index.tsx`
    - Import `CustomSearchableDropdown`
    - Thay `CustomDropdownInput` → `CustomSearchableDropdown`
    - Thêm `searchPlaceholder` prop

## Testing

### Test 1: Search tỉnh/thành phố

```typescript
// User gõ "ha noi"
// Expected
✓ Hiển thị "Hà Nội" trong dropdown
✓ Click chọn → empPlaceOfBirth = 1
```

### Test 2: Search không tìm thấy

```typescript
// User gõ "xyz"
// Expected
✓ Hiển thị "Không có kết quả"
✓ Không có option nào
```

### Test 3: Clear search

```typescript
// User gõ "ha" → xóa
// Expected
✓ Hiển thị lại toàn bộ 63 tỉnh/thành phố
```

### Test 4: Select và submit

```typescript
// User search "bac ninh" → chọn
// Expected
✓ empPlaceOfBirth = 11
✓ Dropdown hiển thị "Bắc Ninh"
✓ Submit success
```

## Summary

| Aspect                 | Before              | After                        |
| ---------------------- | ------------------- | ---------------------------- |
| **Component**          | CustomDropdownInput | CustomSearchableDropdown ✅  |
| **Search**             | ❌                  | ✅                           |
| **Search placeholder** | -                   | "Tìm kiếm tỉnh/thành phố..." |
| **UX**                 | Scroll 63 items     | Search + select ✅           |
| **Speed**              | Slow (scroll)       | Fast (search) ✅             |

**Kết quả:** ✅ User có thể search để tìm tỉnh/thành phố nhanh hơn!
