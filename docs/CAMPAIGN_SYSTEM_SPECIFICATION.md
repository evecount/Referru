# Campaign System Technical Specification
*Scrum Planning Document - Core Platform Functionality*

## Current State Analysis

### Database Schema Status
✅ **Campaigns table** - Properly structured with snake_case
✅ **Users table** - Multi-user type support (admin, agency, brand, partner, contractor)
✅ **Conversions tracking** - Basic structure exists
❌ **Campaign-Partner relationships** - Missing junction table
❌ **Commission tracking** - Incomplete implementation
❌ **Campaign approval workflow** - Not implemented

### Frontend Components Status
✅ **CampaignPage.jsx** - Public campaign display
✅ **BasicCampaignForm.jsx** - Campaign creation form
✅ **BrandDashboardPage.jsx** - Basic brand interface
❌ **Campaign management workflow** - Incomplete
❌ **Partner campaign discovery** - Missing
❌ **Commission calculation system** - Not implemented

### Backend API Status
❌ **Campaign CRUD operations** - Not fully implemented
❌ **Partner enrollment in campaigns** - Missing
❌ **Conversion tracking API** - Incomplete
❌ **Commission calculation logic** - Not implemented

## Core User Stories & Acceptance Criteria

### Epic 1: Campaign Creation & Management (Brand User)
**User Story 1.1:** As a brand, I want to create a campaign so partners can promote my products.

**Acceptance Criteria:**
- Brand can create campaign with title, description, target audience
- Brand can set commission rate and reward type
- Brand can upload campaign assets (images, copy, guidelines)
- Brand can set campaign start/end dates
- Campaign goes to "pending_approval" status initially

**User Story 1.2:** As a brand, I want to manage my active campaigns.

**Acceptance Criteria:**
- Brand can view all their campaigns with status
- Brand can edit draft campaigns
- Brand can pause/unpause active campaigns
- Brand can view campaign performance metrics

### Epic 2: Partner Campaign Discovery & Enrollment
**User Story 2.1:** As a partner, I want to discover available campaigns to promote.

**Acceptance Criteria:**
- Partner can browse campaigns by category/industry
- Partner can filter campaigns by commission rate
- Partner can view campaign details and requirements
- Partner can see estimated earnings potential

**User Story 2.2:** As a partner, I want to enroll in campaigns that match my audience.

**Acceptance Criteria:**
- Partner can apply to join specific campaigns
- Partner receives unique referral link after approval
- Partner can generate multiple tracking links for different channels
- Partner can access campaign assets and guidelines

### Epic 3: Conversion Tracking & Commission System
**User Story 3.1:** As the system, I need to track when a referral converts to a sale.

**Acceptance Criteria:**
- System captures referral click with partner ID and campaign ID
- System tracks conversion when user completes target action
- System calculates commission based on campaign settings
- System prevents duplicate conversions for same user

**User Story 3.2:** As a partner, I want to see my earnings from each campaign.

**Acceptance Criteria:**
- Partner can view conversion statistics per campaign
- Partner can see pending vs confirmed commissions
- Partner can track earnings over time periods
- Partner receives notifications for new conversions

## Technical Implementation Plan

### Phase 1: Database Schema Completion
**Priority: Critical**

#### Missing Tables:
```sql
-- Campaign-Partner enrollment tracking
campaign_partners (
  id SERIAL PRIMARY KEY,
  campaign_id INTEGER REFERENCES campaigns(id),
  partner_id INTEGER REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected, paused
  application_date TIMESTAMP DEFAULT NOW(),
  approval_date TIMESTAMP,
  referral_code VARCHAR(50) UNIQUE,
  custom_landing_url VARCHAR(500),
  total_clicks INTEGER DEFAULT 0,
  total_conversions INTEGER DEFAULT 0,
  total_commission_earned DECIMAL(10,2) DEFAULT 0.00
);

-- Detailed conversion tracking
campaign_conversions (
  id SERIAL PRIMARY KEY,
  campaign_id INTEGER REFERENCES campaigns(id),
  partner_id INTEGER REFERENCES users(id),
  customer_email VARCHAR(100),
  conversion_value DECIMAL(10,2),
  commission_amount DECIMAL(10,2),
  conversion_date TIMESTAMP DEFAULT NOW(),
  status VARCHAR(20) DEFAULT 'pending', -- pending, confirmed, rejected
  referral_source VARCHAR(100), -- instagram, tiktok, email, etc.
  tracking_data JSONB -- UTM parameters, device info, etc.
);
```

### Phase 2: Core API Endpoints
**Priority: Critical**

#### Campaign Management APIs:
- `POST /api/campaigns` - Create new campaign
- `GET /api/campaigns` - List campaigns (filtered by user type)
- `PUT /api/campaigns/:id` - Update campaign
- `DELETE /api/campaigns/:id` - Delete campaign
- `POST /api/campaigns/:id/approve` - Admin approval workflow

#### Partner Enrollment APIs:
- `POST /api/campaigns/:id/apply` - Partner applies to campaign
- `GET /api/partners/campaigns` - Partner's enrolled campaigns
- `POST /api/campaigns/:id/generate-link` - Generate tracking link
- `GET /api/campaigns/:id/assets` - Download campaign assets

#### Conversion Tracking APIs:
- `POST /api/track/click` - Track referral click
- `POST /api/track/conversion` - Track conversion
- `GET /api/analytics/campaigns/:id` - Campaign performance data
- `GET /api/partners/earnings` - Partner earnings dashboard

### Phase 3: Frontend Implementation Priority

#### High Priority Components:
1. **CampaignManagementDashboard.jsx** - Brand campaign overview
2. **CampaignCreationWizard.jsx** - Multi-step campaign creation
3. **PartnerCampaignDiscovery.jsx** - Campaign marketplace for partners
4. **PartnerEarningsDashboard.jsx** - Conversion tracking and earnings
5. **ConversionTracker.jsx** - Real-time tracking component

