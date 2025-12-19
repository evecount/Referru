
# The "Approval" Email: Setting the Professional Tone

This email is the first "official" interaction after you’ve vetted them. It needs to pivot from the "Job Application" tone to the "Partnership & Fintech" tone. It should make them feel like they’ve just been handed a key to a private vault.

---

### **The "Approval" Email: Setting the Professional Tone**

**Subject:** Welcome to Referru: Your Professional Partner Dashboard is Now Active

**Body:**

Hi **[Partner Name]**,

Congratulations. We have completed the review of your professional application, and we are excited to officially welcome you to the **Referru Private Partner Network**.

Our vetting process is selective because we prioritize high-trust relationships over "influencer" volume. Based on your background as a **[Profession/Niche]**, we believe you are perfectly positioned to provide high-value introductions to our brand partners.

### **How to Get Started (The $210 Path)**

Your account has been upgraded to **Vetted Partner** status. Here is how your first referral works:

1. **Access Your Toolbox:** [Link to Partner Dashboard]
2. **Select a Campaign:** Browse our current brand partners (Current Sale Commission: **$200**).
3. **Share Your Smart Link:** Use the professional blurbs in your dashboard to send a text or email to your contact.
4. **Watch Your Wallet:** The moment a salesperson claims your lead and meets them, you’ll see **$10.00** hit your "Pending" balance. Once they close the sale, the **$200.00** is yours.

### **The "Fintech" Advantage**

Unlike traditional referral programs, Referru is built on transparency. In your dashboard, you will see a **Live Journey** of every lead you send. You’ll know exactly when an appointment happens and exactly when your commission is cleared.

**[Log In to Your Partner Toolbox]**

We’re thrilled to have you as part of the ecosystem. Let’s start turning your social capital into a high-yield asset.

To your success,

**The Referru Team**
*Salesforce for Marketing. Professional Dividends for You.*

---

### **How this Connects to your "Living Memory" Build**

When you click "Approve" in your **Admin Vetting Table**, this email is triggered by a **Firebase Cloud Function**.

**The Backend Logic for this Email:**

* **Trigger:** `users/{uid}/vettingStatus` changes from `pending` to `approved`.
* **Action:** Fetch the user's `name` and `professionalBio` from their application.
* **Fintech Setup:** Automatically initialize their `wallet` document with `$0.00` so they see their balance the second they log in.
