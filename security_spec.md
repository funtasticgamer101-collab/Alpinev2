# Security Specification for Alpine AI Business Manager

## Data Invariants
1. A Post must be associated with a valid `businessId`.
2. A Transaction must have a positive or negative amount and belong to a `businessId`.
3. Inventory items must have a non-negative quantity.
4. Users can only see and modify data where they are the `authorId` or if they have explicit access (for this simplified app, we'll assume `authorId` parity for personal management).

## The Dirty Dozen Payloads (Rejection Targets)
1. **Identity Spoofing**: Creating a post with a different `authorId` than the authenticated user.
2. **Business Hijacking**: Accessing or listing posts for a `businessId` the user doesn't manage.
3. **Ghost Fields**: Adding an `isAdmin` field to a transaction.
4. **Invalid IDs**: Using a document ID that is 2KB long.
5. **State Skipping**: Manually setting a post status to "published" without going through the transition logic (if applicable).
6. **Zero-Amount Transaction**: (Not necessarily security but integrity) Creating a transaction with a string as amount.
7. **Temporal Fraud**: Setting `createdAt` to a future date.
8. **Shadow Inventory**: Updating an inventory quantity to a string or negative value.
9. **Unauthenticated Write**: Writing to any collection without being signed in.
10. **Malicious Paths**: Trying to access `/_system/config`.
11. **Type Poisoning**: Sending a list for the `amount` field in a transaction.
12. **Relationship Orphan**: Creating a sub-task for a non-existent business.

## Access Logic
- **SignedIn**: User must be authenticated and email verified (mandatory for production, optional for demo).
- **Ownership**: `request.auth.uid == resource.data.authorId`.
- **Relational Access**: Access to a Post depends on access to its parent Business (for this demo, we'll keep it flat but secure).
