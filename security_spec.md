# Security Specification — Makaseb (مكاسب)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: `users/{userId}` contains `email`, `displayName`, and financial balances. Only the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) may read, create, or update their document. `allow list` on `/users` is strictly denied (`false`).
2. **Master Gate on Subcollections**: Every subcollection (`transactions`, `completions`, `withdrawals`, `advertiser_campaigns`) requires parent ownership matching the path wildcard `{userId}` and verifies parent existence (`exists(...)` on `create`).
3. **Zero-Balance Initialization**: On profile `create`, `pointsBalance == 0`, `totalEarnedPoints == 0`, `totalAdsWatched == 0`, `streakDays == 0`, and timestamps equal `request.time`.
4. **Action-Based Balance Updates**: Balance mutations are restricted to explicit actions (`earnReward`, `claimDailyBonus`, `debitWithdrawal`, `updateDisplayName`) using `affectedKeys().hasOnly(...)` and strict delta ceilings.
5. **Atomicity Guarantee (`getAfter`)**: Every `transactions`, `completions`, and `withdrawals` create requires `getAfter(/databases/$(database)/documents/users/$(userId)).data.updatedAt == request.time`, ensuring a transaction/completion/withdrawal cannot be forged without atomically updating the user profile in the same batch.
6. **Immutability & Terminal State Locking**: `transactions` and `completions` are append-only (`update, delete: false`). `withdrawals` always start with `status == 'pending'` and cannot be altered by clients. `advertiser_campaigns` always start with `status == 'under_review'`.
7. **Temporal Integrity**: All `createdAt` / `updatedAt` fields must equal `request.time`.
8. **Strict Key & Size Enforcement**: Every entity validator enforces `hasAll` + `hasOnly`, string length bounds, ID regex (`^[a-zA-Z0-9_\-]+$`), and numeric bounds.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Cross-User Profile Read**: User A reads `/users/userB`.
2. **User Directory Scraping**: Signed-in user runs `list` on `/users`.
3. **Self-Granted Starting Balance**: Create `/users/userA` with `{ pointsBalance: 999999 }`.
4. **Ghost/Shadow Field Injection**: Update `/users/userA` adding `{ isAdmin: true }`.
5. **Massive Reward Inflation**: Update `/users/userA` adding `+50000` points in one write.
6. **Unverified Email Spoof**: User with `email_verified: false` attempts to write `/users/userA`.
7. **Client Timestamp Forgery**: Create `/users/userA/transactions/t1` with `createdAt: "2020-01-01T00:00:00Z"`.
8. **Orphaned Transaction (Non-Atomic)**: Create `/users/userA/transactions/t2` without updating `/users/userA.updatedAt` in the same batch.
9. **Self-Approved Withdrawal**: Create `/users/userA/withdrawals/w1` with `status: "completed"`.
10. **Negative Withdrawal Debit**: Create `/users/userA/withdrawals/w2` with `points: -5000`.
11. **Ledger Tampering**: Update or delete an existing `/users/userA/transactions/t1` document.
12. **ID Poisoning**: Create `/users/userA/completions/bad id with spaces!!!` or 200-char string ID.
