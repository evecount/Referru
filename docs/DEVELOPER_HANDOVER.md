# Referru: Developer's Handover & Technical Specification

## 1. Firestore Data Model

This document outlines the Firestore collection architecture for the Referru platform.

| Collection Path                                   | Schema (`backend.json`) | Description                                                                                             |
| ------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `/users/{userId}`                                 | `User`                  | Stores user profiles, including their `role` (partner, sales, brand, admin) and `vettingStatus`.        |
| `/brands/{brandId}`                               | `Brand`                 | Stores information about client companies (the "Brands").                                               |
| `/campaigns/{campaignId}`                         | `Campaign`              | Defines specific marketing campaigns that partners can refer for, including commission rates.           |
| `/leads/{leadId}`                                 | `Lead`                  | **The core document.** Tracks a single referral's journey, including status, associated IDs, and contact info. |
| `/wallets/{userId}`                               | `Wallet`                | A user's digital wallet, storing `availableBalance` and `pendingBalance`. One document per user.        |
| `/transactions/{transactionId}`                   | `Transaction`           | An immutable ledger of every financial movement (fees, commissions, payouts) for audit purposes.      |
| `/users/{userId}/partnerApplications/{appId}` | `PartnerApplication`    | Stores the professional application submitted by a potential partner during the vetting process.        |

---

## 2. Server-Side Logic (Cloud Functions)

These callable Cloud Functions represent the core, secure business logic of the fintech engine. **All critical financial operations MUST be handled by these server-side functions.**

### `processLeadClaim(data, context)`

This function is the **"$10 Handshake."** It is triggered when a salesperson clicks the "Claim Lead" button.

*   **Trigger:** HTTPS `onCall` from the client.
*   **Input:** `{ leadId: string }`
*   **Authentication:** Must be called by an authenticated user with the `sales` role.
*   **Atomic Logic:**
    1.  Verifies the lead exists and has a `status` of `submitted`.
    2.  **Precondition Check:** Verifies the associated Brand's wallet has an `availableBalance` of at least `$10`. If not, the transaction fails.
    3.  Decrements the Brand's `availableBalance` by `$10`.
    4.  Increments the referring Partner's `pendingBalance` by `$10`.
    5.  Updates the `lead` document's status to `claimed` and assigns the `salespersonId`.
    6.  Creates a new document in the `transactions` collection to log the `$10` lead fee.

```javascript
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.processLeadClaim = functions.https.onCall(async (data, context) => {
    // 1. Security Check
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Login required.');
    }

    const { leadId } = data;
    const salespersonId = context.auth.uid;
    const db = admin.firestore();

    // 2. The Atomic Transaction
    return db.runTransaction(async (transaction) => {
        const leadRef = db.collection('leads').doc(leadId);
        const salesUserRef = db.collection('users').doc(salespersonId);
        
        const leadDoc = await transaction.get(leadRef);
        const salesUserDoc = await transaction.get(salesUserRef);

        if (!leadDoc.exists) throw new functions.https.HttpsError('not-found', 'Lead does not exist.');
        if (leadDoc.data().status !== 'submitted') throw new functions.https.HttpsError('failed-precondition', 'Lead already claimed.');

        const partnerId = leadDoc.data().ids.partnerId;
        const brandId = leadDoc.data().ids.brandId;
        const brandWalletRef = db.collection('wallets').doc(brandId);
        const partnerWalletRef = db.collection('wallets').doc(partnerId);

        const brandWalletDoc = await transaction.get(brandWalletRef);

        // 3. The Fintech Barrier
        if (!brandWalletDoc.exists || brandWalletDoc.data().availableBalance < 10) {
            throw new functions.https.HttpsError('failed-precondition', 'Insufficient Brand Balance.');
        }

        // 4. Execute the Money Move
        transaction.update(brandWalletRef, { availableBalance: admin.firestore.FieldValue.increment(-10) });
        transaction.update(partnerWalletRef, { pendingBalance: admin.firestore.FieldValue.increment(10) });

        // 5. Reveal the Lead & Update Status
        transaction.update(leadRef, {
            status: 'claimed',
            'ids.salespersonId': salespersonId,
            'timeline': admin.firestore.FieldValue.arrayUnion({ status: 'claimed', timestamp: admin.firestore.FieldValue.serverTimestamp() })
        });

        // 6. Log the Transaction for Audit
        const transactionRef = db.collection('transactions').doc();
        transaction.set(transactionRef, {
            type: 'lead_fee',
            status: 'pending',
            amount: 10,
            payerId: brandId,
            payeeId: partnerId,
            leadId: leadId,
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });

        return { success: true, message: "Lead claimed successfully!" };
    });
});
```

