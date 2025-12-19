# Referru Dashboard & Component Architecture ("Fintech Ethos")

This document outlines the architecture for Referru's multi-tenant dashboards, designed to provide a unique experience for each user role while sharing a common design system and data source.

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
*   **Vetting as the Gatekeeper:** The `/(dashboards)/*` routes are where we manage **Marketplace Integrity**. No Partner can access the `/(dashboards)/partner` route until their `user.vettingStatus` flag is `approved` in Firestore.

---

### **2. User Type Specific Dashboard Needs**

#### **A. The Admin Dashboard: "The Gatekeeper"**

The admin's job is **Marketplace Integrity**. They are the "Judge" and the "Acquirer."

*   **Vetting Queue (Partner Approval):**
    *   **The "Applicant Card":** Shows the Partner's LinkedIn profile, their industry, and their "Referral Strategy" description.
    *   **The Trust Score Toggle:** A slider from 1–5 where the admin ranks their quality.
    *   **The "Approve" Button:** Triggers a **Firebase Cloud Function** that updates their role and sends an automated "Welcome to the Pro Tier" email.
*   **Campaign Manager (Brand Setup):**
    *   **The Rule Setter:** An interface to define the $10/$200 split for a specific brand.
    *   **The "Pro-Only" Flag:** A toggle to decide if a campaign is open to everyone or only top-tier vetted partners.
*   **Dispute Resolver (The Fintech Safety Net):**
    *   A list of "Flagged" leads. If a Salesperson says "the appointment never happened" but the Partner says it did, the admin sees the internal chat log and makes the final call on the $10.

#### **B. The Partner Dashboard: "The Earnings Engine"**

Their goal is **Passive/Active Income** and **Trust**. The UI is centered around a "Toolbox" with **"Smart Links"** and **"Asset Cards."** Each brand they are approved for gets a card that acts as a mini-business-in-a-box.

*   **The Fintech Wallet Summary:** A prominent card at the top showing:
    *   **Available Now:** Money they can cash out.
    *   **In Transit:** The $10s from recent appointments.
    *   **Pipeline Value:** Potential earnings from leads in the funnel.
*   **The Referral Toolbox (The Core Product):**
    *   **Smart Link Generator:** A unique URL (`referru.co/aunt-mary/solar-pro`) with a dropdown to add tracking for different channels (Email, LinkedIn, Text).
    *   **The "What to Say" Blurbs:** Pre-written copy for personal and professional contexts to make sharing easy and non-salesy.
*   **The Live Pipeline (The "Nudge" Center):**
    *   A real-time list of their active referrals with clear status indicators (`Pending Claim`, `Claimed by [Salesperson Name]`, `Appt. Met`).
    *   A **"Nudge Salesperson"** button appears on stalled leads, allowing the Partner to advocate for their referral.

#### **C. The Salesperson Dashboard: "The Opportunity Marketplace"**

The salesperson needs to see the lead as a valuable asset they are "buying" for $10.

*   **The Lead Feed (The "Blind" Marketplace):**
    *   **The "Blind" Lead Card (Before Claiming):** Focuses on **Intent Score** and **Context** to prove value.
        *   **Header:** "High-Intent Referral for [Brand Name]"
        *   **Intent Snapshot:** Quiz Score, Referrer Tier (e.g., "Vetted Pro"), Submission Date.
        *   **Context Blurb:** A summary from the Partner.
        *   **Locked Data:** Phone and Email are blurred or show a padlock icon.
        *   **Action Button:** **"Claim Lead & Reveal Info ($10 Fee)"** with micro-copy explaining the commitment.
    *   **The "Active" Lead Card (After Claiming):**
        *   **The Reveal:** Contact details appear instantly.
        *   **CRM Actions:** Buttons to "Set Appointment," **"Appointment Met"** (triggers $10 fee), and **"Mark as Sold"** (triggers $200 commission).
*   **The Claimed Queue:** Their personal CRM of active leads they are working.
*   **The "Liability" Ledger:** A summary view showing their current financial commitments (e.g., "Active Leads: 5", "Pending Lead Fees: $50.00").

#### **D. The Brand Dashboard: "The Profit Center"**

Their goal is **Scalable ROI**. They want to see revenue, not "clicks."

*   **Campaign Headquarters:** Where they set the "Referru Rules" ($10 per lead, $200 per sale).
*   **Sales Team Audit:** Monitoring their salespeople to ensure they aren't rejecting leads unfairly.
*   **Financial Settlement:** A monthly "Statement" showing exactly what is owed to the Referru Wallet based on the automated ledger.
*   **ROI Tracker:** A graph showing "Money Spent on Referru" vs. "Revenue Generated."
*   **The Sales Leaderboard:** Seeing which of their internal salespeople are closing the most "Referru" leads.

---

### **3. Firebase Security Rules & Vetting Logic**

```javascript
// The "Vetting" Logic for Firebase
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      // Only Admins can change the 'vettingStatus' status
      // This will require setting a custom claim 'admin: true' on the admin user's token
      allow update: if request.auth.token.admin == true;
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
