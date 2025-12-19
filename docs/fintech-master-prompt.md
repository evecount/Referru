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
---
### **Tiered Quiz System Addendum**

To implement the omni-channel strategy, we need a **Tiered Quiz System**. These quizzes serve as the "Technological Gate" to ensure that whether someone is an HR pro or a student, they understand the **Referru Fintech Logic** ($10/$200 split) and how to use the dashboard before they get their links.

Here is the logic and content for the **General Competency Quizzes** for each silo.

---

### **1. The "General Competency" Core (Shared by All)**

Before the specific silo questions, every applicant must pass these three "Fintech Ethos" questions to ensure they understand the money.

* **Q1: The Split Logic** — "When do you receive your first $10 credit in your Referru Wallet?"
* *Correct:* When a professional salesperson confirms they have met with my lead for an appointment.


* **Q2: The Privacy Gate** — "When is it safe to see a lead's phone number or email in the Referru system?"
* *Correct:* Only after a salesperson has 'Claimed' the lead and committed to the referral fee.


* **Q3: Dashboard Tech** — "Where do you find your unique sharing links and professional blurbs?"
* *Correct:* In the 'Partner Toolbox' tab of my dashboard.



---

### **2. The Silo-Specific Quizzes**

#### **A. The "Recruiter / HR" Tab Quiz**

*Focus: Confidentiality and Quality of Talent.*

* **Question:** "What is the most important part of referring a candidate for a role?"
* *Answer:* Ensuring the candidate is expecting a call and matches the brand’s specific job requirements.


* **Tech Check:** "How do you track if your candidate has been interviewed?"
* *Answer:* By checking the 'Live Journey' status on my Recruitment Tab.



#### **B. The "Marketer / Brand Advocate" Tab Quiz**

*Focus: Conversion and Messaging.*

* **Question:** "What makes a Referru 'Smart Link' different from a standard social media link?"
* *Answer:* It includes tracking parameters that link the lead directly to my personal Fintech Wallet.


* **Tech Check:** "Where can you find the pre-written professional blurbs for your ad campaigns?"
* *Answer:* Under the 'Assets' section of the Home Services Tab.



#### **C. The "Strategic Introducer" Tab Quiz (Finance/Real Estate)**

*Focus: Professionalism and Compliance.*

* **Question:** "As a Strategic Introducer, are you allowed to discuss specific insurance policy pricing?"
* *Answer:* No, I am a connector only; I leave all technical and legal discussions to the vetted brand experts.


* **Tech Check:** "How do you handle a high-net-worth client's sensitive documents?"
* *Answer:* I never upload them to Referru; I instruct the client to use the Brand's secure portal.



#### **D. The "Referral Specialist" Tab Quiz (General/Retiree/Gig)**

*Focus: Community Trust.*

* **Question:** "What should you do before submitting a neighbor's info for a Solar or Roofing lead?"
* *Answer:* Ask for their explicit permission to have a specialist reach out to them.



---

### **3. Admin Review UI: The "Quiz Results" View**

In the **Master Admin Table**, the "Quiz" column will now show a color-coded status for each applicant:

* **Green Check:** Passed all core and silo-specific questions (Ready for instant approval).
* **Yellow Circle:** Passed core but failed silo-specific (Approved for "General" but needs more vetting for "Strategic").
* **Red Cross:** Failed core (Needs a "Retake" email).

---

### **How this explains the "Multi-Tab" to Firebase:**

> "Initialize a `quizzes` collection. When a user completes a quiz, write a document to `quiz_attempts` with `score`, `timestamp`, and `siloTag`. If `score >= 80%`, trigger a Cloud Function to update the user's `unlockedTabs` array in their profile, granting them access to that specific dashboard section."

---
### **Dynamic Welcome Email Addendum**

To implement the omni-channel recruitment strategy, we need a **Dynamic Welcome Email** that bridges the gap between the specific job someone applied for (the "Silo") and the broader Referru "Multi-Tab" platform.

This email uses conditional logic to ensure that an HR professional feels like they are entering a Recruitment partnership, while a student or retiree feels they are entering a community referral role.

---

### **The Dynamic "Multi-Path" Welcome Email**

**Subject:** Welcome to Referru: Next Steps for your **[Job_Role]** Application

**Body:**

Hi **[Partner_Name]**,

Thank you for applying for the **[Job_Role]** position through **[Source]**. We’ve reviewed your initial profile and are excited to move you to the **Certification Phase** of the Referru Partnership.

**Why you’re here:**
You applied as a **[Silo_Name]**, and we believe your background is a perfect fit for our **[Silo_Tab_Name]** sector. However, as a Referru Partner, you aren't limited to just one area. Once you are certified, you will have the option to unlock multiple "Income Tabs" in your dashboard.

