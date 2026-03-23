# Employee Forms - Remove Password & Add Birth Place

## Thay đổi

### 1. Xóa/Ẩn cột Mật khẩu

-   ✅ **Employee Add**: Đã được comment từ trước (không hiển thị)
-   ✅ **Employee Edit**: Đã xóa hoàn toàn input mật khẩu

### 2. Thêm cột "Nơi sinh" (empPlaceOfBirth)

-   ✅ **Employee Add**: Thêm dropdown chọn tỉnh/thành phố
-   ✅ **Employee Edit**: Thêm dropdown chọn tỉnh/thành phố + load data từ API

## Chi tiết thay đổi

### Employee Add (`employee-add/index.tsx`)

#### 1. Thêm Province Query

```typescript
// Fetch provinces for birth place
const { data: provinceOptions } = useQuery({
    queryKey: ['provinces', 0],
    queryFn: () => webLocationApi.getWards(0),
    select: (data) => data.map((item) => ({ value: item.id, label: item.name }))
})
```

#### 2. Thêm Dropdown "Nơi sinh"

```tsx
<section className='mt-3  '>
    <div className='flex gap-3 mt-3 items-start'>
        <div className='w-full'>
            <CustomDropdownInput
                control={control}
                name='empPlaceOfBirth'
                placeholder='Chọn nơi sinh *'
                options={provinceOptions || []}
                errors={errors}
            />
        </div>
    </div>
</section>
```

**Vị trí:** Sau dropdown "Giới tính", trước "Số tài khoản"

### Employee Edit (`employee-edit/index.tsx`)

#### 1. Xóa Password Input

```tsx
// ❌ REMOVED
<section className='mt-3  '>
    <div className='flex gap-3 mt-3 items-start'>
        <CustomInput
            placeholder='Nhập mật khẩu (để trống nếu không đổi)'
            name='password'
            type='password'
            register={register}
            errors={errors}
        />
    </div>
</section>
```

#### 2. Thêm Province Query

```typescript
// Fetch provinces for birth place
const { data: provinceOptions } = useQuery({
    queryKey: ['provinces', 0],
    queryFn: () => webLocationApi.getWards(0),
    select: (data) => data.map((item) => ({ value: item.id, label: item.name }))
})
```

#### 3. Cập nhật Reset Data

```typescript
reset({
    // ... other fields
    empPlaceOfBirth: d.empPlaceOfBirth || undefined // ← THÊM MỚI
    // ... other fields
})
```

#### 4. Thêm Dropdown "Nơi sinh"

```tsx
<section className='mt-3  '>
    <div className='flex gap-3 mt-3 items-start'>
        <div className='w-full'>
            <CustomDropdownInput
                control={control}
                name='empPlaceOfBirth'
                placeholder='Chọn nơi sinh *'
                options={provinceOptions || []}
                errors={errors}
            />
        </div>
    </div>
</section>
```

**Vị trí:** Sau dropdown "Giới tính", trước "Số tài khoản"

## Data Flow

### Employee Add

```
1. User chọn nơi sinh
   ├─ empPlaceOfBirth: undefined → 1 (Hà Nội)

2. Submit form
   ├─ empPlaceOfBirth: 1
   └─ Gửi lên API
```

### Employee Edit

```
1. API trả về
   {
     empPlaceOfBirth: 2,
     empPlaceOfBirthName: {
       id: 2,
       name: "Cao Bằng"
     }
   }

2. Transform data
   empPlaceOfBirth: 2

3. Form hiển thị
   ✓ Dropdown "Nơi sinh": "Cao Bằng" (id: 2)

4. User thay đổi
   empPlaceOfBirth: 2 → 28 (TP.HCM)

5. Submit
   ✓ empPlaceOfBirth: 28
```

## Schema Validation

Field `empPlaceOfBirth` đã có validation trong schema:

```typescript
empPlaceOfBirth: z.number({ message: 'Nơi sinh là bắt buộc' }).min(1, 'Nơi sinh là bắt buộc').optional()
```

