# Update API Response Structure - provinceInfoV2 & wardsInfoV2

## Thay đổi API Response

### Cấu trúc cũ (deprecated)

```typescript
ward: {
    localProvinceInfo: {
        provinceName: string
        provinceNameEN: string
        // ...
        id: number
    }
    localWardInfo: {
        // ...
    }
    localDistrictInfo: {
        // ...
    }
}
```

### Cấu trúc mới (V2)

```typescript
ward: {
    provinceInfoV2: {
        name: string
        nameEn: string
        fullName: string
        fullNameEn: string
        latitude: number
        longitude: number
        wardPid: number
        keyLocalization: string
        childWards: null
        parentWards: null
        id: number
    }
    wardsInfoV2: {
        name: string
        nameEn: string
        fullName: string
        fullNameEn: string
        latitude: number
        longitude: number
        wardPid: number
        keyLocalization: string
        childWards: null
        parentWards: null
        id: number
    }
    // Old fields are now null
    localProvinceInfo: null
    localWardInfo: null
    localDistrictInfo: null
}
```

## Ví dụ Response thực tế

```json
{
    "ward": {
        "localWardInfo": null,
        "localDistrictInfo": null,
        "localProvinceInfo": null,
        "webLocalInfo": null,
        "wardsInfoV2": {
            "name": " Phường Cầu Kiệu",
            "nameEn": "Cau Kieu Ward ",
            "fullName": " Phường Cầu Kiệu",
            "fullNameEn": "Cau Kieu Ward ",
            "latitude": 0,
            "longitude": 0,
            "wardPid": 28,
            "keyLocalization": "VIETNAM",
            "childWards": null,
            "parentWards": null,
            "id": 2712
        },
        "provinceInfoV2": {
            "name": "Thành phố Hồ Chí Minh",
            "nameEn": "Ho Chi Minh City",
            "fullName": "Thành phố Hồ Chí Minh",
            "fullNameEn": "Ho Chi Minh City",
            "latitude": 0,
            "longitude": 0,
            "wardPid": 0,
            "keyLocalization": "VIETNAM",
            "childWards": null,
            "parentWards": null,
            "id": 28
        },
        "childWards": null
    }
}
```

## Thay đổi Code

### 1. Type Definition (`company.type.ts`)

**Đã thêm:**

```typescript
export interface CompanyResType {
    // ... existing fields
    ward: {
        // ... existing old fields (now null)

        // ✅ NEW: V2 fields
        provinceInfoV2: {
            name: string
            nameEn: string
            fullName: string
            fullNameEn: string
            latitude: number
            longitude: number
            wardPid: number
            keyLocalization: string
            childWards: null
            parentWards: null
            id: number
        }
        wardsInfoV2: {
            name: string
            nameEn: string
            fullName: string
            fullNameEn: string
            latitude: number
            longitude: number
            wardPid: number
            keyLocalization: string
            childWards: null
            parentWards: null
            id: number
        }
        // ... other fields
    }
}
```

### 2. Transform Function (`company-edit/index.tsx`)

**Trước:**

```typescript
provinceId: company.ward?.localProvinceInfo?.id
```

**Sau:**

```typescript
provinceId: company.ward?.provinceInfoV2?.id
```

## Mapping Fields

| Mục đích             | Field cũ                                | Field mới V2                 |
| -------------------- | --------------------------------------- | ---------------------------- |
| **Province ID**      | `ward.localProvinceInfo.id`             | `ward.provinceInfoV2.id`     |
| **Province Name**    | `ward.localProvinceInfo.provinceName`   | `ward.provinceInfoV2.name`   |
| **Province Name EN** | `ward.localProvinceInfo.provinceNameEN` | `ward.provinceInfoV2.nameEn` |
| **Ward ID**          | `wardId` (direct)                       | `wardId` (không đổi)         |
| **Ward Name**        | `ward.localWardInfo.wardName`           | `ward.wardsInfoV2.name`      |
| **Ward Name EN**     | `ward.localWardInfo.wardNameEN`         | `ward.wardsInfoV2.nameEn`    |

## Lợi ích của V2

### ✅ Cấu trúc thống nhất

-   Cả province và ward đều có cùng structure
-   Dễ dàng xử lý và mapping

### ✅ Thông tin đầy đủ hơn

-   `fullName` và `fullNameEn`: Tên đầy đủ
-   `wardPid`: Parent ward ID (để biết ward thuộc province nào)
-   `keyLocalization`: Quốc gia (VIETNAM, USA, etc.)
-   `latitude`, `longitude`: Tọa độ địa lý

### ✅ Tương thích với WebLocalWardV2 API

-   Cùng structure với API `/define/WebLocalWardV2`
-   Dễ dàng sync data giữa frontend và backend

## Flow hoạt động

### Company Edit - Load data

```
1. API trả về:
   {
     ward: {
       provinceInfoV2: { id: 28, name: "TP.HCM" },
       wardsInfoV2: { id: 2712, name: "Phường Cầu Kiệu" }
     },
     wardId: 2712
   }

2. Transform:
   {
     provinceId: 28,    ← Lấy từ ward.provinceInfoV2.id
     wardId: 2712       ← Lấy trực tiếp từ wardId
   }

3. Form hiển thị:
   ✓ Tỉnh/Thành phố: "Thành phố Hồ Chí Minh" (id: 28)
   ✓ Phường/Xã: "Phường Cầu Kiệu" (id: 2712)
```

## Migration Notes

### ⚠️ Breaking Changes

-   `localProvinceInfo`, `localWardInfo`, `localDistrictInfo` hiện tại trả về `null`
-   Phải sử dụng `provinceInfoV2` và `wardsInfoV2` thay thế

### ✅ Backward Compatibility

-   Code đã được update để sử dụng V2 fields
-   Nếu V2 fields không có, sẽ fallback về `undefined` (không crash)

### 🔄 Rollback Plan

Nếu cần rollback về API cũ:

```typescript
// Đổi lại trong transform function
provinceId: company.ward?.localProvinceInfo?.id || company.ward?.provinceInfoV2?.id
```

## Testing

### Test Case 1: Edit company với V2 data

```typescript
// Input
{
  ward: {
    provinceInfoV2: { id: 28, name: "TP.HCM" },
    wardsInfoV2: { id: 2712, name: "Cầu Kiệu" }
  },
  wardId: 2712
}

// Expected
✓ provinceId = 28
✓ wardId = 2712
✓ Form hiển thị đúng tên
```

### Test Case 2: API không trả V2 (edge case)

```typescript
// Input
{
  ward: {
    provinceInfoV2: null,
    wardsInfoV2: null
  },
  wardId: 2712
}

// Expected
✓ provinceId = undefined
✓ wardId = 2712
✓ Không crash, hiển thị validation error
```

## Files Changed

1. ✅ `src/features/category/company/company.type.ts`

    - Thêm `provinceInfoV2` và `wardsInfoV2` vào `CompanyResType`

2. ✅ `src/features/category/company/company-edit/index.tsx`
    - Cập nhật transform function: `localProvinceInfo` → `provinceInfoV2`

## Summary

| Aspect                | Before              | After               |
| --------------------- | ------------------- | ------------------- |
| **Province field**    | `localProvinceInfo` | `provinceInfoV2` ✅ |
| **Ward field**        | `localWardInfo`     | `wardsInfoV2` ✅    |
| **Structure**         | Khác nhau           | Thống nhất ✅       |
| **API compatibility** | Old API             | WebLocalWardV2 ✅   |

**Kết quả:** ✅ Đã cập nhật để sử dụng API V2 mới!
