# Security Specification (AZURENEX Firestore)

## 1. Data Invariants
- A `UserProfile` at `/users/{userId}` can only be read, created, or updated by the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
- `uid` and `createdAt` are immutable after creation; `updatedAt` must equal `request.time`.
- `LibraryItem` at `/users/{userId}/library/{itemId}` can only be read, listed, created, or deleted by the verified parent user (`request.auth.uid == userId`), and `ownerId` must equal `request.auth.uid`.
- Unauthenticated users or cross-user requests are denied by default.

## 2. Adversarial Test Payloads
1. Unauthenticated read of `/users/userA`: denied (`request.auth == null`).
2. Cross-user read of `/users/userB` as `userA`: denied (`userId != request.auth.uid`).
3. Unverified email write to `/users/userA`: denied (`email_verified != true`).
4. Shadow field injection (`isAdmin: true`) on `/users/userA` create: denied (`hasOnly` check).
5. UID spoofing (`uid: 'userB'`) inside `/users/userA`: denied (`data.uid == request.auth.uid`).
6. Oversized `displayName` (> 50 chars): denied (`.size() <= 50`).
7. Invalid tier (`tier: 'GODMODE'`) on `/users/userA`: denied (allowlist check).
8. Negative `points` (`points: -500`): denied (`points >= 0`).
9. Mutating immutable `createdAt` or `uid` on update: denied.
10. Client-forged `updatedAt` timestamp (`updatedAt != request.time`): denied.
11. Cross-user list query on `/users/userB/library`: denied (`resource.data.ownerId == request.auth.uid`).
12. Invalid path ID (`itemId` with `$` or > 128 chars): denied (`isValidId`).
