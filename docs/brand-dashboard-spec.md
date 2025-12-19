# The Brand Dashboard: "The ROI Command Center"

The **Brand Dashboard** is the "Command Center" for the business owner. Its primary purpose is to prove that Referru is their most profitable marketing channel.

For a Brand, the "Ethos" is **Zero-Risk Growth**. They only care about two things: Are the leads good, and what is my actual ROI?

---

### **The Brand Dashboard: "The ROI Command Center"**

#### **1. The High-Level Metrics (The "Proof")**

At the very top, the Brand needs to see the macro-value of the Referru network.

* **Total Revenue Generated:** The gross sales value from Referru referrals.
* **Total Commissions Paid:** The sum of all $10 and $200 payouts.
* **Effective CAC (Customer Acquisition Cost):** A live calculation of exactly what it costs them to acquire a customer through this channel.
* **Referral-to-Sale Conversion Rate:** How "hot" the leads are coming from the Vetted Partners.

---

### **2. Campaign Management (The "Rules")**

This is where the Brand sets the financial boundaries that you (the Admin) approve.

* **Active Campaigns:** A list showing the current $10/$200 split.
* **Partner Roster:** A list of the "Vetted Partners" currently assigned to their brand.
* *Note:* The Brand can see the Partners' professional titles (e.g., "Accountant," "Real Estate Agent") but not their personal contact info, maintaining the platform's integrity.


* **Sales Team Management:** A tool to invite their internal salespeople via email and track their individual performance.

---

### **3. The Sales Audit Feed (The "Verification")**

This is a table of all leads currently in the system, specifically for the Brand owner to keep an eye on their sales team.

* **Column 1:** Lead Name.
* **Column 2:** Assigned Salesperson.
* **Column 3:** Partner Source (The "Aunt").
* **Column 4:** **Status Toggle.** While the Salesperson usually clicks "Sold," the Brand owner has the "Master Switch" to confirm a sale if there is a dispute or a manual entry needed.

---

### **4. The Settlement Ledger (The "Fintech" Statement)**

Once a month, the Brand needs to settle their "Referru Tab."

* **Itemized Billing:** A list of every $10 and $200 triggered that month.
* **Automated Invoicing:** A button to download a professional PDF for their accounting department.
* **Fund Wallet:** A way for the Brand to pre-load a "Float" of money into their Referru account so payouts to Partners happen instantly.

---

### **How this Connects to the Admin Table**

In your **Master Admin Table**, you are watching the Brand's health.

* If a Brand has **$0 in their Float**, you get an alert to reach out.
* If a Brand's sales team is rejecting 90% of leads, you can investigate if the leads are bad or if the sales team is "lazy."
* **The Us (Admin) Action:** You can pause a Brand's campaign if they aren't paying their Partners on time, protecting the "Trust" of the Aunts.

---

### **The Logic for Firebase:**

> "The Brand Dashboard must aggregate `totalRevenue` by summing all leads with `status: 'sold'`. It should provide a 'Team Management' view where the Brand can invite users with the `sales` role. Security Rules must allow the Brand to read all `leads` and `transactions` associated with their `brandId`, but they cannot modify the `amount` of a transaction once it is cleared."