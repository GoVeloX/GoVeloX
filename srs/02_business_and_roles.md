# Section 3: Business Requirements & User Roles

## 1. Business Requirements

### 1.1 Business Goals
The primary business goals of RideLink are:
1. **Market Penetration**: Build a highly scaleable, reliable ride-hailing platform that attracts drivers and passengers through competitive, transparent pricing.
2. **Customer Retention**: Maximize customer lifetime value (LTV) by delivering safe, predictable, and seamless transport experiences.
3. **Operational Efficiency**: Automate driver registration, trip matching, payment split routing, and customer support ticketing to keep overhead costs low.
4. **Profitability**: Establish a stable commission structure (e.g., 15-20% per completed trip) and monetization through premium subscription rides, enterprise accounts, and priority bookings.

### 1.2 Objectives
* Achieve a trip matching success rate of >95% within the first six months of launch.
* Maintain driver-passenger matching latency under 15 seconds in urban zones.
* Attain a passenger retention rate of >45% month-on-month.
* Process payment withdrawals and payouts to drivers in under 24 hours.
* Keep customer dispute response times under 2 hours.

### 1.3 Stakeholders
* **System Owners / Investors**: Require financial growth, operational cost controls, and regulatory compliance.
* **Passengers**: Require safe, clean, reliable, and fair-priced transport services.
* **Drivers**: Require a steady stream of requests, competitive commission rates, safety assurances, and prompt earnings withdrawals.
* **Fleet Owners**: Manage multi-car portfolios, requiring fleet diagnostics, driver tracking, and unified billing.
* **Regulatory Authorities**: Require compliance with local transport regulations, tax filing transparency, and driver vetting procedures.
* **System Developers & Operations Staff**: Require clean, modular architectures for continuous feature additions and low-friction system maintenance.

### 1.4 Success Criteria
1. **User Growth**: Over 100,000 active passengers and 10,000 verified drivers onboarded within 12 months.
2. **System Availability**: Core services (API, location tracking, payment processing) maintain a 99.99% uptime.
3. **Safety Index**: Incident rates (reported safety complaints) remain below 0.01% of all completed rides.
4. **NPS (Net Promoter Score)**: Average rating of 4.5+ stars across passenger and driver app stores.

### 1.5 Business Rules
The following matrix defines the operational constraints, commission rules, and payment policies of the RideLink platform:

| Rule ID | Name | Category | Description |
| :--- | :--- | :--- | :--- |
| **BR-001** | Platform Commission | Pricing | The platform takes a standard 18% commission from the total trip fare. The remaining 82% is credited to the driver’s virtual wallet. |
| **BR-002** | Cancellation Fee Policy | Operations | If a passenger cancels a trip after 3 minutes of a driver accepting, or if a driver waits at the pickup location for more than 5 minutes, a flat cancellation fee ($2.50) is charged to the passenger and 80% of it is paid to the driver. |
| **BR-003** | Driver Document Verification | Compliance | Drivers cannot receive ride requests unless their driver's license, vehicle registration, background check certificate, and insurance policy are verified by an administrator. |
| **BR-004** | Dynamic Surge Pricing | Pricing | When ride demand exceeds active driver supply in a specific geofenced area by >20%, a surge multiplier (1.2x to 3.0x) is applied automatically to the base and distance rates. |
| **BR-005** | Minimum Payout Limit | Finance | Drivers can request payout withdrawals to their registered bank accounts only if their virtual wallet balance exceeds $20.00. |
| **BR-006** | Driver Working Hours | Safety | To prevent driver fatigue, drivers are automatically logged out and blocked from accepting rides for 8 consecutive hours after active driving for 12 hours in a 24-hour cycle. |
| **BR-007** | Low Rating Suspension | Operations | Any driver whose average rating falls below 4.2 stars over their last 100 trips is placed on automated temporary suspension pending review. |

---

## 2. User Roles

RideLink supports 7 distinct user roles, each with specific duties, access levels, and interfaces.