**Note:** Hiện tại là `.optional()` - nếu muốn bắt buộc, cần xóa `.optional()`

## UI Layout

### Trước:

```
┌─────────────────────────┐
│ Mã nhân viên            │
├─────────────────────────┤
│ Mật khẩu                │  ← XÓA
├─────────────────────────┤
│ Họ tên                  │
├─────────────────────────┤
│ Ngày sinh               │
├─────────────────────────┤
│ Giới tính               │
├─────────────────────────┤
│ Số tài khoản            │
└─────────────────────────┘
```

### Sau:

```
┌─────────────────────────┐
│ Mã nhân viên            │
├─────────────────────────┤
│ Họ tên                  │
├─────────────────────────┤
│ Ngày sinh               │
├─────────────────────────┤
│ Giới tính               │
├─────────────────────────┤
│ Nơi sinh ▼              │  ← THÊM MỚI
├─────────────────────────┤
│ Số tài khoản            │
└─────────────────────────┘
```

## Province Options

Dropdown "Nơi sinh" sử dụng danh sách tỉnh/thành phố từ API:

```typescript
// API: /define/WebLocalWardV2?wardPid=0
;[
    { id: 1, name: 'Hà Nội' },
    { id: 2, name: 'Cao Bằng' },
    { id: 28, name: 'Thành phố Hồ Chí Minh' }
    // ... 63 tỉnh/thành phố
]
```

**Transform to options:**

```typescript
;[
    { value: 1, label: 'Hà Nội' },
    { value: 2, label: 'Cao Bằng' },
    { value: 28, label: 'Thành phố Hồ Chí Minh' }
    // ...
]
```

## Files Changed

1. ✅ `src/features/hrm/employees/employee-add/index.tsx`

    - Thêm `provinceOptions` query
    - Thêm dropdown "Nơi sinh"

2. ✅ `src/features/hrm/employees/employee-edit/index.tsx`
    - Xóa password input section
    - Thêm `provinceOptions` query
    - Thêm `empPlaceOfBirth` vào reset data
    - Thêm dropdown "Nơi sinh"

## Testing

### Test 1: Employee Add - Chọn nơi sinh

```typescript
// User chọn
empPlaceOfBirth: 1 (Hà Nội)

// Expected
✓ Form value: empPlaceOfBirth = 1
✓ Submit success
```

### Test 2: Employee Edit - Load nơi sinh

```typescript
// API Response
{
  empPlaceOfBirth: 2,
  empPlaceOfBirthName: { name: "Cao Bằng" }
}

// Expected
✓ Dropdown hiển thị: "Cao Bằng"
✓ Form value: empPlaceOfBirth = 2
```

### Test 3: Employee Edit - Thay đổi nơi sinh

```typescript
// Initial
empPlaceOfBirth: 2 (Cao Bằng)

// User chọn mới
empPlaceOfBirth: 28 (TP.HCM)

// Expected
✓ Form value updated: empPlaceOfBirth = 28
✓ Submit với giá trị mới
```

### Test 4: Employee Edit - Không có password

```typescript
// Expected
✓ Không có input mật khẩu
✓ Không gửi password trong request
✓ Form vẫn submit bình thường
```

## Summary

| Aspect                     | Before            | After                   |
| -------------------------- | ----------------- | ----------------------- |
| **Password field**         | ✅ Có (edit)      | ❌ Không có             |
| **Birth place field**      | ❌ Không có       | ✅ Có dropdown          |
| **Birth place data**       | -                 | ✅ Real API (63 tỉnh)   |
| **Birth place searchable** | -                 | ✅ Yes (via dropdown)   |
| **Layout**                 | Password → Gender | Gender → Birth Place ✅ |

**Kết quả:**

-   ✅ Đã xóa cột mật khẩu
-   ✅ Đã thêm cột "Nơi sinh" với dropdown chọn tỉnh/thành phố
-   ✅ Áp dụng cho cả employee-add và employee-edit
