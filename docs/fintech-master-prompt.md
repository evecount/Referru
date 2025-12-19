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

### **The Multi-Tab Partner Dashboard Addendum: "The Portfolio View"**

This vision of the **"Multi-Tab Partner"** is what officially moves Referru from a "referral app" to a **Platform**. You are giving the "Professional Aunt" an actual portfolio of income streams. By organizing the dashboard into "Tiers" or "Sectors," you allow a Partner to be a **Home Services Advocate** in the morning and a **Strategic Real Estate Introducer** in the afternoon—all while using the same Wallet and the same Ledger.

Instead of a long, messy list of links, the Partner sees their opportunities organized by **Asset Class**.

| Tab / Sector | The "Aunt" Vibe | The Logic | Financial Potential |
| --- | --- | --- | --- |
| **Home & Wellness** | "I know a great guy..." | Low-friction referrals for solar, roofing, or clinics. | $10 Lead / $200 Sale |
| **Strategic Finance** | "Let me connect you..." | High-trust introductions for Insurance & Mortgages. | $50 Lead / $500+ Sale |
| **Career & Talent** | "You should work here..." | Referring people for the very roles we just drafted. | $100+ Placement Bonus |

---

### **The "Compliance-First" Quiz Logic (The Gate for the Tabs)**

To unlock these different "Tabs," the Partner must pass a specific **Knowledge & Compliance Quiz**. For Real Estate and Insurance, this is your legal shield.

#### **1. The "Non-Licensed" Protocol**

The quiz ensures the Partner understands they are **not** an agent.

* **Question:** "A friend asks for specific insurance policy pricing. Do you give it to them?"
* **Correct Answer:** "No. I tell them I am only the Introducer and let the licensed expert handle the pricing."

#### **2. The "Privacy" Protocol**

Ensuring they don't share sensitive data without permission.

* **Question:** "When submitting a lead for Real Estate, when is it appropriate to enter their contact info?"
* **Correct Answer:** "Only after I have received their explicit verbal or written consent to be contacted by the firm."

---

### **The Backend "Unlock" Mechanism**

In your **Admin Table**, you won't just see "Approved." You will see **"Certifications"** for each Partner.

**The Master Prompt Logic for this "Multi-Tab" System:**

> "In the `users` collection, add an `unlockedSectors` array (e.g., `['home_services', 'real_estate']`). When a Partner passes a `quiz` associated with a specific `sectorId`, a Cloud Function must:
> 1. Add that `sectorId` to their `unlockedSectors` array.
> 2. Update their Dashboard UI to display the corresponding 'Tab'.
> 3. Grant them access to generate 'Smart Links' for campaigns within that sector."
> 
---

### **Why this is the "Salesforce for Marketing"**

By building it this way:

* **For the Partner:** It feels like they are "leveling up" their business.
* **For the Brand:** They know only "Certified" partners are sending them leads.
* **For the Us (Admin):** You can track which sectors are the most profitable and recruit more "Aunts" for those specific tabs.
---
### **The Admin Quiz Review UI: "The Certification Desk"**

In your **Master Admin Table**, a new notification will appear when a Partner completes a "Strategic" quiz. Clicking it opens the **Audit View**.

#### **The Audit Card Components:**

* **Attempts & Timing:** Did they pass in 2 minutes (likely guessed) or 10 minutes (actually read the compliance material)?
* **The "Red Flag" Filter:** The UI highlights specific "Critical Compliance" questions. If they missed the question about *"Sharing private data without consent,"* even if they got 90% overall, you might want to manually review them.
* **The LinkedIn Correlation:** A side-by-side view of their LinkedIn profile and their quiz answers. (e.g., Does their experience match the level of sophistication in their answers?)

---

### **The "Compliance-First" Quiz Content (Real Estate & Insurance Tab)**

This is the actual content you’ll load into the **Campaign Builder** for high-ticket sectors.

**Question 1: The Role Definition**

* **Prompt:** As a Referru Partner, what is your legal relationship to the Real Estate/Insurance Brand?
* **Options:**
* A) I am a licensed sub-agent.
* B) I am an independent **Strategic Introducer** only. (Correct)
* C) I am a member of their sales team.

**Question 2: Handling Sensitive Info**

* **Prompt:** A client sends you their Social Security Number or private financial statements. What do you do?
* **Options:**
* A) Upload it to the Referru Lead notes.
* B) **Immediately delete it** and instruct them to provide it only to the licensed professional via the Brand's secure portal. (Correct)
* C) Keep it for my records.

**Question 3: The "Anti-Sales" Clause**

* **Prompt:** Your referral asks, "Which insurance policy is best for me?"
* **Options:**
* A) I give them my personal opinion.
* B) I say, "That is a great question for the licensed expert I'm connecting you with." (Correct)

---

### **The Backend Logic: "Auto-Tiering"**

Based on the Quiz results, the Admin UI allows you to "Tier" the Partner.

* **Silver Tier:** Passed the quiz. (Standard $10/$200).
* **Gold Tier:** Passed with 100% + Verified LinkedIn Experience. (Unlocked higher commissions or "Override" bonuses).
