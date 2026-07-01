# Security Specification for Dr. Asnake ENT Specialist Clinic

## 1. Data Invariants
1. **Authenticated Access**: All operations on `/patients`, `/staff`, and `/inventory` must come from an authenticated Firebase user (`request.auth != null`).
2. **Schema Integrity**: Patients must contain required fields: `id`, `fullName`, `age`, `gender`, `phoneNumber`, `status`, and `payments`.
3. **Immutability of Key Identifiers**: Key identifiers like patient `id` and staff `id` cannot be modified once created.
4. **Vitals Limits**: Vitals (e.g., temperature) must be within realistic ranges (e.g., temperature between 25°C and 45°C) to prevent data corruption.
5. **Staff Uniqueness**: A staff member's role must belong to the approved set of clinical and admin roles.
6. **Stock Boundary Guard**: Inventory stock cannot drop below zero.

---

## 2. The "Dirty Dozen" Payloads
The following 12 malicious payloads represent attempts to break identity, integrity, or system state. Our Firestore rules must reject all of these.

### Attempt 1: Unauthenticated Create
* **Action**: Create a patient document without an authenticated user.
* **Payload**: `{"id": "ENT-2026-9999", "fullName": "Hacker", "age": 20}`
* **Target Path**: `/patients/ENT-2026-9999`
* **Expected**: `PERMISSION_DENIED`

### Attempt 2: Self-Appointed System Admin
* **Action**: Create a staff document setting status as Active and role as Admin.
* **Payload**: `{"id": "STF-999", "fullName": "Malicious User", "role": "admin", "username": "admin", "status": "Active"}`
* **Target Path**: `/staff/STF-999`
* **Expected**: `PERMISSION_DENIED` (if not an actual admin)

### Attempt 3: ID Poisoning - Massive ID String
* **Action**: Create a patient with an overly long 2KB ID to cause resource exhaustion.
* **Payload**: `{"id": "ENT-2026-..." (2KB long ID), "fullName": "Spam"}`
* **Target Path**: `/patients/ENT-2026-...`
* **Expected**: `PERMISSION_DENIED` (blocks non-standard / oversized IDs)

### Attempt 4: Negative Stock Injection
* **Action**: Update inventory stock with a negative quantity.
* **Payload**: `{"stock": -50}`
* **Target Path**: `/inventory/INV-101`
* **Expected**: `PERMISSION_DENIED`

### Attempt 5: Ghost Field injection ("Shadow Update")
* **Action**: Inject an unapproved field `isSystemVIP: true` into a patient's document.
* **Payload**: `{"isSystemVIP": true}`
* **Target Path**: `/patients/ENT-2026-0001`
* **Expected**: `PERMISSION_DENIED`

### Attempt 6: Bypass Payment Status
* **Action**: Manually update patient status to `LAB_PAID` without submitting a payment record.
* **Payload**: `{"status": "LAB_PAID"}`
* **Target Path**: `/patients/ENT-2026-0004`
* **Expected**: `PERMISSION_DENIED`

### Attempt 7: Extreme Vitals Temperature (Value Poisoning)
* **Action**: Save patient vitals with 500°C temperature.
* **Payload**: `{"vitals": {"temperature": 500}}`
* **Target Path**: `/patients/ENT-2026-0002`
* **Expected**: `PERMISSION_DENIED`

### Attempt 8: Alter Patient Registered Date (Time Spoofing)
* **Action**: Set clinical `registeredAt` timestamp back to 2010.
* **Payload**: `{"registeredAt": "2010-01-01T00:00:00Z"}`
* **Target Path**: `/patients/ENT-2026-0002`
* **Expected**: `PERMISSION_DENIED` (Must match server timestamp or remain immutable)

### Attempt 9: Mutate Patient Card Number (Immutability Violation)
* **Action**: Attempt to change the `id` field of an existing patient.
* **Payload**: `{"id": "ENT-2026-8888"}`
* **Target Path**: `/patients/ENT-2026-0001`
* **Expected**: `PERMISSION_DENIED`

### Attempt 10: Delete Patient Logs
* **Action**: Attempt to delete an existing patient document to wipe diagnostic history.
* **Target Path**: `/patients/ENT-2026-0001`
* **Expected**: `PERMISSION_DENIED` (Patients are never deleted)

### Attempt 11: Set Non-existent Staff Role
* **Action**: Create a staff with an unapproved role "super-surgeon".
* **Payload**: `{"role": "super-surgeon"}`
* **Target Path**: `/staff/STF-007`
* **Expected**: `PERMISSION_DENIED`

### Attempt 12: Invalid Gender Format Injection
* **Action**: Write a patient with an unapproved gender like "Alien".
* **Payload**: `{"gender": "Alien"}`
* **Target Path**: `/patients/ENT-2026-0005`
* **Expected**: `PERMISSION_DENIED`

---

## 3. Test Runner Definition (Verification Suite)
The matching rules inside `firestore.rules` are configured to prevent all twelve payloads, checking for validation bounds, strict maps, authentication, and ID formatting.
