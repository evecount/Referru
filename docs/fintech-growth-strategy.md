# Referru: Fintech Growth Strategy - The Digital Wallet

To build Referru into a true **Fintech** platform, the distinction between "easier" and "better" depends on whether you want a simple marketing tool or a high-valuation financial engine.

### **The "Loyalty Dividend" Logic: 2 Paths**

#### **1. The Easier Way: The "Commission Multiplier"**

This is a standard marketing automation approach.

* **How it works:** When a past customer makes a referral, the database checks their `isPastCustomer` flag. If `true`, it simply adds a percentage to their $200 sale commission (e.g., $200 + $50 bonus).
* **Why it’s easier:** It requires no complex ledger. It’s just a calculation done at the moment the sale is marked "Complete."
* **Pro:** Very fast to build in Firebase.
* **Con:** It feels like a one-off "bonus," not a "dividend."

#### **2. The Fintech Way: The "Digital Wallet" (Ledger System)**

This is what makes you a **Fintech**. Instead of just "paying out," Referru maintains a **User Balance (Wallet)** for every affiliate.

* **How it works:**
* The $10 and $200 aren't sent to a bank account immediately. They are "deposited" into a **Referru Digital Wallet**.
* **Dividends:** Past customers don't just get a bonus; they get **accrued dividends** (e.g., a small % of the brand's quarterly growth from their referrals) that sit in their wallet.


* **Why it’s Fintech:** You are now managing "stored value." You can offer features like "Instant Cashout" (for a small fee) or "Reinvest in Brand Credits."
* **Pro:** This massively increases your company’s valuation. Investors love "Wallet" companies because the money stays in your ecosystem longer.
* **Con:** Requires a more rigorous **Transactions Collection** (a double-entry ledger) to ensure no money "disappears" in the code.

---

### **Which should you choose?**

| Feature | **Multiplier (Easier)** | **Digital Wallet (Fintech)** |
| --- | --- | --- |
| **Effort** | Low (1-2 days) | Medium (1-2 weeks) |
| **User Feel** | "I got a bonus check." | "I have an account with Referru." |
| **Trust** | Lower (Transaction is hidden) | Higher (They see their balance grow daily) |
| **Exit Strategy** | "Affiliate Tool" | **"Financial Infrastructure" (High Value)** |

**Recommendation:** Since you are calling this **"Salesforce for Marketing"** and targeting **"Mature Professionals,"** go with the **Digital Wallet**.

Professionals (like "everyone's aunt") appreciate seeing a "Balance" they can manage. It makes the "Dividends" feel real—like an investment portfolio—rather than just a random marketing kickback.

---

### **Firebase Schema for the "Fintech" Wallet**

To do this, we add one more collection to our Master Prompt plan:

#### **`wallets` (Collection)**

* `userId`: (Link to user)
* `currentBalance`: number (e.g., $1,250.00)
* `pendingBalance`: number (The $10s that haven't been "vetted" yet)
* `totalEarnedToDate`: number

#### **`transactions` (Collection) — The Double-Entry Ledger**

* `walletId`: string
* `amount`: number (Positive for earnings, negative for cashouts)
* `type`: `lead_fee` | `sale_commission` | `dividend_bonus` | `payout`
* `status`: `pending` | `cleared` | `failed`

---

### **The "Ethos" Upgrade**

By choosing the **Wallet**, your "Loyalty Qualifier" becomes much more powerful. You can tell past customers:

> *"Since you've bought this service before, you don't just get commissions; you've unlocked a **Dividend Wallet**. Your earnings grow as the brand grows."*
