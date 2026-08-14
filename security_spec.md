# Security Spec - Academic Hub Firestore Rules

## 1. Data Invariants
- A user can only read, create, or update their own profile `/users/{userId}` where `request.auth.uid == userId`.
- A user can only access and modify their own subcollections `/users/{userId}/courses/*`, `/users/{userId}/transactions/*`, `/users/{userId}/activities/*`.
- Global `/announcements/*` can be read by any signed-in student, but writes are restricted to admins or read-only for students.

## 2. Dirty Dozen Attack Payloads
1. Unauthorized User Profile Overwrite (`users/victim_id`) by attacker `attacker_id`.
2. Impersonating studentId or role hijacking in user profile.
3. Accessing another student's courses (`/users/victim_id/courses/course_1`).
4. Modifying another student's fee transactions (`/users/victim_id/transactions/txn_1`).
5. Injecting oversized string fields (> 1000 characters) into course title or profile.
6. Malformed document ID injection (path variable poisoning with special characters).
7. Creating fee transactions with negative amounts or missing status fields.
8. Writing to `/announcements` collection without authentication or elevated permissions.
9. Shadow field updates in user profile during status/balance changes.
10. Spoofing owner UID during subcollection creation (`studentId != request.auth.uid`).
11. Reading PII details of arbitrary users without ownership.
12. Unbounded list queries without filtering by owner.
