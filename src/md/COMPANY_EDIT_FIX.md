# Fix Company Edit - Hiển thị đúng Tỉnh/Thành phố và Phường/Xã

## Vấn đề

Khi edit company, form không hiển thị đúng tỉnh/thành phố và phường/xã đã chọn trước đó. Giá trị bị reset về `undefined`.

## Nguyên nhân

### 1. **provinceId fallback về 0**

```typescript
// ❌ SAI - Fallback về 0 thay vì undefined
provinceId: company.ward?.localProvinceInfo?.id || 0
```

-   Khi `company.ward?.localProvinceInfo?.id` là `undefined`, fallback về `0`
-   Validation yêu cầu `> 0` nên `0` không hợp lệ
-   Component không nhận được giá trị đúng

### 2. **useEffect reset ward khi form load**

```typescript
// ❌ SAI - Reset ward mỗi khi provinceField.value thay đổi
useEffect(() => {
    if (provinceField.value) {
        wardField.onChange(undefined)
    }
}, [provinceField.value])
```

-   Khi form load data từ API, `provinceField.value` thay đổi từ `undefined` → `1`
-   useEffect chạy và reset `wardField` về `undefined`
-   Mất giá trị ward đã có

## Giải pháp

### 1. **Fix provinceId extraction** (`company-edit/index.tsx`)

**Trước:**

```typescript
provinceId: company.ward?.localProvinceInfo?.id || 0
```

**Sau:**

```typescript
provinceId: company.ward?.localProvinceInfo?.id
```

**Kết quả:**

-   ✅ Nếu có data: `provinceId = 1` (ID thật)
-   ✅ Nếu không có: `provinceId = undefined`
-   ✅ Không có giá trị `0` không hợp lệ

### 2. **Fix useEffect logic** (`cus-location-selector.tsx`)

**Trước:**

```typescript
// Reset ward mỗi khi province thay đổi (kể cả lần đầu load)
useEffect(() => {
    if (provinceField.value) {
        wardField.onChange(undefined)
    }
}, [provinceField.value])
```

**Sau:**

```typescript
// Track initial load và previous value
const isInitialMount = useRef(true)
const previousProvinceId = useRef(provinceField.value)

// Chỉ reset khi user thay đổi province, không reset khi form load
useEffect(() => {
    // Skip on initial mount
    if (isInitialMount.current) {
        isInitialMount.current = false
        previousProvinceId.current = provinceField.value
        return
    }

    // Only reset if province actually changed
    if (previousProvinceId.current !== provinceField.value) {
        wardField.onChange(undefined)
        previousProvinceId.current = provinceField.value
    }
}, [provinceField.value, wardField])
```

**Logic:**

1. **Lần đầu render (form load):**

    - `isInitialMount = true`
    - Skip reset, giữ nguyên `wardId` từ API
    - Set `isInitialMount = false`

2. **Lần sau (user thay đổi province):**
    - `isInitialMount = false`
    - So sánh `previousProvinceId` với `provinceField.value`
    - Nếu khác nhau → Reset ward
    - Update `previousProvinceId`

### 3. **Add useRef import**

```typescript
import { useEffect, useState, useRef } from 'react'
```

## Flow hoạt động

### Scenario 1: Edit company có sẵn data

```
1. API trả về:
   {
     countryId: "VIETNAM",
     ward: {
       localProvinceInfo: { id: 1, name: "Hà Nội" },
       localWardInfo: { id: 123, name: "Cầu Giấy" }
     },
     wardId: 123
   }

2. Transform data:
   {
     countryId: "VIETNAM",
     provinceId: 1,        ← Lấy từ ward.localProvinceInfo.id
     wardId: 123
   }

3. Form load (useEffect lần 1):
   - isInitialMount = true
   - Skip reset ward
   - provinceId: 1 ✓
   - wardId: 123 ✓

4. Component render:
   - Fetch provinces (wardPid=0)
   - Fetch wards (wardPid=1) ← Tự động fetch vì provinceId=1
   - Hiển thị: "Hà Nội" và "Cầu Giấy" ✓

5. User thay đổi province (Hà Nội → TP.HCM):
   - previousProvinceId = 1
   - provinceField.value = 2
   - 1 !== 2 → Reset wardId = undefined ✓
   - Fetch wards mới (wardPid=2)
```

### Scenario 2: Add new company

```
1. Form load:
   {
     provinceId: undefined,
     wardId: undefined
   }

2. useEffect lần 1:
   - isInitialMount = true
   - Skip reset
   - provinceId: undefined ✓
   - wardId: undefined ✓

3. User chọn province:
   - provinceId: 1
   - previousProvinceId = undefined
   - undefined !== 1 → Reset wardId = undefined ✓
   - Fetch wards (wardPid=1)

4. User chọn ward:
   - wardId: 123 ✓
```

## Kết quả

### ✅ Company Edit

-   **Hiển thị đúng** tỉnh/thành phố đã chọn
-   **Hiển thị đúng** phường/xã đã chọn
-   **Không bị reset** khi form load
-   **Vẫn reset** khi user thay đổi tỉnh/thành phố

### ✅ Company Add

-   **Hoạt động bình thường** như trước
-   **Reset ward** khi chọn tỉnh mới
-   **Không ảnh hưởng** đến logic hiện tại

## Files Changed

1. ✅ `src/features/category/company/company-edit/index.tsx`

    - Sửa `provinceId` extraction: Bỏ `|| 0`

2. ✅ `src/components/customs/cus-location-selector.tsx`
    - Thêm `useRef` import
    - Thêm `isInitialMount` và `previousProvinceId` refs
    - Cập nhật useEffect logic để skip initial mount

## Testing

### Test Case 1: Edit company có data

```typescript
// Input từ API
{
  ward: {
    localProvinceInfo: { id: 1 },
    localWardInfo: { id: 123 }
  },
  wardId: 123
}

// Expected
✓ Form hiển thị: "Hà Nội" và "Cầu Giấy"
✓ provinceId = 1
✓ wardId = 123
```

### Test Case 2: Edit rồi thay đổi province

```typescript
// Initial
provinceId: 1, wardId: 123

// User chọn province mới
provinceId: 2

// Expected
✓ wardId reset về undefined
✓ Fetch wards mới của province 2
```

### Test Case 3: Add new company

```typescript
// Initial
provinceId: undefined, wardId: undefined

// Expected
✓ Cả 2 dropdown đều empty
✓ Ward disabled cho đến khi chọn province
```

## Notes

-   TypeScript warnings về password field là pre-existing
-   `isLoadingProvinces` warning có thể ignore (dành cho future use)
-   Component hoạt động với cả add và edit
-   Không ảnh hưởng đến các component khác
