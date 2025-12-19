# The Master Admin "Vetting & Operations" Table

This layout represents the Admin view (The Us). It consolidates the Partner applications, the active Campaigns, and the "Money in Motion."

| Section | Focus | Key Data Columns | Primary Admin Action |
| --- | --- | --- | --- |
| **Partner Vetting** | **Quality Control** | Name, Professional Title, LinkedIn Link, Quiz Score, Qualifier (Past Customer?) | **Approve / Deny / Request Info** |
| **Brand Oversight** | **Marketplace Supply** | Brand Name, Active Salespeople, Lead Fee ($10), Sale Comm ($200) | **Edit Rates / Audit Sales Team** |
| **Lead Pipeline** | **System Integrity** | Partner Name, Assigned Salesperson, Current Status, Time in Phase | **Force Status Change / Resolve Dispute** |
| **Wallet Ledger** | **Fintech Health** | Total Pending (), Total Cleared(), Referru Platform Fees Collected | **Trigger Payout / Flag Suspicious Activity** |

---

### **Integration: How Partner & Business Dashboards Connect**

This explains how an Admin action in the table above changes the view for the other two roles.

#### **1. The Partner Dashboard (The "Front End" of the Table)**

When an Admin **Approves** a Partner in the vetting table:

* **The UI Change:** Their dashboard "Unlocks." The "Application Pending" screen disappears and is replaced by their **Referral Toolbox**.
* **Status Sync:** They can now see "Available Campaigns" and generate links.

#### **2. The Business Dashboard (The "Back End" of the Table)**

When a Partner submits a lead, it appears in the **Lead Pipeline** section of the Admin table:

* **The UI Change:** The Brand's "Sales Feed" updates. A new card appears for their Salespeople to claim.
* **Status Sync:** The Brand sees a "New Referral" notification.

---

### **Defining the Lead Journey Statuses (The "Step-by-Step")**

Within that Master Table, every lead follows this specific logic.

1. **Status: `Submitted`**
* *Admin View:* New entry in "Lead Pipeline."
* *Partner View:* "Lead Sent" (Potential $210).


2. **Status: `Claimed`**
* *Admin View:* Salesperson UID attached to lead.
* *Sales View:* **$10 Liability Triggered.** Contact info revealed.


3. **Status: `Appointment_Met`**
* *Admin View:* Ledger entry created: **+$10 to Partner Wallet**.
* *Sales View:* Contact "Moved to Active CRM."


4. **Status: `Sold`**
* *Admin View:* Final Audit: **+$200 to Partner Wallet**.
* *Brand View:* Sale confirmed, ROI updated.
* *Partner View:* "Big Win! Dividend added (if applicable)."



---

### **The "Living Memory" Layout Logic**

By keeping this in a table format, the Admin is essentially watching a **conveyor belt**.

* **The Left Side** of the belt is the **Partner Application** (Vetting).
* **The Middle** is the **Salesperson Activity** (Claiming/Meetings).
* **The Right Side** is the **Brand Result** (Sales/Payouts).