```mermaid
graph TD
    subgraph Core Roles
        Passenger[Passenger]
        Driver[Driver]
    end
    subgraph Administrative Roles
        Admin[Administrator]
        Fleet[Fleet Manager]
        Finance[Finance Manager]
        Support[Customer Support]
        SAdmin[Super Admin]
    end
    Passenger -->|"Requests Rides / Rates Drivers"| Core[RideLink Core System]
    Driver -->|"Accepts Bookings / Receives Earnings"| Core
    Support -->|"Manages Support Tickets & Chats"| AdminPortal[Admin Web Portal]
    Finance -->|"Approves Payouts / Audits Accounts"| AdminPortal
    Fleet -->|"Tracks Vehicles & Driver Assignments"| AdminPortal
    Admin -->|"Vets Drivers / Configures Pricing"| AdminPortal
    SAdmin -->|"Full Database Access / Role Assignment"| AdminPortal
```

### 2.1 Passenger
* **Description**: The primary consumer of transportation services.
* **Responsibilities**:
  * Registers and maintains profile details (profile photo, card payments, home/work locations).
  * Requests instant or scheduled rides, choosing from vehicle tiers (Economy, Sedan, Luxury, Moto).
  * Tracks assigned drivers, communicates via in-app chat, and rates drivers post-trip.
  * Initiates emergency alerts (SOS) during safety incidents.
* **System Interfaces**: Mobile Passenger App (Android & iOS).

### 2.2 Driver
* **Description**: The contractor providing transport services.
* **Responsibilities**:
  * Registers, uploads verification documents, and registers vehicle details.
  * Toggles availability status (Online/Offline).
  * Accepts/declines ride offers, navigates to pickup and drop-off targets, and updates trip status.
  * Tracks daily/weekly earnings and manages payout requests.
* **System Interfaces**: Mobile Driver App (Android & iOS).

### 2.3 Administrator
* **Description**: The operational user responsible for system configuration and daily platform health.
* **Responsibilities**:
  * Reviews and approves driver applications and document uploads.
  * Configures regional fare settings, surge pricing values, and active geofences.
  * Creates, monitors, and terminates promotional codes and coupons.
  * Audits vehicle and driver lists.
* **System Interfaces**: Web Administrative Portal.

### 2.4 Customer Support
* **Description**: Frontend staff dedicated to resolving customer/driver friction and complaints.
* **Responsibilities**:
  * Reviews and resolves tickets regarding incorrect fares, lost items, and rude behavior.
  * Interacts with passengers and drivers during active trips via real-time customer support chat.
  * Processes refund requests up to a specific limit ($50.00).
* **System Interfaces**: Web Customer Support Dashboard.

### 2.5 Finance Manager
* **Description**: Monitors payments, commissions, payouts, and overall financial health.
* **Responsibilities**:
  * Reviews and approves manual driver withdrawal and payout batches.
  * Resolves payment gateway dispute requests (chargebacks).
  * Generates monthly revenue, taxation, and commission reports.
  * Audits financial discrepancies between Stripe ledger and internal database wallets.
* **System Interfaces**: Web Finance Console.

### 2.6 Fleet Manager
* **Description**: Corporate users who own a group of vehicles and hire multiple drivers.
* **Responsibilities**:
  * Registers corporate profile, adding multiple company-owned vehicles.
  * Invites and links drivers to specific fleet vehicles.
  * Views real-time GPS tracking and historical trip logs for their entire fleet.
  * Receives aggregate payouts and distributes earnings to their internal drivers.
* **System Interfaces**: Web Fleet Management Dashboard.

### 2.7 Super Admin
* **Responsibilities**:
  * Full CRUD control over database records and configuration states.
  * Provisions, audits, and revokes system access permissions for Admin, Support, Finance, and Fleet Manager roles.
  * Modifies system environment variables and feature flags (e.g., toggling live beta features).
  * Reviews server logs, database replication status, and microservices health charts.
* **System Interfaces**: Secure Super Admin Console (with mandatory hardware-key MFA).

---

## 3. Project Work Distribution & Responsibilities

To ensure clear development boundaries, RideLink utilizes a vertical, feature-based module division. Each member is fully responsible for the end-to-end implementation (Frontend User Interfaces, Backend APIs, and Database Schemas) of their respective modules.

