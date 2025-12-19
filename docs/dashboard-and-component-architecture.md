# Referru Dashboard & Component Architecture

To rebuild Referru with the new "Fintech Ethos," we need to establish a **Common Core** of components that every user sees, and then branch out into the highly specialized dashboards for the **Platform Owner (You)**, the **Brand**, and the **Partner**.

Think of this as a "Single Source of Truth" architecture. Every user is looking at the same data (the "Lead"), but they see different angles of it.

---

### **1. The Common Core (Shared Components)**

Regardless of user type, these components provide the "Salesforce" feel and ensure consistency.

* **The Ledger/Transaction Feed:** A standardized table showing a history of financial movements.
* **The Status Badge System:** A unified set of colors for the lead journey:
  * `Pending` (Yellow), `Vetted` (Blue), `Claimed` (Purple), `Sold` (Green), `Disputed` (Red).
* **The Wallet Summary Card:** A high-level header component showing `Available Balance`, `Pending Dividends`, and `Total Earnings`.
* **Auth & Profile Management:** Standardized Firebase Auth flows with role-based redirection.

---

### **2. User Type Specific Needs**

#### **A. US (Referru Admin / Platform Owners) - "The Gatekeeper"**

Your job is **Marketplace Integrity**. You are the "Judge" and the "Acquirer."

*   **Vetting Queue (Partner Approval):**
    *   **The "Applicant Card":** Shows the Partner's LinkedIn profile, their industry, and their "Referral Strategy" description.
    *   **The Trust Score Toggle:** A slider from 1–5 where you rank their quality.
    *   **The "Approve" Button:** Triggers a **Firebase Cloud Function** that updates their role and sends an automated "Welcome to the Pro Tier" email.
*   **Campaign Manager (Brand Setup):**
    *   **The Rule Setter:** You define the $10/$200 split for a specific brand.
    *   **The "Pro-Only" Flag:** A toggle to decide if a campaign is open to everyone or only your top-tier vetted partners.
*   **Dispute Resolver (The Fintech Safety Net):**
    *   A list of "Flagged" leads. If a Salesperson says "the appointment never happened" but the Partner says it did, you see the internal chat log and make the final call on the $10.

#### **B. BUSINESSES (The Brands) - "The Corporate View"**

Their goal is **Scalable ROI**. They want to see revenue, not "clicks."

*   **ROI Tracker:** A graph showing "Money Spent on Referru" vs. "Revenue Generated."
*   **The Sales Leaderboard:** Seeing which of their internal salespeople are closing the most "Referru" leads.
*   **Campaign Builder:** A wizard to set the "Rules" (e.g., $10 per appointment, $200 per sale).
*   **Sales Team Management:** A sub-view to invite and manage their own internal salespeople.
*   **Conversion Approval:** A feed where they (or their sales team) mark leads as "Sold" to trigger the $200 payout.

#### **C. PARTNERS / REFERRERS (The "Aunts" & Professionals) - "The Aunt's Toolbox"**

Their goal is **Passive/Active Income** and **Trust**.

*   **The Share Center:** A clean UI to copy links or QR codes for different brands.
*   **The Ledger:** A simple list showing:
    *   *John D.* -> **Status:** Claimed ($10 Pending)
    *   *Sarah K.* -> **Status:** Sold ($200 Earned)
*   **The "Nudge" Feature:** A button to send a pre-written text to their referral: *"Hey Sarah, just checking if the Solar guy reached out yet!"*
*   **The Triple-Gate Onboarding:**
    1.  **Quiz Module:** Interactive component to prove brand knowledge.
    2.  **Professional App:** File upload for credentials/LinkedIn.
    3.  **Loyalty Verification:** A "Check my Email" button to scan for past purchases.
*   **Lead Journey Map:** A visual timeline for every person they referred, so they know exactly where their $200 is in the pipeline.

#### **D. The Salesperson Dashboard: "The Lead Feed"**

*   **The Blind Marketplace:** They see a list of available leads with "Intent Scores" (e.g., "Customer is 90% ready to buy").
*   **The Paywall:** A "Unlock Contact" button. Clicking this triggers the $10 ledger entry.
*   **The Outcome Toggle:** A simple "Did you meet?" Yes/No.

---

### **Firebase Security Rules Vetting Logic**

```javascript
// The "Vetting" Logic for Firebase
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      // Only Admins can change the 'vettingStatus' status
      allow update: if request.auth.token.admin == true; // Requires custom claims for 'admin'
      // Users can read their own vetting status
      allow read: if request.auth.uid == userId;
    }
    
    match /leads/{leadId} {
      // Only Vetted Partners can CREATE leads
      allow create: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.vettingStatus == 'approved';
    }
  }
}
```