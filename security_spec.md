# Security Specification — Agenda 2º C Enfermagem

## 1. Data Invariants
1. **Class Membership Gate**: Only authenticated, email-verified users who have registered a `StudentProfile` in `/studentProfiles/{uid}` (`turma == "2C_ENFERMAGEM"`) may read or modify shared class data (`scheduleSlots`, `activities`, `events`).
2. **PII Isolation**: User email addresses are isolated in `/studentPrivate/{uid}` and readable exclusively by the owning `uid`. `/studentProfiles/{uid}` contains zero PII.
3. **Immutable Identity & Timestamps**: `uid`, `authorUid`, `createdAt`, `turma`, `dayOfWeek`, and `period` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. **No Room Number / Strict Field Allowlists**: All writes strictly enforce `hasAll` + `hasOnly` on `create` and `affectedKeys().hasOnly(...)` on `update`, blocking shadow fields.
5. **Bounded Sizes & Regex**: Every string field enforces `.size() <= max` and ID path variables enforce `isValidId()`.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read/list on `/scheduleSlots`.
2. Unverified email (`email_verified: false`) attempting to create `/studentProfiles/{uid}`.
3. Creating `/studentProfiles/{otherUid}` while signed in as `uid` (Identity Spoofing).
4. Reading `/studentPrivate/{otherUid}` as a non-owner (PII Leak).
5. Injecting a shadow field (`isAdmin: true`) into `/activities/{id}` on create.
6. Injecting a shadow field (`extraRoom: "101"`) into `/scheduleSlots/{id}` on update.
7. Setting `authorUid` to another student's UID when creating `/events/{id}`.
8. Forging `createdAt` or `updatedAt` with a client-supplied timestamp instead of `request.time`.
9. Injecting a 2KB string into `subject` or `title` exceeding `maxLength`.
10. Creating a document with an invalid document ID containing `/` or spaces (`bad id!`).
11. Attempting to mutate `dayOfWeek` or `period` on an existing `/scheduleSlots/{id}`.
12. Attempting to list `/activities` without matching `resource.data.turma == '2C_ENFERMAGEM'`.
