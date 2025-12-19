# The "Dual-Perspective" Lead Card UI Design

This document outlines the UI and UX for the core Lead Card component, which displays lead information differently depending on the authenticated user's role (Partner or Salesperson).

---

### **Core Principle: Dual-Perspective Design**

Even though both users are viewing the same underlying `lead` document, their intent and relationship to the data are different. The UI must reflect this financial "give and take."

#### **1. The Partner's View (The "Earnings" Perspective)**

The Partner needs to see potential, progress, and trust. Their view is about the opportunity.

*   **Top Header:** Customer Name + Service Interest (e.g., "Jane Smith - Solar Panel Install").
*   **Financial Badge:** A clear, prominent indicator showing the total potential earnings (e.g., **"Potential: $210"**).
*   **Progress Tracker:** A horizontal stepper or timeline component visualizing the lead's journey:
    *   `Submitted` → `Claimed` → `Appointment Met` → `Sold`
*   **Primary Action:** "Message Salesperson" (becomes active once a lead is claimed) to allow for gentle nudges or providing additional context.

#### **2. The Salesperson's View (The "Investment" Perspective)**

The Salesperson needs to see the lead as a valuable asset they are purchasing. Their view is about action and ROI.

*   **Before Claiming:**
    *   Shows Customer Name, Interest Level, and other non-sensitive data.
    *   Contact information (email, phone) is visibly blurred, redacted, or hidden.
    *   A prominent primary action button: **"Claim Lead for $10"**.
*   **After Claiming:**
    *   Contact info is immediately revealed (e.g., "Click to Call," "Click to Email" buttons).
    *   A clear disclaimer is visible: *"By claiming, you agree to a $10 lead fee upon appointment completion."*
    *   **Primary Action:** A button to "Mark Appointment Complete." This action triggers the $10 payout and should have a confirmation step.
    *   **Secondary Action:** A button to "Mark as Sold." This action triggers the larger $200 commission payout.

---

### **Common UI Elements (The Shared Visual Language)**

To maintain a consistent, professional, "Fintech" feel across the platform, the following design system elements are used:

| Element | Style / Color | Meaning |
| --- | --- | --- |
| **Status Badge** | `Green` | Sale Closed (Money Cleared) |
| **Status Badge** | `Purple` | Claimed (Lead is actively being worked) |
| **Status Badge** | `Yellow` | Pending (New, unclaimed referral) |
| **Status Badge** | `Red` | Disputed or Rejected |
| **Currency Font** | Bold, Monospace | Used for all dollar amounts ($10, $210) to give a clean, financial feel. |

---

### **Technical Implementation Notes**

*   **Real-time Updates:** This component will be powered by a Firestore `onSnapshot` listener. When a salesperson updates a lead's status, the partner's view of that same lead card must update instantly on their screen without requiring a page refresh.
*   **Role-Based Rendering:** The component will receive the current user's role as a prop and conditionally render either the Partner view or the Salesperson view.
*   **Security:** The frontend will only display data. The security rules in Firestore are the ultimate enforcer of who can see and edit what. The UI should reflect these rules (e.g., hiding contact info that the rules would block anyway).