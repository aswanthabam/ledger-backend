# Ledger API Documentation

All API endpoints are prefixed with `/api`. Authenticated endpoints require the header:

```
Authorization: Bearer <JWT>
```

Responses use `Content-Type: application/json`.

---

## Contents

- [Error Format](#error-format)
- [Authentication](#authentication)
  - [POST /api/auth/verify](#post-apiauthverify)
  - [POST /api/auth/logout](#post-apiauthlogout)
- [Categories](#categories)
  - [POST /api/categories](#post-apicategories)
  - [PATCH /api/categories/:uuid](#patch-apicategoriesuuid)
  - [DELETE /api/categories/:uuid](#delete-apicategoriesuuid)
- [Transactions](#transactions)
  - [POST /api/transactions](#post-apitransactions)
  - [PATCH /api/transactions/:uuid](#patch-apitransactionsuuid)
  - [DELETE /api/transactions/:uuid](#delete-apitransactionsuuid)
- [Sync](#sync)
  - [GET /api/sync/check](#get-apisynccheck)
  - [POST /api/sync/pull](#post-apisyncpull)
  - [POST /api/sync/push](#post-apisyncpush)
- [User Settings](#user-settings)
  - [GET /api/users/me](#get-apiusersme)
  - [PATCH /api/users/me/preferences](#patch-apiusersmepreferences)
- [Health](#health)

---

## Error Format

All errors return a consistent JSON body:

```json
{
  "status": "error",
  "message": "Human-readable description"
}
```

### HTTP Status Codes

| Code | Meaning |
|---|---|
| `200` | Success |
| `201` | Resource created |
| `400` | Validation error (invalid params) |
| `401` | Missing, invalid, or expired token; inactive session |
| `404` | Resource not found (scoped to the authenticated user) |
| `409` | UUID collision — a record with this UUID already exists |
| `500` | Internal server error |

---

## Authentication

### POST /api/auth/verify

Verifies a Google ID token, upserts the user, creates a new device session, and returns a signed JWT.

**Auth required:** No

#### Request Body

| Field | Type | Required | Description |
|---|---|---|---|
| `googleToken` | `string` | ✅ | Google ID token obtained from the client-side Google Sign-In SDK |
| `deviceInfo` | `string` | ✅ | Human-readable device description (e.g. `"iPhone 15 - iOS 17"`, `"Chrome - macOS"`) |
| `deviceToken` | `string` | ❌ | Push notification token for this device |

```json
{
  "googleToken": "eyJhbGciOiJSUzI1NiIs...",
  "deviceInfo": "iPhone 15 - iOS 17",
  "deviceToken": "fcm-token-abc123"
}
```

#### Response `200 OK`

| Field | Type | Description |
|---|---|---|
| `status` | `"success"` | |
| `token` | `string` | JWT to use in all subsequent requests |
| `sessionId` | `string` | MongoDB ObjectId of the created session |
| `user._id` | `string` | MongoDB ObjectId of the user |
| `user.email` | `string` | Verified email from Google |
| `user.name` | `string` | Full name from Google profile |
| `user.profilePicture` | `string?` | Profile picture URL from Google |

```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "sessionId": "6673f1a2b4c3d5e6f7a8b9c0",
  "user": {
    "_id": "6673f1a2b4c3d5e6f7a8b9bf",
    "email": "user@example.com",
    "name": "John Doe",
    "profilePicture": "https://lh3.googleusercontent.com/a/..."
  }
}
```

---

### POST /api/auth/logout

Marks the current session as inactive. The JWT remains valid until expiry but the session check in the auth middleware will reject it.

**Auth required:** Yes

#### Request Body

None.

#### Response `200 OK`

```json
{ "status": "success" }
```

---

## Categories

All category endpoints are scoped to the authenticated user. `userId` is **never** accepted from the request body — it is always taken from the JWT.

### POST /api/categories

Creates a new category.

**Auth required:** Yes

#### Request Body

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `uuid` | `string` | ✅ | Valid UUID v4 | Client-generated identifier |
| `name` | `string` | ✅ | 1–100 chars | Display name |
| `type` | `string` | ✅ | `"expense"` \| `"asset"` | Category type |
| `icon` | `string` | ✅ | Non-empty | Icon identifier (emoji, icon name, etc.) |
| `iconType` | `string` | ✅ | Non-empty | Renderer hint (e.g. `"emoji"`, `"sf-symbol"`) |
| `theme.bgLight` | `string` | ✅ | Non-empty | Background color for light mode |
| `theme.bgDark` | `string` | ✅ | Non-empty | Background color for dark mode |
| `theme.fgLight` | `string` | ✅ | Non-empty | Foreground color for light mode |
| `theme.fgDark` | `string` | ✅ | Non-empty | Foreground color for dark mode |
| `isDefault` | `boolean` | ❌ | Default: `false` | Whether this is a default category |

```json
{
  "uuid": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "name": "Food & Drinks",
  "type": "expense",
  "icon": "🍔",
  "iconType": "emoji",
  "theme": {
    "bgLight": "#FFF3E0",
    "bgDark": "#4A2000",
    "fgLight": "#E65100",
    "fgDark": "#FFCC80"
  },
  "isDefault": false
}
```

#### Response `201 Created`

| Field | Type | Description |
|---|---|---|
| `status` | `"success"` | |
| `serverUpdatedAt` | `number` | Unix timestamp (seconds) set by the server — store this for sync |

```json
{ "status": "success", "serverUpdatedAt": 1710512898 }
```

---

### PATCH /api/categories/:uuid

Updates an existing category. Only the fields provided are updated.

**Auth required:** Yes

#### URL Parameters

| Param | Type | Description |
|---|---|---|
| `uuid` | `string` | UUID v4 of the category to update |

#### Request Body

All fields are optional. At least one should be provided.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `name` | `string` | 1–100 chars | New display name |
| `icon` | `string` | Non-empty | New icon |
| `iconType` | `string` | Non-empty | New icon type |
| `theme.bgLight` | `string` | Non-empty | |
| `theme.bgDark` | `string` | Non-empty | |
| `theme.fgLight` | `string` | Non-empty | |
| `theme.fgDark` | `string` | Non-empty | |

```json
{
  "name": "Dining Out",
  "icon": "🍽️"
}
```

#### Response `200 OK`

```json
{ "status": "success", "serverUpdatedAt": 1710513000 }
```

---

### DELETE /api/categories/:uuid

Soft-deletes a category by setting `isDeleted: true` and bumping `serverUpdatedAt`. The record is **not** removed from the database — it acts as a tombstone so offline clients learn about the deletion during the next sync pull.

**Auth required:** Yes

#### URL Parameters

| Param | Type | Description |
|---|---|---|
| `uuid` | `string` | UUID v4 of the category to delete |

#### Response `200 OK`

```json
{ "status": "success", "serverUpdatedAt": 1710513100 }
```

---

## Transactions

All transaction endpoints are scoped to the authenticated user.

### POST /api/transactions

Creates a new transaction.

**Auth required:** Yes

#### Request Body

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `uuid` | `string` | ✅ | Valid UUID v4 | Client-generated identifier |
| `categoryUuid` | `string` | ✅ | Valid UUID v4 | UUID of the associated category |
| `type` | `string` | ✅ | `"expense"` \| `"asset"` | Transaction type |
| `amount` | `number` | ✅ | Integer ≥ 0 | Amount in **cents** (e.g. `1500` = $15.00) |
| `transactionDate` | `string` | ✅ | ISO 8601 datetime | When the transaction occurred |
| `note` | `string` | ❌ | Max 500 chars | Optional note or description |

```json
{
  "uuid": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
  "categoryUuid": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "type": "expense",
  "amount": 450,
  "note": "Morning coffee",
  "transactionDate": "2026-03-15T07:30:00Z"
}
```

#### Response `201 Created`

```json
{ "status": "success", "serverUpdatedAt": 1710512950 }
```

---

### PATCH /api/transactions/:uuid

Updates an existing transaction. Only provided fields are updated.

**Auth required:** Yes

#### URL Parameters

| Param | Type | Description |
|---|---|---|
| `uuid` | `string` | UUID v4 of the transaction to update |

#### Request Body

All fields are optional.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `categoryUuid` | `string` | Valid UUID v4 | Reassign to a different category |
| `type` | `string` | `"expense"` \| `"asset"` | |
| `amount` | `number` | Integer ≥ 0 | Amount in cents |
| `note` | `string` | Max 500 chars | |
| `transactionDate` | `string` | ISO 8601 datetime | |

```json
{
  "amount": 500,
  "note": "Large coffee + tip"
}
```

#### Response `200 OK`

```json
{ "status": "success", "serverUpdatedAt": 1710513200 }
```

---

### DELETE /api/transactions/:uuid

Soft-deletes a transaction (`isDeleted: true`). Tombstone is returned in subsequent sync pulls.

**Auth required:** Yes

#### URL Parameters

| Param | Type | Description |
|---|---|---|
| `uuid` | `string` | UUID v4 of the transaction to delete |

#### Response `200 OK`

```json
{ "status": "success", "serverUpdatedAt": 1710513300 }
```

---

## Sync

These endpoints implement the offline-first sync protocol. The recommended flow on app load or network restore:

```
1. GET /sync/check?lastSyncTimestamp=<stored>  → get list of changed UUIDs
2. POST /sync/pull   { uuids... }              → fetch full documents
3. POST /sync/push   { localChanges... }       → upload offline edits
4. Store newSyncTimestamp for the next cycle
```

> **Important:** `serverUpdatedAt` in all responses is managed exclusively by the server using the server's clock. Never trust client-side timestamps for sync logic.

---

### GET /api/sync/check

Returns the UUIDs of all records that changed (created, updated, or soft-deleted) since the provided timestamp.

**Auth required:** Yes

#### Query Parameters

| Param | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `lastSyncTimestamp` | `number` | ✅ | Integer ≥ 0 | Unix timestamp (seconds) of the last successful sync. Use `0` for the first sync. |

```
GET /api/sync/check?lastSyncTimestamp=1710512000
```

#### Response `200 OK`

| Field | Type | Description |
|---|---|---|
| `newSyncTimestamp` | `number` | Server's current Unix timestamp — save this for the next sync check |
| `categories` | `string[]` | UUIDs of categories changed since `lastSyncTimestamp` |
| `transactions` | `string[]` | UUIDs of transactions changed since `lastSyncTimestamp` |

```json
{
  "newSyncTimestamp": 1710513500,
  "categories": ["a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d"],
  "transactions": [
    "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
    "c3d4e5f6-a7b8-4c9d-0e1f-2a3b4c5d6e7f"
  ]
}
```

---

### POST /api/sync/pull

Fetches full documents for the specified UUIDs. Includes tombstones (`isDeleted: true`) — the client should remove any locally stored record where `isDeleted` is `true`.

**Auth required:** Yes

#### Request Body

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `categories` | `string[]` | ❌ | Array of UUID v4 strings | Category UUIDs to fetch |
| `transactions` | `string[]` | ❌ | Array of UUID v4 strings | Transaction UUIDs to fetch |

```json
{
  "categories": ["a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d"],
  "transactions": ["b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e"]
}
```

#### Response `200 OK`

| Field | Type | Description |
|---|---|---|
| `categories` | `Category[]` | Full category documents (may include `isDeleted: true` tombstones) |
| `transactions` | `Transaction[]` | Full transaction documents (may include `isDeleted: true` tombstones) |

```json
{
  "categories": [
    {
      "uuid": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
      "name": "Food & Drinks",
      "type": "expense",
      "icon": "🍔",
      "iconType": "emoji",
      "theme": { "bgLight": "#FFF3E0", "bgDark": "#4A2000", "fgLight": "#E65100", "fgDark": "#FFCC80" },
      "isDefault": false,
      "isDeleted": false,
      "serverUpdatedAt": 1710512898
    }
  ],
  "transactions": [
    {
      "uuid": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
      "categoryUuid": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
      "type": "expense",
      "amount": 450,
      "note": "Morning coffee",
      "transactionDate": "2026-03-15T07:30:00.000Z",
      "isDeleted": true,
      "serverUpdatedAt": 1710513300
    }
  ]
}
```

---

### POST /api/sync/push

Bulk-upserts records the client created or modified while offline. The server sets `serverUpdatedAt` on every record — any `serverUpdatedAt` value in the payload is **ignored**.

**Auth required:** Yes

#### Request Body

| Field | Type | Required | Description |
|---|---|---|---|
| `categories` | `CategoryPushItem[]` | ❌ | Offline-created/modified categories |
| `transactions` | `TransactionPushItem[]` | ❌ | Offline-created/modified transactions |

##### `CategoryPushItem`

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `uuid` | `string` | ✅ | Valid UUID v4 | Client-generated identifier |
| `name` | `string` | ✅ | 1–100 chars | |
| `type` | `string` | ✅ | `"expense"` \| `"asset"` | |
| `icon` | `string` | ✅ | Non-empty | |
| `iconType` | `string` | ✅ | Non-empty | |
| `theme` | `object` | ✅ | See [category theme](#post-apicategories) | |
| `isDefault` | `boolean` | ❌ | Default: `false` | |
| `isDeleted` | `boolean` | ❌ | Default: `false` | Set `true` to push an offline deletion |

##### `TransactionPushItem`

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `uuid` | `string` | ✅ | Valid UUID v4 | |
| `categoryUuid` | `string` | ✅ | Valid UUID v4 | |
| `type` | `string` | ✅ | `"expense"` \| `"asset"` | |
| `amount` | `number` | ✅ | Integer ≥ 0 | Amount in cents |
| `transactionDate` | `string` | ✅ | ISO 8601 datetime | |
| `note` | `string` | ❌ | Max 500 chars | |
| `isDeleted` | `boolean` | ❌ | Default: `false` | Set `true` to push an offline deletion |

```json
{
  "categories": [],
  "transactions": [
    {
      "uuid": "d4e5f6a7-b8c9-4d0e-1f2a-3b4c5d6e7f8a",
      "categoryUuid": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
      "type": "expense",
      "amount": 1200,
      "note": "Lunch (offline)",
      "transactionDate": "2026-03-15T13:00:00Z",
      "isDeleted": false
    }
  ]
}
```

#### Response `200 OK`

| Field | Type | Description |
|---|---|---|
| `status` | `"success"` | |
| `newSyncTimestamp` | `number` | Unix timestamp (seconds) — save this as your new `lastSyncTimestamp` |

```json
{ "status": "success", "newSyncTimestamp": 1710513600 }
```

---

## User Settings

All user settings endpoints are scoped to the authenticated user via the JWT.

---

### GET /api/users/me

Returns the authenticated user's profile and preferences.

**Auth required:** Yes

#### Request Body

None.

#### Response `200 OK`

| Field | Type | Description |
|---|---|---|
| `status` | `"success"` | |
| `data._id` | `string` | MongoDB ObjectId of the user |
| `data.email` | `string` | User's email |
| `data.name` | `string` | Full name from Google profile |
| `data.profilePicture` | `string?` | Profile picture URL from Google |
| `data.preferences.currency` | `string` | 3-letter ISO currency code (default: `"INR"`) |
| `data.createdAt` | `string` | ISO 8601 datetime |
| `data.updatedAt` | `string` | ISO 8601 datetime |

```json
{
  "status": "success",
  "data": {
    "_id": "6673f1a2b4c3d5e6f7a8b9bf",
    "email": "user@example.com",
    "name": "John Doe",
    "profilePicture": "https://lh3.googleusercontent.com/a/...",
    "preferences": {
      "currency": "INR"
    },
    "createdAt": "2026-03-15T07:30:00.000Z",
    "updatedAt": "2026-03-15T07:30:00.000Z"
  }
}
```

---

### PATCH /api/users/me/preferences

Updates the authenticated user's preferences.

**Auth required:** Yes

#### Request Body

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `preferences.currency` | `string` | ✅ | Exactly 3 uppercase letters (`/^[A-Z]{3}$/`) | ISO 4217 currency code |

```json
{
  "preferences": {
    "currency": "USD"
  }
}
```

#### Response `200 OK`

| Field | Type | Description |
|---|---|---|
| `status` | `"success"` | |
| `data._id` | `string` | MongoDB ObjectId of the user |
| `data.email` | `string` | User's email |
| `data.preferences.currency` | `string` | Updated currency code |
| `data.updatedAt` | `string` | ISO 8601 datetime |

```json
{
  "status": "success",
  "data": {
    "_id": "6673f1a2b4c3d5e6f7a8b9bf",
    "email": "user@example.com",
    "preferences": {
      "currency": "USD"
    },
    "updatedAt": "2026-03-16T10:00:00.000Z"
  }
}
```

#### Error `400 Bad Request`

Returned when the currency code fails validation.

```json
{
  "status": "error",
  "message": "Validation failed: preferences.currency: Currency must be a valid 3-letter uppercase ISO code"
}
```

---

## Health

### GET /api/health

Simple liveness check. No auth required.

#### Response `200 OK`

```json
{ "status": "ok" }
```
