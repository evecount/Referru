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

#### **A. US (Referru Admin / Platform Owners)**

Your job is **Marketplace Integrity**. You are the "Judge" and the "Acquirer."

* **Vetting Queue:** A list of "Professional Partner" applications. You need a "Compare" view (Application Data vs. LinkedIn URL).
* **Dispute Resolver:** A UI to step into a Lead record if a Brand and Partner disagree on a sale.
* **Revenue Overview:** A "Meta-Dashboard" showing platform-wide volume, transaction fees earned, and total value moving through the wallets.
* **Acquisition Pipeline:** Tracking for "Brand Leads"—companies you are currently pitching to join Referru.

#### **B. BUSINESSES (The Brands)**

Their goal is **Scalable ROI**. They want to see revenue, not "clicks."

* **Campaign Builder:** A wizard to set the "Rules" (e.g., $10 per appointment, $200 per sale).
* **Sales Team Management:** A sub-view to invite and manage their own internal salespeople.
* **Conversion Approval:** A feed where they (or their sales team) mark leads as "Sold" to trigger the $200 payout.
* **ROI Calculator:** Real-time reporting showing "Total Payouts" vs. "Total Revenue Generated."

#### **C. PARTNERS / REFERRERS (The "Aunts" & Professionals)**

Their goal is **Passive/Active Income** and **Trust**.

* **The Triple-Gate Onboarding:**
    1. **Quiz Module:** Interactive component to prove brand knowledge.
    2. **Professional App:** File upload for credentials/LinkedIn.
    3. **Loyalty Verification:** A "Check my Email" button to scan for past purchases.
* **The Referral Toolbox:** Clean cards for each brand they are approved for, containing their unique "Deep Link" and shareable professional blurbs.
* **The "Dividend" Tracker:** A special section of the wallet that shows recurring bonuses from their "Advocate" status.
* **Lead Journey Map:** A visual timeline for every person they referred, so they know exactly where their $200 is in the pipeline.

---

### **3. The Use-Case Scenarios (The Living Memory)**

| Scenario | What Happens in the UI? |
| --- | --- |
| **Partner Refers a Lead** | Partner sees a new entry in "My Referrals" with status `Pending`. |
| **Salesperson Claims Lead** | Salesperson's dashboard updates; they see the $10 "Liability" added. Lead info is revealed. |
| **Appointment Happens** | Salesperson clicks "Appointment Complete." Partner's wallet shows +$10 in `Pending`. |
| **Sale is Closed** | Salesperson clicks "Mark as Sold." Firebase Cloud Function splits the logic: Brand pays $200, Partner gets $200 + potential Dividend. |
