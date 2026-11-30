# SALAR TECH MEDIA — Firestore Security Specification

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any unmatched document path returns `PERMISSION_DENIED`.
2. **Verified Admin Identity**: Only authenticated users with `request.auth.token.email_verified == true` and either an allowlisted admin Gmail (`advaitpadhye19@gmail.com`, `salartechmedia@gmail.com`) or a matching `/admins/{uid}` document may mutate CMS collections or read/manage `/enquiries`.
3. **No Self-Assigned Roles**: Client writes to `/admins/{adminId}` are unconditionally denied.
4. **PII Isolation (`/enquiries`)**: Public visitors may ONLY `create` a new enquiry with `status == 'new'` and `createdAt == request.time`. Public `get`, `list`, `update`, and `delete` on `/enquiries` are strictly denied.
5. **Private Asset Isolation (`/media_assets`)**: Non-admin reads (`get` and `list`) are restricted to `resource.data.isPublicAsset == true`.
6. **Strict Schema & Bounds**: Every write validates required/allowed keys (`hasAll` + `hasOnly`), field types, string `.size()` limits, bounded list lengths with element-type checks, and `isValidId()` on single-document operations.
7. **Temporal & Immutability Integrity**: `createdAt` must equal `request.time` on creation and remain immutable on update; `updatedAt` must equal `request.time` on update.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Signed in with `salartechmedia@gmail.com` where `email_verified: false` attempting `PUT /site_settings/main`.
2. **Unauthorized Viewer CMS Write**: Signed in as `random@gmail.com` attempting `CREATE /services/srv-1`.
3. **Admin Self-Escalation**: Signed in as `random@gmail.com` attempting `CREATE /admins/{uid}` with `{ email: "random@gmail.com", role: "admin" }`.
4. **Enquiry PII Scraping (`list`)**: Unauthenticated or non-admin user running `LIST /enquiries`.
5. **Enquiry PII Direct Read (`get`)**: Non-admin user reading `GET /enquiries/enq-1`.
6. **Enquiry Status Forgery on Create**: Public user creating `/enquiries/enq-2` with `{ ..., status: "contacted" }` instead of `"new"`.
7. **Enquiry Ghost/Shadow Field Injection**: Public user creating `/enquiries/enq-3` with extra field `isAdminApproved: true`.
8. **Enquiry Timestamp Spoofing**: Public user creating `/enquiries/enq-4` with client-forged `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
9. **Resource Poisoning / Oversized Payload**: Public user creating `/enquiries/enq-5` with 50KB `description` or 100-item `services` array.
10. **ID Poisoning**: Creating `/enquiries/../../../admins/evil` or a 200-character invalid document ID.
11. **Private Media Asset Leak**: Non-admin user reading `/media_assets/private-1` where `isPublicAsset: false`.
12. **Immutable Field Tampering**: Admin updating `/enquiries/enq-1` while modifying `createdAt` or `email` instead of only `status`.
