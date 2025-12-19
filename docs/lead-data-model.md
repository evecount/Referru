To convince Firebase (and any future developers or investors), the **Lead Data Model** must act as the "Single Source of Truth." In a system where a Partner sends a lead, a Salesperson claims it, and a Brand pays for it, the data model needs to track the hand-offs perfectly.

In Firebase (Firestore), we want a **Document** that evolves. Here is how that "Lead" object should look to support your $10/$200 logic without becoming a nightmare to manage.

---

### **The "Referru Lead" Document Schema**

This document lives in the `leads` collection. It contains "Public" info (for everyone) and "Protected" info (revealed only after the fee is triggered).

#### **1. Identity & Routing**

* **`id`**: Unique Lead ID.
* **`campaignId`**: Link to the Brand's campaign.
* **`partnerId`**: The UID of the "Aunt" or Professional who referred them.
* **`brandId`**: The UID of the company providing the service.
* **`salespersonId`**: (Initially `null`) The UID of the salesperson who claims it.

#### **2. The Customer Data (The Value)**

* **`customerName`**: "John Doe" (Visible to all).
* **`interestLevel`**: "High" (Based on the Quiz/Form).
* **`protectedData`**: {
* `email`: "john@email.com",
* `phone`: "555-0199"
* }  *— This object is hidden by Security Rules until claimed.*



#### **3. The "Ethos" Status Trackers**

* **`status`**: `submitted` | `claimed` | `appointment_met` | `sold` | `rejected`.
* **`financialState`**:
* `leadFeeStatus`: `none` | `pending` | `paid` (The $10).
* `saleFeeStatus`: `none` | `pending` | `paid` (The $200).



#### **4. The Timeline (For Accountability)**

* **`createdAt`**: When the referral was sent.
* **`claimedAt`**: When the Salesperson committed to the $10.
* **`convertedAt`**: When the sale was closed.

---

### **How this Schema Enforces your Business Model**

1. **The "Claim" Event:** When the Salesperson clicks "Claim," the `salespersonId` is updated. Firebase Security Rules detect this change and **unlock** the `protectedData` (phone/email). At the same moment, the `leadFeeStatus` moves to `pending`.
2. **The "Appointment" Event:** When the Salesperson marks the appointment as "Met," the $10 is officially "Earned" by the Partner.
3. **The "Sold" Event:** When the status hits `sold`, the `saleFeeStatus` moves to `pending`, notifying the Brand that the $200 commission is now due to the Partner.

---

### **Why this is "Fintech-Ready"**

Even if you don't build a complex wallet today, this schema keeps a **perfect audit trail**. If a Brand asks, *"Why do I owe this person $2,000?"* you can show them exactly 10 Lead Documents where the status is `sold` and the `partnerId` matches.

### **Master Prompt Snippet for Firebase:**

> "Create a `leads` collection where customer contact info is stored in a `protectedData` field. Use Firestore Security Rules to ensure `protectedData` is only readable if `request.auth.uid == resource.data.salespersonId`. A Lead status change to 'claimed' must automatically assign the current user's UID to the `salespersonId` field."