This is the "Fintech-Grade" version of the Referru Master Prompt. By incorporating a **double-entry ledger** and a **Digital Wallet**, you shift from being a "referral app" to a **financial ecosystem**. This is where the real valuation lies for investors.

---

### **The Updated Master Prompt: Referru "Fintech" Edition**

> **Role:** You are a Senior Full-Stack Architect specialized in Next.js, Tailwind CSS, and **Firebase Fintech Infrastructure**.
> **Project Goal:** Build "Referru"—the Salesforce for Marketing. A platform connecting Brands, Salespeople, and Mature Professional Partners using a triple-gate onboarding system and a Digital Wallet ledger.
> **1. The User Ethos & "Triple-Gate" Onboarding:**
> * **Entry 1: Quiz.** Basic engagement for general users.
> * **Entry 2: Vetting.** Job application for Professionals (requires Admin approval to unlock $10/$200 rates).
> * **Entry 3: Qualifier.** Automatic "Advocate" status if the user's email exists in the 'Sales' records (Past Customers). This unlocks the "Loyalty Dividend."
> 
> 
> **2. The Fintech Payment Architecture:**
> * **Digital Wallet:** Every user has a `wallet` document. Do not just "pay out"; maintain a `balance`, `pendingBalance`, and `totalEarned`.
> * **Double-Entry Ledger:** Every financial movement must create a record in a `transactions` collection.
> * **Fee Logic:** >     * When a Salesperson claims a Lead ($10), it is marked as `pending` in the Partner's wallet.
> * When a Brand confirms a Sale ($200), it moves to `cleared`.
> * **Loyalty Dividend:** Past customers earn a recurring or bonus "Dividend" calculated via Firebase Cloud Functions.
> 
> 
> 
> 
> **3. Technical Stack & Security:**
> * **Frontend:** Next.js (App Router), Tailwind CSS.
> * **Backend:** Firebase (Firestore, Auth, Cloud Functions).
> * **Strict Security Rules:** No user can manually update their `wallet` balance. Balances must only be updated via server-side **Cloud Functions** triggered by lead status changes (e.g., `status: "claimed"` -> credit Partner wallet).
> * **Data Privacy:** Customer contact info in the `leads` collection must be hidden behind a security rule until the Salesperson's `uid` is attached to the lead.
> 
> 
> **Instructions:** > 1. Design the Firestore Schema for `users`, `wallets`, `leads`, and `transactions`.
> 2. Create the "Wallet" component logic that displays real-time earnings.
> 3. Provide the Next.js folder structure for a three-sided dashboard (Brand, Sales, Partner).

---

### **The "Ethos" Breakdown (For your records)**

By using this prompt, you are building three critical trust-building features:

1. **The Live Balance:** When "everyone's aunt" logs in, she doesn't see a list of links; she sees a **Dollar Amount**. This feels like a bank account, which keeps her engaged.
2. **The Immutable Ledger:** Because you are using Firebase Cloud Functions to update the wallet (and locking the wallet collection with Security Rules), you can prove to Brands that the data hasn't been tampered with. It's "Inventorized Invoicing."
3. **The Qualifier Loop:** By checking for past customers automatically, you turn your platform into a **Loyalty Engine**. This is a massive selling point for Brands because you are helping them retain customers while turning them into a sales force.