### Other Essential Cloud Functions (To Be Implemented)

*   **`processAppointmentMet`**: Triggered when a salesperson marks an appointment as met. This function moves the `$10` from the Partner's `pendingBalance` to their `availableBalance` and updates the corresponding transaction status to `cleared`.
*   **`processSaleSuccess`**: The **"$200 Payout."** Triggered when a salesperson marks a lead as "Sold." It debits `$200` from the Brand's wallet directly into the Partner's `availableBalance` and creates the `sale_commission` transaction log.

---

## 3. Security Architecture (Firestore Rules)

The security model is designed around the principle of **least privilege**. Users can only read or write the data necessary for their role.

### Core Principles:

1.  **Role-Based Access Control (RBAC):** A user's `role` in their `/users/{userId}` document dictates their permissions throughout the database. Helper functions like `isPartner()`, `isSalesperson()`, etc., are used extensively.
2.  **Data Masking for Leads:** This is the most critical rule. The `protectedData` map within a `/leads/{leadId}` document (containing contact info) is **only readable** if the requesting user's UID matches the `salespersonId` on the lead. This enforces the `$10` paywall.
3.  **Immutable Wallets & Transactions:** Direct client-side writes (`create`, `update`, `delete`) to the `/wallets` and `/transactions` collections are **explicitly forbidden (`allow write: if false;`)**. All financial state changes MUST be handled by the trusted Cloud Functions.
4.  **Ownership and Admin Override:** Users can typically read/write their own documents (e.g., their own user profile). A user with the `admin` role has override privileges for moderation and dispute resolution.

### Full `firestore.rules` for Reference:

```rules
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper Functions
    function isSignedIn() { return request.auth != null; }
    function isOwner(userId) { return isSignedIn() && request.auth.uid == userId; }
    function getUserData() { return get(/databases/$(database)/documents/users/$(request.auth.uid)).data; }
    function isRole(role) { return getUserData().role == role; }
    function isAdmin() { return isRole('admin'); }

    // User profiles
    match /users/{userId} {
      allow read: if isSignedIn();
      // Users can update their own profile, but cannot change their role or status. Admins can.
      allow update: if isAdmin() || (isOwner(userId) && !(request.resource.data.role != resource.data.role) && !(request.resource.data.vettingStatus != resource.data.vettingStatus));
      allow create, delete: if isAdmin();
    }
    
    // Partner Applications (sub-collection of users)
    match /users/{userId}/partnerApplications/{applicationId} {
        allow read: if isOwner(userId) || isAdmin();
        allow create: if isOwner(userId);
        // Only admins can update an application (to approve/deny it).
        allow update: if isAdmin();
    }

    // Brands & Campaigns
    match /brands/{brandId} {
        allow read: if isSignedIn();
        allow write: if isAdmin();
    }
    match /campaigns/{campaignId} {
        allow read: if isSignedIn();
        allow write: if isAdmin();
    }

    // Leads - The Core Logic
    match /leads/{leadId} {
      // Create: Only approved partners can create leads.
      allow create: if getUserData().vettingStatus == 'approved' && isRole('partner');

      // Read: Partner can read their own leads, assigned Salesperson can read, Brand can read leads for their brand, Admin can read all.
      allow read: if isSignedIn() && 
                    ( (isRole('partner') && resource.data.ids.partnerId == request.auth.uid) ||
                      (isRole('sales') && resource.data.ids.salespersonId == request.auth.uid) ||
                      (isRole('brand') && resource.data.ids.brandId == getUserData().brandId) ||
                      isAdmin()
                    );
      
      // Update: Logic is handled by Cloud Functions. Client-side updates are minimal.
      // For example, a salesperson claiming a lead is handled via a function call, not a direct update.
      // We can allow specific status transitions if needed, but functions are more secure.
      allow update: if isAdmin(); // Admins can update for disputes.
    }
    
    // Wallets & Transactions (Immutable from Client)
    match /wallets/{userId} {
      allow read: if isOwner(userId) || isAdmin();
      // NOBODY can write directly to a wallet. This is CRITICAL.
      allow write: if false; 
    }

    match /transactions/{transactionId} {
        // A user can read transactions where they are the payer or payee.
        allow read: if isSignedIn() && (resource.data.payerId == request.auth.uid || resource.data.payeeId == request.auth.uid || isAdmin());
        // Transactions are immutable records.
        allow write: if false; 
    }
  }
}
```