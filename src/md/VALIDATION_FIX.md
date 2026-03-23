# Fix Validation - Complete Solution

## Tổng quan các lỗi đã fix

### 1. ❌ Invalid input: expected number, received undefined

-   **Fields:** `provinceId`, `wardId`
-   **Nguyên nhân:** Schema yêu cầu `number` nhưng nhận `undefined`

### 2. ❌ Invalid input: expected string, received undefined

-   **Field:** `countryId`
-   **Nguyên nhân:** Schema yêu cầu `string` nhưng nhận `undefined`

## Giải pháp áp dụng

### Schema Validation (`company.schema.ts`)

```typescript
import { z } from 'zod'

export const companySchema = () =>
    z.object({
        // ... other fields

        // ✅ FIX: countryId - Cho phép undefined, validate khi submit
        countryId: z.union([z.string(), z.undefined()]).refine((val) => val !== undefined && /^[A-Z_]+$/.test(val), {
            message: 'Vui lòng chọn quốc gia.'
        }),

        // ✅ FIX: provinceId - Cho phép undefined, validate khi submit
        provinceId: z.union([z.number(), z.undefined()]).refine((val) => val !== undefined && val > 0, {
            message: 'Vui lòng chọn tỉnh/thành phố.'
        }),

        // ✅ FIX: wardId - Cho phép undefined, validate khi submit
        wardId: z.union([z.number(), z.undefined()]).refine((val) => val !== undefined && val > 0, {
            message: 'Vui lòng chọn phường/xã.'
        })

        // ... other fields
    })
```

### Type Definition (`company.type.ts`)

```typescript
export interface CompanyFormReqType {
    // ... other fields

    countryId?: string // ✅ Thêm ? để cho phép undefined
    provinceId?: number // ✅ Thêm ? để cho phép undefined
    wardId?: number // ✅ Thêm ? để cho phép undefined

    // ... other fields
}
```

## Chi tiết từng field

### 1. countryId (Quốc gia)

**Validation:**

```typescript
z.union([z.string(), z.undefined()]).refine((val) => val !== undefined && /^[A-Z_]+$/.test(val), {
    message: 'Vui lòng chọn quốc gia.'
})
```

**Kiểm tra:**

-   ✅ Giá trị không phải `undefined` (đã chọn)
-   ✅ Giá trị match pattern `[A-Z_]+` (format VIETNAM, USA, etc.)
-   ✅ Error message: "Vui lòng chọn quốc gia."

**Type:**

```typescript
countryId?: string  // string | undefined
```

### 2. provinceId (Tỉnh/Thành phố)

**Validation:**

```typescript
z.union([z.number(), z.undefined()]).refine((val) => val !== undefined && val > 0, {
    message: 'Vui lòng chọn tỉnh/thành phố.'
})
```

**Kiểm tra:**

-   ✅ Giá trị không phải `undefined` (đã chọn)
-   ✅ Giá trị > 0 (ID hợp lệ)
-   ✅ Error message: "Vui lòng chọn tỉnh/thành phố."

**Type:**

```typescript
provinceId?: number  // number | undefined
```

### 3. wardId (Phường/Xã)

**Validation:**

```typescript
z.union([z.number(), z.undefined()]).refine((val) => val !== undefined && val > 0, {
    message: 'Vui lòng chọn phường/xã.'
})
```

**Kiểm tra:**

-   ✅ Giá trị không phải `undefined` (đã chọn)
-   ✅ Giá trị > 0 (ID hợp lệ)
-   ✅ Error message: "Vui lòng chọn phường/xã."

**Type:**

```typescript
wardId?: number  // number | undefined
```

## Test Cases

### Test 1: Submit form trống

```typescript
// Input
{
    countryId: undefined,
    provinceId: undefined,
    wardId: undefined
}

// Expected Errors
❌ "Vui lòng chọn quốc gia."
❌ "Vui lòng chọn tỉnh/thành phố."
❌ "Vui lòng chọn phường/xã."
```

### Test 2: Chỉ chọn quốc gia

```typescript
// Input
{
    countryId: "VIETNAM",
    provinceId: undefined,
    wardId: undefined
}

// Expected Errors
✓ countryId valid
❌ "Vui lòng chọn tỉnh/thành phố."
❌ "Vui lòng chọn phường/xã."
```

### Test 3: Chọn quốc gia + tỉnh

```typescript
// Input
{
    countryId: "VIETNAM",
    provinceId: 1,
    wardId: undefined
}

// Expected Errors
✓ countryId valid
✓ provinceId valid
❌ "Vui lòng chọn phường/xã."
```

### Test 4: Chọn đầy đủ

```typescript
// Input
{
    countryId: "VIETNAM",
    provinceId: 1,
    wardId: 123
}

// Expected
✓ All valid
✓ Submit success
```

## Flow hoạt động

```
1. Form render (Initial state)
   ├─ countryId: undefined
   ├─ provinceId: undefined
   └─ wardId: undefined

2. User chọn quốc gia
   ├─ countryId: "VIETNAM" ✓
   ├─ provinceId: undefined
   └─ wardId: undefined

3. User chọn tỉnh
   ├─ countryId: "VIETNAM" ✓
   ├─ provinceId: 1 ✓
   └─ wardId: undefined (auto reset)

4. User chọn phường
   ├─ countryId: "VIETNAM" ✓
   ├─ provinceId: 1 ✓
   └─ wardId: 123 ✓

5. Submit form
   ├─ Validation runs
   ├─ All fields valid ✓
   └─ Submit success ✓
```

## Files Changed

### 1. `src/features/category/company/company.schema.ts`

-   ✅ Cập nhật validation cho `countryId`
-   ✅ Cập nhật validation cho `provinceId`
-   ✅ Cập nhật validation cho `wardId`
-   ✅ Tất cả error messages đều bằng tiếng Việt

### 2. `src/features/category/company/company.type.ts`

-   ✅ Thêm `?` cho `countryId`
-   ✅ Thêm `?` cho `provinceId`
-   ✅ Thêm `?` cho `wardId`

## Lợi ích

✅ **Không còn lỗi TypeScript**

-   Type definition match với schema validation

✅ **Error messages rõ ràng**

-   Tất cả message đều bằng tiếng Việt
-   User biết chính xác cần làm gì

✅ **UX tốt hơn**

-   Form có thể render với giá trị undefined
-   Validation chỉ chạy khi submit
-   Không có lỗi khi đang điền form

✅ **Maintainable**

-   Code rõ ràng, dễ hiểu
-   Dễ dàng thêm validation mới

## Tóm tắt

| Field        | Type Before | Type After            | Validation                 |
| ------------ | ----------- | --------------------- | -------------------------- |
| `countryId`  | `string`    | `string \| undefined` | Required, format `[A-Z_]+` |
| `provinceId` | `number`    | `number \| undefined` | Required, > 0              |
| `wardId`     | `number`    | `number \| undefined` | Required, > 0              |

**Kết quả:** ✅ Tất cả validation errors đã được fix!