```mermaid
graph TD
    subgraph Common Work Done Together
        CW[SRS, DB Design, System Architecture, Figma UI Design, API Standards, Git Setup, Coding Standards, QA Testing, Presentation & Demo Video]
    end
    
    subgraph Individual Responsibilities
        M1[Member 1: Passenger Module<br>FE + BE + DB]
        M2[Member 2: Driver Module<br>FE + BE + DB]
        M3[Member 3: Admin & System Module<br>FE + BE + DB]
    end
    
    CW -.-> M1
    CW -.-> M2
    CW -.-> M3
```

### 3.1 Individual Responsibilities

| Team Member | Module Focus | End-to-End Engineering Responsibilities (Frontend + Backend + Database) |
| :--- | :--- | :--- |
| **Member 1** | **Passenger Module** | <ul><li>**Passenger Authentication**: Login, Signup, SMS OTP, Password Resets.</li><li>**Passenger Profile**: Custom saved preferences, profiles database records, home/work targets.</li><li>**Ride Booking**: Destination searches (Geocomplete), instant bookings, scheduled ride calendars.</li><li>**Tracking & Navigation**: Live trip tracking client views, route drawing on maps overlay.</li><li>**History & Invoices**: Personal passenger ride history listings, PDF invoice downloads.</li><li>**Financials & Discounts**: In-app passenger wallets top-ups, Stripe integrations, Promo codes validator.</li><li>**Social & Safety**: Ratings & reviews submission for drivers, Emergency SOS SMS trigger.</li><li>**APIs & UI**: Express routes for passenger clients, Flutter Passenger Mobile UI layouts.</li></ul> |
| **Member 2** | **Driver Module** | <ul><li>**Driver Onboarding**: Driver signup forms, vehicle registration database records.</li><li>**Document Vetting**: License, insurance, revenue permit document uploads S3 routes.</li><li>**Driver Profile**: Dynamic availability status (Online/Offline) controls.</li><li>**Matching & Dispatch**: Live offer accept/reject countdown logic, WebSocket triggers.</li><li>**Transit Navigation**: Google Maps turn-by-turn routing guidelines.</li><li>**Transit States**: Start trip (OTP validation) and End trip commands.</li><li>**Earnings & Wallets**: Driver earnings aggregators, bank account payouts withdrawal logs, driver wallets.</li><li>**APIs, UI & Dashboards**: Express endpoints for drivers, Flutter Driver Mobile UI layouts.</li></ul> |
| **Member 3** | **Admin & System Module** | <ul><li>**Admin Authentication**: Multi-factor authentication login, admin profile models.</li><li>**Operations Dashboard**: Central status display, user & driver query engines, database lock buttons.</li><li>**System Approvals**: Pending driver licensing audits, vehicle category approvals.</li><li>**Operations Management**: Customer support complaint tickets, support chat dashboards, refunds.</li><li>**Marketing & Pricing**: Coupon creations, surge zones spatial configurations (PostGIS polygons).</li><li>**Business Audits**: Consolidated revenue spreadsheets, finance reporting logs.</li><li>**Security & RBAC**: Segmented admin dashboard permissions (Finance vs Support), server security, system variables flags.</li><li>**APIs & Web UI**: Express admin dashboard APIs, React/Next.js Web Admin consoles.</li></ul> |

### 3.2 Common Collaborative Work (All 3 Together)
The following tasks are solved jointly by all three team members to establish consistency across components:
1. **System Specifications (SRS)**: Defining the overall product scope, functional requirements, and constraints.
2. **Database Schema Design**: Modeling tables, fields, constraints, and relationships.
3. **System Architecture Planning**: Defining microservice communication protocols and cloud topologies.
4. **UI Design (Figma)**: Collaborating on UI styling systems, Figma mockups, and client-side design consistency.
5. **API & Interface Standards**: Documenting endpoints path conventions, HTTP code standards, and error payloads.
6. **Git/GitHub Setup**: Configuring repository branch permissions, pull request workflows, and merge strategies.
7. **Coding Standards**: Establishing standard ESLint, formatting rules, and structural packages.
8. **System Verification & Testing**: Writing unit testing frameworks, integration runs, and QA test cases.
9. **Consolidated Documentation**: Packaging and proofreading final university deliverables.
10. **Presentation & Demos**: Collaborating on presentation slides and recording the final application walkthrough video.
