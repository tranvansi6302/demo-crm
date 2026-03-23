# Cập nhật CustomLocationSelector - Hiển thị 2 dropdown và bắt buộc chọn

## Thay đổi đã thực hiện

### 1. Component CustomLocationSelector (`cus-location-selector.tsx`)

**Thay đổi:**

-   ✅ **Luôn hiển thị cả 2 dropdown** (Tỉnh/Thành phố và Phường/Xã)
-   ✅ **Phường/Xã bị disable** khi chưa chọn Tỉnh/Thành phố
-   ✅ Hiển thị message "Vui lòng chọn tỉnh/thành phố trước" khi disabled

**Trước:**

```tsx
{
    /* Ward Selector - Only show when province is selected */
}
{
    provinceField.value && provinceField.value !== 0 && <div>...</div>
}
```

**Sau:**

```tsx
{/* Ward Selector - Always show but disabled when no province selected */}
<div className='flex items-center gap-3'>
    {isWardDisabled ? (
        <button disabled>Vui lòng chọn tỉnh/thành phố trước</button>
    ) : (
        <CustomSearchableDropdown ... />
    )}
</div>
```

### 2. Schema Validation (`company.schema.ts`)

**Thêm validation:**

-   ✅ `provinceId`: Bắt buộc, phải > 0
-   ✅ `wardId`: Bắt buộc, phải > 0 (đã có, cập nhật message)

```typescript
provinceId: z.number().min(1, 'Vui lòng chọn tỉnh/thành phố.'),
wardId: z.number().min(1, 'Vui lòng chọn phường/xã.'),
```

### 3. Type Definitions (`company.type.ts`)

**Thêm field:**

```typescript
export interface CompanyFormReqType {
    // ... existing fields
    provinceId: number // ← THÊM MỚI
    wardId: number
    // ...
}
```

### 4. Company Add Form (`company-add/index.tsx`)

**Cập nhật:**

-   ✅ Xóa `wardId: 1` khỏi defaultValues (để validation hoạt động)
-   ✅ Đặt `provinceRequired={true}` và `wardRequired={true}`
-   ✅ Thêm dấu `*` vào placeholder

```tsx
<CustomLocationSelector
    control={control}
    provinceFieldName='provinceId'
    wardFieldName='wardId'
    provinceLabel='Tỉnh/Thành phố'
    wardLabel='Phường/Xã'
    provincePlaceholder='Chọn tỉnh/thành phố *'
    wardPlaceholder='Chọn phường/xã *'
    provinceRequired={true}
    wardRequired={true}
    errors={errors}
/>
```

### 5. Company Edit Form (`company-edit/index.tsx`)

**Cập nhật:**

-   ✅ Thêm `provinceId` vào `transformCompanyToFormData`
-   ✅ Extract provinceId từ `company.ward.localProvinceInfo.id`
-   ✅ Xóa `wardId: 1` khỏi defaultValues
-   ✅ Đặt `provinceRequired={true}` và `wardRequired={true}`

```typescript
const transformCompanyToFormData = (company: CompanyResType): CompanyFormReqType => {
    return {
        // ...
        provinceId: company.ward?.localProvinceInfo?.id || 0,
        wardId: company.wardId
        // ...
    }
}
```

## Kết quả

### UX Flow:

1. **Khi mở form:**

    - Dropdown Tỉnh/Thành phố: ✅ Enabled, có thể search và chọn
    - Dropdown Phường/Xã: ⚠️ Disabled với message "Vui lòng chọn tỉnh/thành phố trước"

2. **Sau khi chọn Tỉnh/Thành phố:**

    - Dropdown Phường/Xã: ✅ Enabled, load danh sách phường/xã của tỉnh đã chọn
    - User có thể search và chọn phường/xã

3. **Khi submit form:**
    - Nếu chưa chọn Tỉnh/Thành phố: ❌ Hiển thị lỗi "Vui lòng chọn tỉnh/thành phố."
    - Nếu chưa chọn Phường/Xã: ❌ Hiển thị lỗi "Vui lòng chọn phường/xã."
    - Nếu đã chọn đủ: ✅ Submit thành công

### Validation:

-   ✅ `provinceId` và `wardId` đều bắt buộc phải chọn
-   ✅ Label có dấu `*` để đánh dấu required
-   ✅ Error message hiển thị bằng tiếng Việt
-   ✅ Không thể submit form nếu thiếu thông tin

## Visual State

```
┌─────────────────────────────────────────┐
│ Tỉnh/Thành phố *                        │
│ [Chọn tỉnh/thành phố *        ▼]       │  ← Enabled
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Phường/Xã *                             │
│ [Vui lòng chọn tỉnh/thành phố trước]   │  ← Disabled (grayed out)
└─────────────────────────────────────────┘

        ↓ Sau khi chọn tỉnh

┌─────────────────────────────────────────┐
│ Tỉnh/Thành phố *                        │
│ [Thành phố Hà Nội             ▼]       │  ← Selected
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Phường/Xã *                             │
│ [Chọn phường/xã *             ▼]       │  ← Enabled
└─────────────────────────────────────────┘
```

## Notes

-   TypeScript lint warnings về password field là pre-existing và không liên quan đến thay đổi này
-   Component hoạt động tốt với cả company-add và company-edit
-   Data được cache 5 phút để tối ưu performance