**Your Immediate Next Steps:**

1. **Log In to Your Dashboard:** [Link to Partner Portal]
2. **Complete the [Silo_Name] Competency Quiz:** To ensure you understand our $10/$200 fintech model and the specific requirements for your role, please complete the short knowledge check.
3. **Unlock Your First Tab:** Once you pass, your **[Silo_Tab_Name]** will be live, and you can begin generating your first professional introductions.

**[Start Your Certification Quiz]**

**The Referru Ethos:**
We are the "Salesforce for Marketing." Whether you are referring a top-tier candidate for an HR role or a neighbor for home services, our platform provides the professional ledger and digital wallet to ensure you are paid for the value of your network.

We look forward to seeing you in the marketplace.

Best regards,

**The Referru Team**

---

### **The Firebase Logic for the "Multi-Path" Email**

To make this automated, your backend needs to track the "Entry Point" of every user.

* **Step 1:** When a user signs up via a specific Job Post URL, the `source` and `initialRole` are saved to their `users` document.
* **Step 2:** A Firebase Trigger (Cloud Function) detects the new user and pulls the specific `Silo_Name` and `Silo_Tab_Name` based on their `initialRole`.
* **Step 3:** The email is sent via an integration (like SendGrid or Mailgun), populating the brackets `{{}}` with their specific career path.
---

### **The Partner Bio-Card & Asset Library Addendum**

Since you are running an **omni-channel recruitment strategy** across HR, Marketing, and Strategic silos, the **Partner Bio-Card** is the ultimate "Trust Accelerator."

In high-ticket industries like Real Estate or Insurance, a cold link feels like spam. The Bio-Card turns that link into a **digital warm introduction**.

---

### **1. The Partner Bio-Card: "The Digital Concierge"**

This is a clean, mobile-optimized landing page that a lead sees *after* clicking the Partner’s Smart Link. It bridges the gap between the "Aunt" (who they trust) and the Brand (who they don't know yet).

#### **The Layout (Top to Bottom):**

* **The Trusted Face:** Partner’s professional headshot, name, and title (e.g., *"Mary Smith, Senior HR Consultant"*).
* **The Personal Endorsement:** A short text block: *"I’ve personally vetted [Brand Name] for my own network. I'm connecting you with them because they specialize in exactly what you mentioned."*
* **The "Why Them?" Section:** 3 Bullet points about the Brand (from your Asset Library).
* **The Call to Action:** A simple form: *"Click here to have [Brand]'s specialist reach out to you."*
* **The Privacy Seal:** *"Your info is only shared with [Brand]. Powered by Referru."*

---

### **2. The Smart Link Asset Library (The "Copy-Paste" Vault)**

Inside each "Tab" (HR, Strategic, etc.), the Partner needs the right words. We provide a library of **Pre-Written Blurbs** so they don't have to think.

| Asset Type | Tone / Style | Example Copy |
| --- | --- | --- |
| **The "Direct" Text** | Quick & Casual | "Hey [Name], I know you're looking for [Service]. I'm a partner with [Brand] and they are top-tier. Check out my link for a direct intro: [Bio-Card Link]" |
| **The "HR" Professional** | Formal & Career-focused | "In my capacity as a recruiter, I've seen many firms, but [Brand] stands out for their [Benefit]. I've set up a concierge link for you here: [Bio-Card Link]" |
| **The LinkedIn Post** | Authority-Building | "I’m proud to announce I’ve joined the Strategic Partner network for [Brand]. If my network needs a warm intro to their leadership, DM me or use my portal." |

---

### **3. Admin UI: The "Asset Manager"**

In your **Master Admin Table**, under the "Brand Management" section, you control what goes into these libraries.

* **The Builder:** You (or the Brand) upload the headshots and blurbs for each campaign.
* **Template Logic:** You can set "Global Blurbs" that apply to all silos, or "Silo-Specific Blurbs" that only appear for the HR or Strategic partners.

---

### **4. Firebase Logic: The "Identity" Injection**

For the Bio-Card to be "Smart," it must dynamically pull data from two different collections in Firebase.

> **The Master Prompt Logic:**
> "Create a `bio_cards` route that takes a `partnerId` and `campaignId`.
> 1. Fetch `partnerName`, `title`, and `photoURL` from the `users` collection.
> 2. Fetch `brandLogo`, `brandValueProps`, and `brandColor` from the `campaigns` collection.
> 3. Render a unified landing page that combines these two identities.
> 4. When the form is submitted, the resulting `lead` must automatically be tagged with both the `partnerId` and `brandId`."
> 
> 
