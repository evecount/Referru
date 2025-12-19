To explain this to Firebase (and to your AI coding partner), we need to define **Identity-Driven Logic**. In Firebase, everything starts with the **User Object**. By clearly defining these three roles, we ensure the security rules, the database, and the UI all act as a single unit.

Here is the explanation of the three role types, their specific needs, and why they form the core of the Referru engine.

---

### **1. The Three Roles: Specific Needs & Logic**

#### **The Partner (The Professional / "The Aunt")**

* **Ethos:** Trusted advisor. They have the "social capital" and want to monetize it without looking like a salesperson.
* **Specific Needs:**
* **Transparency:** They need to see a "Live Journey" of their referrals to ensure they aren't being cheated.
* **The Wallet:** A clear view of $10 (pending) and $200 (potential) to make the effort feel like a professional income stream.
* **Vetting Status:** Feedback on their "Pro" or "Advocate" application.



#### **The Salesperson (The User-Acquirer)**

* **Ethos:** The "Risk-Taker." They are willing to pay for quality because they know they can close it.
* **Specific Needs:**
* **Lead Claiming:** A way to "buy" the lead contact info for $10.
* **Control:** A simple toggle to mark an appointment as "Met" (releasing the $10) or "Sold" (releasing the $200).
* **Filtering:** They only want to see leads that are pre-qualified by the Partner's quiz/form.



#### **The Brand (The Business / Corporate)**

* **Ethos:** The "Payer." They want a zero-risk channel for customer acquisition.
* **Specific Needs:**
* **Reporting:** A high-level view of how much total commission is owed vs. revenue generated.
* **Team Oversight:** Managing which Salespeople are assigned to which campaigns.
* **Security:** Ensuring that commissions are only paid on genuine, confirmed sales.



---

### **2. Why This is the Core Component**

This "Triangle of Trust" is the core because it solves the **Accountability Problem** that kills most referral programs.

* **Marketing doesn't trust Sales:** Usually, marketing thinks sales wastes leads. In Referru, Sales pays $10 for the lead, so they *must* value it.
* **Partners don't trust Brands:** Usually, partners fear the brand will hide a sale. In Referru, the Partner sees the lead journey in real-time.
* **Brands don't trust Affiliates:** Usually, brands fear low-quality spam. In Referru, the "Triple-Gate" (Quiz, Vetting, Qualifier) ensures only high-quality partners can participate.

---

### **3. The "Master Identity" Schema (For Firebase Auth)**

When you set this up in Firebase, the `users` collection is the "Brain." We use **Custom Claims** in Firebase Auth to ensure a Partner can never accidentally access a Brand's sales report.

**The "Identity" Master Prompt for your build:**

> "Initialize Firebase Auth with three distinct roles: `partner`, `sales`, and `brand`. In Firestore, create a `users` collection where each document includes a `role` field. Use this role to determine which dashboard the user is redirected to after login. Create a 'Vetting' status field for Partners that defaults to 'pending'—only 'approved' Partners can generate referral links."