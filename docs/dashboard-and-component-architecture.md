# Referru Dashboard & Component Architecture ("Fintech Ethos")

To rebuild Referru with the new "Fintech Ethos," we need a structure that supports **multi-tenancy**. This means the app "feels" like a different product depending on who logs in. This architecture prioritizes role-based logic and the "Digital Wallet" concept shared across components.

---

### **1. Next.js 15 (App Router) Folder Structure**

This structure ensures that the **Brand**, **Sales**, and **Partner** dashboards are completely isolated for security, but share the same design system.

```text
/src
  /app
    /(auth)              <-- Login, Multi-step Application Form (The Job App)
    /(dashboards)
      /partner           <-- The "Aunt" View: Referrals, Wallet, Toolbox
      /sales             <-- The Sales View: Lead Feed, Claiming, CRM
      /brand             <-- The Business View: Campaign Mgmt, ROI Reports
      /admin             <-- Our View: Vetting Queue, Dispute Resolution
    /api
      /stripe-webhooks   <-- For Payouts/Fintech logic later
  /components
    /layout              <-- Sidebar, Navbar, UserNav (Shared)
    /shared              <-- WalletCard, LedgerTable, LeadStatusBadge
    /forms               <-- JobApplicationForm, QuizComponent
    /leads               <-- LeadCard (The Multi-Perspective UI)
  /lib
    /firebase            <-- config.js, firestore.js, auth.js
    /utils               <-- currencyFormatter.js, dateUtils.js
  /services              <-- Firestore listeners (Real-time Ethos)
```

**Why This Structure Matters:**

*   **Atomic Design:** By putting the `LeadCard` in a shared `/components/leads` folder, we can pass a `view` prop (e.g., `<LeadCard view="sales" />`). The card then knows to show the "Claim" button instead of the "Earnings" summary.
*   **Vetting as the Gatekeeper:** The `/admin` folder is where you (the Us) manage **Marketplace Integrity**. No Partner can access the `/(dashboards)/partner` route until their `user.vettingStatus` flag is `true` in Firestore.

---

### **2. User Type Specific Dashboard Needs**

#### **A. The Admin Dashboard: "The Gatekeeper"**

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

#### **B. The Partner Dashboard: "The Earnings Engine"**

Their goal is **Passive/Active Income** and **Trust**.

*   **The Referral Toolbox:** A section where they grab "Smart Links" that are already pre-qualified.
*   **The Live Pipeline:** A vertical or horizontal visual tracker for every person they’ve referred.
*   **The Dividend Wallet:** A specific view showing their $10 "In-Review" earnings vs. $200 "Confirmed" earnings.
*   **The Share Center:** A clean UI to copy links or QR codes for different brands.
*   **The Ledger:** A simple list showing:
    *   *John D.* -> **Status:** Claimed ($10 Pending)
    *   *Sarah K.* -> **Status:** Sold ($200 Earned)
*   **The "Nudge" Feature:** A button to send a pre-written text to their referral: *"Hey Sarah, just checking if the Solar guy reached out yet!"*
*   **Lead Journey Map:** A visual timeline for every person they referred, so they know exactly where their $200 is in the pipeline.

#### **C. The Salesperson Dashboard: "The Opportunity Marketplace"**

*   **The Lead Feed:** A marketplace of high-intent leads. They see the "Quiz Results" (John Doe scored 95% on Solar knowledge) but no contact info.
*   **The Claimed Queue:** Their personal CRM. Once they pay the $10 "Mental Commitment," the phone/email is revealed here.
*   **The Status Toggle:** Big, clear buttons for "Appointment Met" (Triggers Partner's $10) and "Closed Sale" (Triggers Partner's $200).
*   **The Blind Marketplace:** They see a list of available leads with "Intent Scores" (e.g., "Customer is 90% ready to buy").
*   **The Paywall:** A "Unlock Contact" button. Clicking this triggers the $10 ledger entry.
*   **The Outcome Toggle:** A simple "Did you meet?" Yes/No.


#### **D. The Brand Dashboard: "The Profit Center"**

Their goal is **Scalable ROI**. They want to see revenue, not "clicks."

*   **Campaign Headquarters:** Where they set the "Referru Rules" ($10 per lead, $200 per sale).
*   **Sales Team Audit:** Monitoring their salespeople to ensure they aren't rejecting leads unfairly.
*   **Financial Settlement:** A monthly "Statement" showing exactly what is owed to the Referru Wallet based on the automated ledger.
*   **ROI Tracker:** A graph showing "Money Spent on Referru" vs. "Revenue Generated."
*   **The Sales Leaderboard:** Seeing which of their internal salespeople are closing the most "Referru" leads.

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
