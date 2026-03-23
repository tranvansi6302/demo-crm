# Employee Edit - API V2 Data Extraction

## Vấn đề

Employee edit form không hiển thị đúng tỉnh/thành phố vì đang lấy `cityId` từ field không tồn tại trong API response.

## API Response Structure

### Employee Data từ API:

```json
{
    "ward": {
        "provinceInfoV2": {
            "name": "Bắc Ninh",
            "nameEn": "Bac Ninh",
            "id": 11,
            "wardPid": 0
        },
        "wardsInfoV2": {
            "name": "Phường Cảnh Thụy",
            "nameEn": "Canh Thuy Ward",
            "id": 865,
            "wardPid": 11
        }
    },
    "empPlaceOfResidenceWardId": 865,
    "countryId": "VIETNAM"
}
```

### Mapping Fields:

| UI Field           | API Path                    | Value Example            |
| ------------------ | --------------------------- | ------------------------ |
| **Quốc gia**       | `countryId`                 | `"VIETNAM"`              |
| **Tỉnh/Thành phố** | `ward.provinceInfoV2.id`    | `11` (Bắc Ninh)          |
| **Phường/Xã**      | `empPlaceOfResidenceWardId` | `865` (Phường Cảnh Thụy) |

## Giải pháp

### Employee Edit (`employee-edit/index.tsx`)

**Trước:**

```typescript
reset({
    // ...
    cityId: d.cityId, // ❌ Field không tồn tại trong API
    empPlaceOfResidenceWardId: d.empPlaceOfResidenceWardId
    // ...
})
```

**Sau:**

```typescript
reset({
    // ...
    cityId: d.ward?.provinceInfoV2?.id, // ✅ Lấy từ ward.provinceInfoV2.id
    empPlaceOfResidenceWardId: d.empPlaceOfResidenceWardId
    // ...
})
```

## Data Flow

### 1. API Response

```json
{
    "ward": {
        "provinceInfoV2": { "id": 11, "name": "Bắc Ninh" },
        "wardsInfoV2": { "id": 865, "name": "Phường Cảnh Thụy", "wardPid": 11 }
    },
    "empPlaceOfResidenceWardId": 865
}
```

### 2. Transform to Form Data

```typescript
{
    cityId: 11,                        // ← ward.provinceInfoV2.id
    empPlaceOfResidenceWardId: 865     // ← empPlaceOfResidenceWardId
}
```

### 3. CustomLocationSelector

```typescript
// Fetch provinces (wardPid=0)
// → Tìm thấy: { id: 11, name: "Bắc Ninh" }

// Fetch wards (wardPid=11)
// → Tìm thấy: { id: 865, name: "Phường Cảnh Thụy" }
```

### 4. UI Display

```
Tỉnh/Thành phố: [Bắc Ninh ▼]
Phường/Xã:      [Phường Cảnh Thụy ▼]
```

## Ví dụ thực tế

### Case 1: Employee ở Bắc Ninh

```json
{
    "ward": {
        "provinceInfoV2": { "id": 11, "name": "Bắc Ninh" },
        "wardsInfoV2": { "id": 865, "name": "Phường Cảnh Thụy" }
    },
    "empPlaceOfResidenceWardId": 865
}
```

**Form hiển thị:**

-   ✅ Tỉnh/Thành phố: `Bắc Ninh` (id: 11)
-   ✅ Phường/Xã: `Phường Cảnh Thụy` (id: 865)

### Case 2: Employee ở TP.HCM

```json
{
    "ward": {
        "provinceInfoV2": { "id": 28, "name": "Thành phố Hồ Chí Minh" },
        "wardsInfoV2": { "id": 2712, "name": "Phường Cầu Kiệu" }
    },
    "empPlaceOfResidenceWardId": 2712
}
```

**Form hiển thị:**

-   ✅ Tỉnh/Thành phố: `Thành phố Hồ Chí Minh` (id: 28)
-   ✅ Phường/Xã: `Phường Cầu Kiệu` (id: 2712)

## Consistency với Company

### Company Edit

```typescript
// company-edit/index.tsx
provinceId: company.ward?.provinceInfoV2?.id
```

### Employee Edit

```typescript
// employee-edit/index.tsx
cityId: d.ward?.provinceInfoV2?.id // ✅ Cùng pattern
```

**Kết quả:** Cả 2 đều sử dụng `ward.provinceInfoV2.id` từ API V2!

## Safe Navigation

Sử dụng optional chaining (`?.`) để tránh lỗi khi data không có:

```typescript
cityId: d.ward?.provinceInfoV2?.id
```

**Các trường hợp:**

-   ✅ Có đầy đủ data: `cityId = 11`
-   ✅ Không có ward: `cityId = undefined`
-   ✅ Không có provinceInfoV2: `cityId = undefined`
-   ✅ Validation sẽ bắt lỗi nếu submit mà `cityId = undefined`

## Testing

### Test 1: Load employee có địa chỉ

```typescript
// API Response
{
  ward: {
    provinceInfoV2: { id: 11, name: "Bắc Ninh" },
    wardsInfoV2: { id: 865, name: "Phường Cảnh Thụy" }
  },
  empPlaceOfResidenceWardId: 865
}

// Expected Form Data
{
  cityId: 11,
  empPlaceOfResidenceWardId: 865
}

// Expected UI
✓ Tỉnh/Thành phố: "Bắc Ninh"
✓ Phường/Xã: "Phường Cảnh Thụy"
```

### Test 2: Load employee không có ward data

```typescript
// API Response
{
  ward: null,
  empPlaceOfResidenceWardId: 865
}

// Expected Form Data
{
  cityId: undefined,
  empPlaceOfResidenceWardId: 865
}

// Expected UI
⚠️ Tỉnh/Thành phố: Empty (validation error khi submit)
✓ Phường/Xã: ID 865 (nhưng không hiển thị được tên)
```

### Test 3: User thay đổi tỉnh

```typescript
// Initial
cityId: 11, empPlaceOfResidenceWardId: 865

// User chọn tỉnh mới (TP.HCM)
cityId: 28

// Expected
✓ empPlaceOfResidenceWardId reset về undefined
✓ Fetch wards mới của TP.HCM
✓ Dropdown phường/xã hiển thị danh sách mới
```

## Summary

| Aspect               | Before                     | After                           |
| -------------------- | -------------------------- | ------------------------------- |
| **Data source**      | `d.cityId` (không tồn tại) | `d.ward?.provinceInfoV2?.id` ✅ |
| **Province display** | ❌ Không hiển thị          | ✅ Hiển thị đúng                |
| **Ward display**     | ❌ Không load được         | ✅ Hiển thị đúng                |
| **Consistency**      | ❌ Khác company            | ✅ Giống company                |
| **API V2**           | ❌ Không dùng              | ✅ Sử dụng đúng                 |

## Files Changed

1. ✅ `src/features/hrm/employees/employee-edit/index.tsx`
    - Line 164: `cityId: d.cityId` → `cityId: d.ward?.provinceInfoV2?.id`

## Related Documentation

-   `API_V2_UPDATE.md` - API V2 structure documentation
-   `EMPLOYEE_LOCATION_INTEGRATION.md` - CustomLocationSelector integration
-   `COMPANY_EDIT_FIX.md` - Similar fix for company edit

**Kết quả:** ✅ Employee edit form bây giờ hiển thị đúng tỉnh/thành phố và phường/xã!