#### Medium Priority Components:
1. **CampaignAnalytics.jsx** - Detailed performance metrics
2. **CommissionCalculator.jsx** - Preview earnings tool
3. **CampaignAssetLibrary.jsx** - Asset management
4. **ReferralLinkGenerator.jsx** - Custom link creation

### Phase 4: Business Logic Implementation

#### Commission Calculation Engine:
```javascript
class CommissionCalculator {
  static calculateCommission(campaign, conversionValue) {
    const { commission_rate, reward_type } = campaign;
    
    if (reward_type === 'percentage') {
      return (conversionValue * parseFloat(commission_rate)) / 100;
    } else if (reward_type === 'fixed') {
      return parseFloat(commission_rate);
    }
    
    return 0;
  }
  
  static validateConversion(partnerId, campaignId, customerEmail) {
    // Prevent duplicate conversions
    // Check campaign eligibility
    // Validate partner enrollment
  }
}
```

#### Referral Tracking System:
```javascript
class ReferralTracker {
  static generateTrackingLink(partnerId, campaignId, source = 'direct') {
    const trackingCode = `${partnerId}-${campaignId}-${Date.now()}`;
    return `${process.env.BASE_URL}/ref/${trackingCode}?source=${source}`;
  }
  
  static async trackClick(trackingCode, metadata) {
    // Store click data
    // Update campaign statistics
    // Create conversion opportunity window
  }
}
```

## Data Flow Architecture

### Campaign Creation Flow:
1. Brand creates campaign → `campaigns` table (status: draft)
2. Admin approves campaign → status: active
3. Campaign appears in partner marketplace
4. Partners apply → `campaign_partners` table
5. Brand/Admin approves partners → generate referral codes

### Conversion Flow:
1. Customer clicks partner link → track click with metadata
2. Customer completes target action → trigger conversion webhook
3. System validates conversion → calculate commission
4. Commission added to partner earnings → notification sent
5. Brand can approve/reject conversion → finalize payment

## Critical Success Metrics

### Technical KPIs:
- Campaign creation completion rate: >95%
- Referral link generation time: <2 seconds  
- Conversion tracking accuracy: >99%
- Dashboard load time: <3 seconds

### Business KPIs:
- Campaign approval turnaround: <24 hours
- Partner enrollment rate: >60% of applications
- Commission payment accuracy: 100%
- System uptime: >99.9%

## Implementation Phases Timeline

### Week 1: Foundation
- Complete database schema
- Implement core campaign CRUD APIs
- Create basic campaign management dashboard

### Week 2: Partner Integration
- Build campaign discovery interface
- Implement partner enrollment system
- Create referral link generation

### Week 3: Tracking & Analytics
- Build conversion tracking system
- Implement commission calculation
- Create earnings dashboard

### Week 4: Testing & Optimization
- End-to-end testing
- Performance optimization
- User acceptance testing

## Risk Assessment

### High Risk:
- **Conversion tracking accuracy** - Critical for trust and payments
- **Commission calculation errors** - Direct financial impact
- **Scalability under load** - System must handle growth

### Medium Risk:
- **Partner onboarding complexity** - May reduce adoption
- **Campaign approval bottlenecks** - Could slow marketplace growth
- **Cross-browser tracking issues** - May affect conversion rates

### Mitigation Strategies:
- Implement comprehensive testing for financial calculations
- Create automated approval workflows where possible
- Use proven tracking libraries and fallback mechanisms
- Build monitoring and alerting for critical paths

---
## Dispute Resolution UI: "The Tribunal"

In a professional, fintech-style platform, Dispute Resolution is what separates a "referral app" from a "Business Infrastructure" tool. A clear process is needed to maintain trust when a lead is contested.

### 1. The Case Overview Table (Admin View)
When a Salesperson or Partner flags a lead, it moves into a dispute queue within the Master Admin Table.

*   **The Conflict:** e.g., "Salesperson claims No-Show; Partner claims Appointment Met."
*   **Evidence Log:** A side-by-side view of the data.
    *   **Partner Side:** Submission timestamp, Quiz score of the lead, and any notes provided.
    *   **Sales Side:** Call logs (if integrated), "Rejected" timestamp, and their reason for dispute.
*   **The Admin Action Toggle:**
    *   **Release Funds to Partner:** You decide the $10/$200 is valid.
    *   **Refund Salesperson/Brand:** You decide the lead was junk and reverse the ledger entry.
    *   **Split the Difference:** A rare but useful fintech tool for "good faith" resolutions.

### 2. The "Integrity Score" (Automatic Vetting)
The system should track behaviors to make the admin's job easier.

*   **Partner Integrity:** If a Partner sends multiple leads that are all disputed as "Fake Numbers," their score drops, and their account is automatically paused for review.
*   **Salesperson Integrity:** If a Salesperson claims leads but disputes the $10 fee a high percentage of the time, they are flagged for "Fee Dodging."

### 3. The Internal Chat/Messaging Log
Each lead should have a hidden "Audit Chat."

*   When a dispute is raised, the Admin can see the communication between the Partner and Salesperson.
*   This transparency discourages disputes because all parties know the Admin is watching the log.

### Logic for Firebase
> "Create a `disputes` collection linked to the `leads` collection. If a lead status is set to 'disputed', trigger a Cloud Function that freezes the associated `transaction` in the `pending` state. Only users with the `admin` role can update a dispute to 'resolved', which then triggers the final movement of funds in the `wallets` collection."

---

*This specification serves as our product backlog and technical roadmap. Each epic should be broken down into specific tickets with story points assigned during sprint planning.*
