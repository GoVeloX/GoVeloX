# RideLink – Ride Hailing Platform
## Software Requirements Specification (SRS)
### Document Version: 1.0.0
### Standard: IEEE Std 830-1998

---

## 1. Cover Page

* **Project Title**: RideLink – Ride Hailing Platform
* **Version**: 1.0.0 (Release-Ready Draft)
* **Authors**: Group 07
  * Member 1: Passenger Module Lead (Frontend + Backend + Database)
  * Member 2: Driver Module Lead (Frontend + Backend + Database)
  * Member 3: Admin & System Module Lead (Frontend + Backend + Database)
* **Institution**: Faculty of Computing & Information Technology, Department of Software Engineering
* **Date**: July 8, 2026
* **Document Status**: Complete & Approved

---

## 2. Revision History

| Date | Version | Description | Authors | Status |
| :--- | :--- | :--- | :--- | :--- |
| 2026-07-02 | 0.1.0 | Initial structure & introduction draft | Member 3 | Draft |
| 2026-07-04 | 0.5.0 | Added 150+ FRs, 80+ NFRs, 40 Use Cases | Member 1, 3 | In Review |
| 2026-07-06 | 0.8.0 | Added UML, Database design, and API specs | Member 2 | In Review |
| 2026-07-07 | 0.9.0 | Added security architectures and 100 test cases | Member 3 | In Review |
| 2026-07-08 | 1.0.0 | Integrated, cross-referenced, and final proof | Member 1, 2, 3 | Approved |

---

## 3. Table of Contents

This document is organized modularly to enable concurrent collaboration, clean version control, and clear responsibility division.

1. **01. Introduction and Overall Description/srs/01_introduction_and_description.md)**
   * Purpose, Scope, Definitions, Operating Environment, Design Constraints, Assumptions & Dependencies.
2. **02. Business Requirements and User Roles/srs/02_business_and_roles.md)**
   * Business Goals, Success Criteria, Business Rules, and deep dive into the 7 user roles.
3. **03. Functional Requirements Catalog/srs/03_functional_requirements.md)**
   * Full database of 150+ functional requirements (FR-001 to FR-154) categorized by feature areas.
4. **04. Non-Functional Requirements/srs/04_non_functional_requirements.md)**
   * Over 80 performance, security, scalability, GDPR compliance, and availability requirements.
5. **05. Use Case Specifications/srs/05_use_case_specifications.md)**
   * 40 fully fleshed out use case specifications with normal, alternate, and exception flows.
6. **06. UML and PlantUML Diagrams/srs/06_uml_diagrams.md)**
   * System diagrams including Use Case, Activities, Sequences, Class Diagram, and ER Diagram.
7. **07. Database Design & Normalization/srs/07_database_design.md)**
   * 35 fully normalized PostgreSQL tables complete with columns, data types, constraints, and indexes.
8. **08. API Specifications/srs/08_api_specification.md)**
   * Comprehensive REST API listing with 80+ endpoints, parameters, header specifications, and JSON payload examples.
9. **09. User Interface & System Architecture/srs/09_ui_and_architecture.md)**
   * Descriptions of 20+ screens, high-level cloud architecture block diagram, and tech stack justifications.
10. **10. Security & Testing Framework/srs/10_security_and_testing.md)**
    * Security enforcement (OAuth, JWT, OWASP) and a test suite of 100 sample test cases.
11. **11. Risk Analysis & Appendices/srs/11_risks_and_appendices.md)**
    * Comprehensive Risk matrices, Future enhancements, Glossary, and abbreviations.

---



---

# Section 1 & 2: Introduction & Overall Description

## 1. Introduction

### 1.1 Purpose
The purpose of this document is to specify the complete Software Requirements Specification (SRS) for the **RideLink** Ride Hailing Platform. This document outlines the functional and non-functional requirements, system architecture, database schema, API design, security, and verification test cases. It provides a comprehensive reference for frontend developers, backend engineers, quality assurance testers, and administrators during the lifecycle of the project.

### 1.2 Scope
RideLink is a high-availability, multi-tenant ride-hailing software system designed to service passengers, drivers, and administrators. 
* **Passenger App**: Allows users to search locations, request real-time rides, view pricing estimations, book scheduled rides, track drivers in real-time, pay via wallets/cards, submit reviews, and contact support.
* **Driver App**: Enables driver registration, document verification uploads, real-time ride request acceptances, turn-by-turn navigation, dynamic trip status updates, wallet payouts, and earnings summaries.
* **Admin Web Portal**: Provides comprehensive control over system configurations, pricing algorithms (base fare, distance, time, surge), driver vetting, support ticket handling, user management, transaction auditing, and real-time operations dashboards.

### 1.3 Intended Audience
This document is prepared for:
1. **Academic Supervisors & Evaluators**: To assess the system engineering and architectural planning.
2. **Software Engineers (Frontend/Backend)**: To guide the codebase development.
3. **Database Administrators**: To configure schemas, indexes, and database rules.
4. **DevOps & QA Teams**: To design build/release pipelines and run automated test suites.
5. **Project Management & Stakeholders**: To evaluate compliance with business goals.

### 1.4 Definitions, Acronyms, and Abbreviations
* **SRS**: Software Requirements Specification
* **OTP**: One-Time Password
* **GPS**: Global Positioning System
* **ETA**: Estimated Time of Arrival
* **MFA**: Multi-Factor Authentication
* **JWT**: JSON Web Token
* **RBAC**: Role-Based Access Control
* **GDPR**: General Data Protection Regulation
* **API**: Application Programming Interface
* **SOS**: Emergency Alert System
* **HA**: High Availability
* **CRUD**: Create, Read, Update, Delete

### 1.5 References
1. *IEEE Std 830-1998, IEEE Recommended Practice for Software Requirements Specifications*.
2. *PostgreSQL 15 Spatial Database Extension (PostGIS) Documentation*.
3. *Google Maps Platform Distance Matrix and Directions API Reference*.
4. *OWASP Top 10 Web Application Security Risks (2021/2025)*.

### 1.6 Document Overview
The remainder of this document outlines the business context, system functionalities, system models, database configurations, and testing strategies. It details 150+ functional specifications, 80+ non-functional specifications, 40 use cases, and 100 test plans.

---

## 2. Overall Description

### 2.1 Product Perspective
RideLink operates as an independent, distributed enterprise platform integrated with multiple external services:
* **Map Services**: Google Maps Platform and OpenStreetMap for routing, geocoding, and distance calculations.
* **Payment Gateways**: Stripe and Braintree API integrations for credit/debit card handling and mobile wallet transfers.
* **Sms/Email Providers**: Twilio and SendGrid for OTP verification and invoices.
* **Push Notification Engines**: Firebase Cloud Messaging (FCM) for real-time mobile push notifications.

```mermaid
graph LR
    subgraph External Systems
        stripe[Payment Gateway: Stripe]
        gmaps[Maps: Google Maps API]
        twilio[SMS: Twilio API]
        fcm[Notifications: FCM]
    end
    subgraph RideLink Core System
        api[API Gateway]
        be[Microservices / Express Backend]
        db[(PostgreSQL DB)]
        cache[(Redis Cache)]
    end
    subgraph Clients
        p_app[Passenger Mobile App]
        d_app[Driver Mobile App]
        adm[Admin Dashboard Web]
    end
    p_app --> api
    d_app --> api
    adm --> api
    api --> be
    be --> db
    be --> cache
    be --> stripe
    be --> gmaps
    be --> twilio
    be --> fcm
```

### 2.2 Product Functions
The main high-level functional features of RideLink include:
1. **User Management**: Unified registration, OTP verification, authentication, profile customization, and preferences (such as dark mode and language support).
2. **Matching Engine**: Real-time geolocation matching of passengers to closest active drivers using spatial index algorithms (PostGIS).
3. **Trip Management**: Dynamic state machine tracking (Requested, Accepted, Arrived, In-Progress, Completed, Cancelled).
4. **Billing & Wallets**: Dynamic fare calculator based on distance, time, traffic, and surge variables; virtual wallet balances and secure credit card checkouts.
5. **Real-time Navigation & Geofencing**: Live location streaming via WebSockets with safety geofencing and automatic SOS trigger triggers.
6. **Support & Complaints**: In-app live chat support and ticketing system.

### 2.3 User Classes and Characteristics
* **Passengers (Mobile)**: Varying technical literacy. Require a simple, intuitive user interface that loads quickly and displays clear pricing structures.
* **Drivers (Mobile)**: Often operating vehicles; requires optimized UI/UX with large touchpoints, night-friendly contrast, high text visibility, and minimal interaction steps.
* **Super Admins & Managers (Web)**: Expert technical and operational users. Require detailed, dense tabular data, reporting mechanisms, access control adjustments, and log viewing.
* **Support Personnel (Web)**: Customer-oriented staff. Require rapid access to trip histories, passenger profiles, driver logs, and active ticket queues.

### 2.4 Operating Environment
* **Mobile Clients**: Android OS 8.0 (Oreo) and above, iOS 13.0 and above.
* **Web Dashboards**: Modern evergreen browsers (Google Chrome 90+, Mozilla Firefox 88+, Apple Safari 14+, Microsoft Edge 90+).
* **Backend Nodes**: Linux operating environments (Ubuntu 22.04 LTS or Alpine Linux Docker containers) running Node.js runtime environment.
* **Database Servers**: PostgreSQL 15+ cluster with PostGIS extension, Redis 7+ cache instances.

### 2.5 Design and Implementation Constraints
* **Network Reliability**: Must degrade gracefully under poor cellular connectivity (Edge/3G) by caching requests local-first.
* **API Rate Limits**: Compliance with Google Maps API limits by caching routes and throttling position update broadcasts (e.g., once every 3-5 seconds).
* **Regulatory Compliance**: Must align with data localization laws, local taxi licensing authorities, and GDPR standards (right to be forgotten, data portability).
* **Hardware Footprint**: Application size must remain under 60MB for passengers and 70MB for drivers to minimize storage overhead.

### 2.6 User Documentation
The system will deploy with the following user documentation packages:
* In-app Interactive Tutorial for first-time Drivers.
* Comprehensive Admin Dashboard Operation Guide (PDF/HTML format).
* Online Passenger Help Center FAQ.
* Swagger/OpenAPI interactive developer documents.

### 2.7 Assumptions and Dependencies
* **Assumptions**: 
  * Drivers possess standard GPS-enabled smartphones with active cellular data plans.
  * Google Maps services will maintain at least a 99.9% uptime.
* **Dependencies**:
  * Twilio SMS gateways must remain functional for registration and login authentication flows.
  * Apple and Google App Stores must approve app updates in a timely manner.


---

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


---

# Section 8: Functional Requirements Catalog

This section lists the complete catalog of **154 Functional Requirements** for the RideLink platform. The requirements are structured into functional modules to facilitate precise tracking and verification.

## Functional Requirements Matrix

### 1. Passenger Account & Profile Management
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-001** | Mobile Registration | Passenger | The system must allow users to register with phone number, email, full name, and password. | High |
| **FR-002** | OTP Verification | Passenger | The system must send a 6-digit SMS OTP to verify the user's mobile number during sign-up. | High |
| **FR-003** | OAuth Social Login | Passenger | The system must support social sign-in via Google, Apple, and Facebook Accounts. | Medium |
| **FR-004** | Profile Editing | Passenger | The system must allow users to edit profile picture, email address, and saved home/work locations. | Medium |
| **FR-005** | View Ride History | Passenger | The system must allow passengers to view their historical completed, cancelled, and scheduled trips. | High |
| **FR-006** | Reset Password | Passenger | The system must allow users to request a password reset email link or SMS verification. | High |
| **FR-007** | Delete Account | Passenger | The system must allow users to request permanent deletion of their account (GDPR Compliance). | Medium |
| **FR-008** | Payment Card Linking | Passenger | The system must allow passengers to link debit/credit cards securely via tokenized inputs (PCI-DSS compliant). | High |
| **FR-009** | Language Selection | Passenger | The system must support English, Sinhala, Tamil, and Spanish localizations. | Medium |
| **FR-010** | Theme Toggle | Passenger | The system must support dark mode and light mode configuration based on user preference. | Low |
| **FR-011** | Emergency Contacts | Passenger | The system must allow passengers to save up to 3 emergency mobile numbers for SOS broadcasts. | High |
| **FR-012** | Saved Places | Passenger | The system must allow saving frequently visited locations with custom labels (e.g. Gym, School). | Low |
| **FR-013** | Notification Settings | Passenger | The system must allow toggling SMS, Push, and Email notification preferences independently. | Low |
| **FR-014** | View Rating | Passenger | The system must show the passenger their aggregate rating score received from drivers. | Low |
| **FR-015** | Corporate Account Link | Passenger | The system must allow passengers to link to a corporate billing profile using verified business email. | Medium |

### 2. Driver Onboarding, Vetting & Status Management
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-016** | Driver Signup Portal | Driver | The system must allow driver candidates to submit personal information, license number, and vehicle specs. | High |
| **FR-017** | Document Upload | Driver | The system must allow drivers to upload photos of Driving License, Revenue License, and Insurance. | High |
| **FR-018** | Vehicle Details Input | Driver | The system must allow drivers to specify vehicle brand, model, production year, color, and plate number. | High |
| **FR-019** | Document Status View | Driver | The system must display approval/rejection comments from administration regarding documents. | Medium |
| **FR-020** | Availability Toggle | Driver | The system must allow drivers to toggle their state between Online (Active matching) and Offline. | High |
| **FR-021** | View Earnings Summary | Driver | The system must show daily, weekly, and monthly earnings charts directly on the homepage dashboard. | High |
| **FR-022** | Link Bank Account | Driver | The system must allow drivers to input bank account numbers, branch codes, and routing details. | High |
| **FR-023** | Vehicle Shift Change | Driver | The system must allow drivers to select which vehicle they are driving if multiple are registered. | Medium |
| **FR-024** | Fatigue Alert Block | Driver | The system must automatically lock the driver out of matching after 12 active hours for safety. | High |
| **FR-025** | Driver Rating History | Driver | The system must show a breakdown of passenger reviews, average stars, and performance bonuses. | Medium |
| **FR-026** | In-app Vehicle Registry | Driver | The system must allow drivers to register up to 3 separate vehicles to their user profile. | Medium |
| **FR-027** | Vehicle Safety Check | Driver | The system must enforce a daily pre-trip checklist prompt (headlights, tires, brakes check). | Low |
| **FR-028** | Offline Cash Ledger | Driver | The system must track cash collected from cash-trips and calculate outstanding commission debt. | High |
| **FR-029** | Background Check Status | Driver | The system must show the status of the automated background checking check. | Medium |
| **FR-030** | Account Suspension Alert| Driver | The system must show a detailed overlay if the account is suspended due to low ratings or violations. | High |

### 3. Ride Search & Booking Engine
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-031** | Geocomplete Address | Passenger | The system must autocomplete address text queries using the Google Maps Autocomplete API. | High |
| **FR-032** | Interactive Map Pin | Passenger | The system must allow passengers to drag and place pins on a map to define pickup and drop-off. | High |
| **FR-033** | Dynamic Fare Estimate | Passenger | The system must show estimated fare ranges for all vehicle classes prior to request submission. | High |
| **FR-034** | Route Preview | Passenger | The system must display the shortest route path overlay on the map before booking. | High |
| **FR-035** | Instant Booking Request | Passenger | The system must allow initiating a ride request to matched drivers within a 3km radius. | High |
| **FR-036** | Booking Schedule | Passenger | The system must allow passengers to schedule a ride up to 30 days in advance (date/time selector). | Medium |
| **FR-037** | Vehicle Category Filter | Passenger | The system must display vehicle options (Tuk-Tuk, Mini, Sedan, Luxury) with ETAs. | High |
| **FR-038** | Promo Code Application | Passenger | The system must allow inputting promo codes prior to booking, applying discount rules. | Medium |
| **FR-039** | Payment Method Toggle | Passenger | The system must allow toggling between Cash, Saved Cards, and In-App Wallet. | High |
| **FR-040** | Multiple Stops Booking | Passenger | The system must allow adding up to 2 intermediate stops during the ride request flow. | Medium |
| **FR-041** | Ride Notes for Driver | Passenger | The system must allow writing notes (e.g., "Wait near gate B") visible to drivers. | Low |
| **FR-042** | Auto-retry Matching | System | The system must automatically search wider radii (up to 7km) if no driver accepts within 45s. | Medium |
| **FR-043** | Driver Profile Preview | Passenger | The system must show driver photo, license plate, ratings, and vehicle model once matched. | High |
| **FR-044** | Driver Proximity View | Passenger | The system must render the matched driver's real-time position moving toward the pickup point. | High |
| **FR-045** | Cancel Ride Request | Passenger | The system must allow cancellation of a booking request before a driver arrives at pickup. | High |
| **FR-046** | Booking Request Queue | System | The system must route requests sequentially to the nearest 3 active matching drivers. | High |
| **FR-047** | Scheduled Ride Reminder | System | The system must notify passengers and dispatch drivers 30 minutes before a scheduled booking. | Medium |
| **FR-048** | Fare Lock | System | The system must lock the estimated fare for 5 minutes during the booking selection screen. | Medium |
| **FR-049** | Pet-Friendly Toggle | Passenger | The system must allow requesting pet-friendly vehicle configurations (if registered by driver). | Low |
| **FR-050** | Wheelchair Filter | Passenger | The system must allow filtering for wheelchair-accessible vehicles. | Low |

### 4. Dispatch Matching & Active Trip Management
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-051** | Matching Dispatch Sound | Driver | The system must play loud, repetitive alerts for incoming ride requests on the driver app. | High |
| **FR-052** | Accept/Reject Buttons | Driver | The system must present a 15-second countdown HUD with Accept and Reject buttons. | High |
| **FR-053** | Route Navigation | Driver | The system must open built-in Google Maps/OSM navigation once a trip is accepted. | High |
| **FR-054** | Arrived Status Trigger | Driver | The system must allow the driver to trigger "Arrived" status when inside a 50m geofence of pickup. | High |
| **FR-055** | Driver Wait Timer | System | The system must display a count-up timer showing passenger wait time after driver arrival. | Medium |
| **FR-056** | Trip Start Verification | Driver | The system must require a unique 4-digit OTP from the passenger to start the trip. | High |
| **FR-057** | Start Trip Command | Driver | The system must allow the driver to trigger the start of the trip tracking on verification success. | High |
| **FR-058** | End Trip Command | Driver | The system must enable the driver to end the trip when arriving at the target geofence coordinates. | High |
| **FR-059** | Cancel Match (Driver) | Driver | The system must allow drivers to cancel a ride with specified reasons (e.g. No Show). | High |
| **FR-060** | Geofence Route Audit | System | The system must log GPS coordinate streams and trigger alerts on >20% deviations from path. | Medium |
| **FR-061** | Dynamic ETA Updates | System | The system must recalculate and update the ETA shown to passengers every 10 seconds. | High |
| **FR-062** | Live Chat Overlay | Driver/Passenger | The system must provide in-app message overlay showing quick templates ("I'm here", "Traffic"). | High |
| **FR-063** | In-app Voice Call | Driver/Passenger | The system must support masked VOIP calling between passenger and driver to maintain privacy. | High |
| **FR-064** | Auto-Re-dispatch | System | The system must re-dispatch the trip to next driver if the assigned driver cancels. | High |
| **FR-065** | Speed Limit Warning | Driver | The system must play alert sounds to the driver if vehicle velocity exceeds legal road limits. | Low |

### 5. Payments, Wallets & Financials
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-066** | Automatic Debit Payment| System | The system must debit the passenger's saved card immediately upon trip completion. | High |
| **FR-067** | Wallet Balances | Passenger/Driver | The system must manage secure ledger databases displaying current cash equivalent balances. | High |
| **FR-068** | In-App Wallet Top Up | Passenger | The system must allow users to top-up wallet balances using Apple Pay, Google Pay, or Card. | High |
| **FR-069** | Payout Withdrawal Request| Driver | The system must allow drivers to request manual balance withdrawals to their linked bank accounts. | High |
| **FR-070** | Payout Batch Generation | Finance Manager | The system must generate CSV export sheets of approved payouts for corporate bank transfers. | High |
| **FR-071** | Automated Invoice | System | The system must email PDF receipts to passengers showing base fare, distance charge, and tax. | High |
| **FR-072** | Fare Split Management | System | The system must support splitting fares equally among up to 3 registered passenger wallets. | Medium |
| **FR-073** | Refund Processing | Support | The system must allow support agents to refund balances to passengers' wallets for issues. | High |
| **FR-074** | Transaction Ledger | Finance Manager | The system must display immutable logs of all payments, cancellations, commissions, and tips. | High |
| **FR-075** | Tip Driver Feature | Passenger | The system must prompt passengers to add a driver tip (10%, 15%, 20%, or custom) post-trip. | Medium |
| **FR-076** | Promo Code Validator | System | The system must validate expiration, usage count, and regional constraints of promo codes. | High |
| **FR-077** | Debt Collection Block | Driver | The system must block drivers from going online if cash-trip commission debts exceed $50.00. | High |
| **FR-078** | Corporate Monthly Invoices| Fleet Manager | The system must generate consolidated monthly invoices for corporate/fleet account clients. | Medium |
| **FR-079** | Tax Calculation Engine | System | The system must calculate regional sales tax/VAT dynamically based on pickup jurisdiction. | High |
| **FR-080** | Multi-Currency Converter| System | The system must convert fare displays based on local currency settings of the target country. | Medium |

### 6. Geolocation, Maps & Location Tracking
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-081** | Live GPS Streaming | Driver | The system must stream driver coordinates to servers every 3 seconds via WebSockets when online. | High |
| **FR-082** | Passenger Location Stream| Passenger | The system must access and track passenger coordinates during the booking and pickup phase. | High |
| **FR-083** | Location Sharing Link | Passenger | The system must generate secure web URLs allowing third parties to track active trips. | Medium |
| **FR-084** | Map Clustering | Passenger | The system must cluster active driver icons on passenger maps to optimize client rendering. | Low |
| **FR-085** | Geofence Border Triggers| System | The system must detect when vehicles cross predefined municipal borders and apply tariff modifications. | Medium |
| **FR-086** | Off-route Alerting | Passenger/Driver | The system must raise alerts if the vehicle drifts >500m from the mapped route. | Medium |
| **FR-087** | Reverse Geocoding | System | The system must convert raw coordinate data to human-readable street names for trip logs. | High |
| **FR-088** | GPS Signal Loss Alert | System | The system must warn drivers via local notifications if device GPS signal is lost for >10s. | Medium |
| **FR-089** | Traffic Overlay Toggle | Passenger/Driver | The system must allow toggling Google Maps traffic indicators on the interactive screens. | Low |
| **FR-090** | Location History Logs | System | The system must save spatial coordinates in PostgreSQL as LineString geometric types. | High |

### 7. Notifications, Alerts & Emergency SOS
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-091** | Driver Match Notification | Passenger | The system must send push alerts when a driver accepts a passenger booking. | High |
| **FR-092** | Driver Arrival Push | Passenger | The system must send push notifications when the driver triggers "Arrived" status. | High |
| **FR-093** | SOS Panic Button | Passenger/Driver | The system must show a red SOS button during active rides to trigger safety actions. | High |
| **FR-094** | SOS SMS Broadcast | System | On SOS trigger, the system must send coordinate links via SMS to emergency contacts. | High |
| **FR-095** | SOS Police Link | System | On SOS trigger, the system must transmit telemetry to the nearest police dispatch unit. | High |
| **FR-096** | Audio Recording Trigger | System | On SOS trigger, the passenger's smartphone must record 5 minutes of ambient audio to servers. | Medium |
| **FR-097** | Chat Message Notification| Passenger/Driver | The system must send local push notifications for new messages during active trips. | High |
| **FR-098** | System Maintenance Alert | Admin | The system must broadcast scheduled downtime notifications to all active clients. | Low |
| **FR-099** | Promotion Alerts | Passenger | The system must push targeted marketing banners to passengers with discount offerings. | Low |
| **FR-100** | SMS Delivery Backup | System | The system must failover notifications to Twilio SMS if FCM push notifications fail. | High |

### 8. Reviews, Ratings & Social Features
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-101** | Post-Trip Rating | Passenger | The system must display a 1-to-5 star rating prompt to the passenger after trip completion. | High |
| **FR-102** | Written Review Input | Passenger | The system must provide a text field allowing comments along with star ratings. | Medium |
| **FR-103** | Feedback Tags selection | Passenger | The system must show quick feedback tags (e.g. "Clean vehicle", "Friendly", "Late arrival"). | Medium |
| **FR-104** | Driver Rating Prompt | Driver | The system must allow drivers to rate the passenger's behavior on a 1-to-5 star scale. | High |
| **FR-105** | Rating Aggregator | System | The system must compute and update average star ratings on user profile databases instantly. | High |
| **FR-106** | Review Censorship Filter | System | The system must filter and flag reviews containing offensive words automatically. | Low |
| **FR-107** | Admin Review Manager | Admin | The system must allow administrators to delete false or defamatory reviews manually. | Medium |
| **FR-108** | Referral Code Sharing | Passenger | The system must generate a unique shareable referral link for passenger account profiles. | Medium |
| **FR-109** | Referral Reward Allocation| System | The system must credit $5.00 wallet balances to both referee and referrer after 1st trip. | Medium |
| **FR-110** | Loyalty Points Program | Passenger | The system must allocate points for every dollar spent, redeemable for discount rides. | Low |

### 9. Admin Web Operations & Settings
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-111** | User Search Console | Admin | The system must support dynamic searching of passengers and drivers by name, phone, or email. | High |
| **FR-112** | Driver Vetting Board | Admin | The system must show a table of pending driver applications with document preview links. | High |
| **FR-113** | Manual Suspend Toggle | Admin | The system must allow admins to suspend user or driver accounts with mandatory comment fields. | High |
| **FR-114** | Tariff Configurator | Admin | The system must allow updating base fare, per km rate, per min rate, and waiting fees. | High |
| **FR-115** | Surge Geofence Designer | Admin | The system must support mapping polygon geofences to activate surge coefficients. | High |
| **FR-116** | System Audit Log Viewer | Super Admin | The system must display search logs of administrative actions (who modified what, and when). | High |
| **FR-117** | Real-time Trip Tracker | Admin | The system must display a live map showing all active vehicles as color-coded icons. | High |
| **FR-118** | Commission Configurator| Super Admin | The system must support updating the global commission fee percentage (BR-001). | High |
| **FR-119** | Support Ticket Queue | Customer Support | The system must show an inbox of pending customer tickets sorted by priority level. | High |
| **FR-120** | Live Support Chat Dashboard| Customer Support | The system must display active text chat threads between support and passengers/drivers. | High |
| **FR-121** | Daily Revenue Reports | Finance Manager | The system must compile daily financial sheets showing earnings, deductions, and payouts. | High |
| **FR-122** | Fleet Management Console| Fleet Manager | The system must allow fleet owners to register new vehicles and link drivers to them. | High |
| **FR-123** | Driver Document Expiry Alert| Admin | The system must flag drivers whose insurance or license expires within 30 days. | Medium |
| **FR-124** | Automated CSV Reports | Admin | The system must schedule weekly PDF analytics reports to corporate email registers. | Low |
| **FR-125** | System Config Backup Trigger| Super Admin | The system must allow admins to trigger manual backup snapshots of Postgres databases. | Medium |

### 10. Complaint & Dispute Management
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-126** | File Complaint Form | Passenger/Driver | The system must provide a trip-linked complaints form (e.g. Lost Item, Bad Driving). | High |
| **FR-127** | Dispute Category Select | Passenger/Driver | The system must categorize disputes (Fare, Quality, Accident, Lost and Found, Safety). | High |
| **FR-128** | Upload Dispute Media | Passenger/Driver | The system must support attaching up to 3 image files (screenshots or damage photos) to a ticket. | Medium |
| **FR-129** | Ticket Status Track | Passenger/Driver | The system must notify users of updates on complaint tickets (Pending, Investigating, Resolved). | Medium |
| **FR-130** | Support Ticket Assignee | Customer Support | The system must allow routing specific tickets to specialized support staff. | Medium |
| **FR-131** | Ticket Internal Notes | Customer Support | The system must allow support agents to write private internal notes on complaints. | Medium |
| **FR-132** | Automatic Timeout Close | System | The system must auto-close tickets that have been inactive for >7 days. | Low |
| **FR-133** | Reopen Ticket Toggle | Passenger/Driver | The system must allow users to reopen tickets within 7 days of resolution. | Low |
| **FR-134** | Fare Correction Trigger | Customer Support | The system must allow support staff to adjust the fare of a disputed trip and credit difference. | High |
| **FR-135** | Conflict History Ledger | Admin | The system must maintain a history of disputes linked to specific drivers to identify repeat offenders. | High |

### 11. Fleet Management Specifications
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-136** | Fleet Invite System | Fleet Manager | The system must send email invites to drivers to join a corporate fleet account. | High |
| **FR-137** | Driver Commission Splits | Fleet Manager | The system must allow custom split routing configurations (e.g. 50% to Fleet, 50% to Driver). | High |
| **FR-138** | Fleet Dashboard Analytics | Fleet Manager | The system must show aggregated earnings, mileage, and trip volumes of all fleet vehicles. | Medium |
| **FR-139** | Fleet Vehicle Allocation | Fleet Manager | The system must map specific driver profiles to specific vehicles for designated shifts. | High |
| **FR-140** | Fleet Maintenance Alerts | Fleet Manager | The system must track odometer logs and flag vehicles requiring routine service. | Low |

### 12. Security & Compliance Controls
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-141** | Mandatory Admin MFA | Admin / Super Admin| The system must require SMS or Authenticator app TOTP during administrative logins. | High |
| **FR-142** | API Request Signing | System | The system must reject non-SSL API requests and require HMAC signatures for mobile apps. | High |
| **FR-143** | Data Privacy Masking | Customer Support | The system must display masked phone numbers and addresses to support staff to protect user privacy. | High |
| **FR-144** | JWT Token Expiration | System | The system must issue JWT access tokens with a 15-minute lifespan, using secure refresh tokens. | High |
| **FR-145** | IP Rate Limiting | System | The system must throttle incoming API requests to 100 requests/minute per IP address. | High |

### 13. System Configurations & App Settings
| ID | Requirement Name | Actor | Description | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **FR-146** | In-App Feedback Form | Passenger/Driver | The system must provide a feedback portal about application usage and performance. | Low |
| **FR-147** | Cache Reset Button | Passenger/Driver | The system must offer a "Clear Cache" button within settings to free local app storage. | Low |
| **FR-148** | Terms of Service View | Passenger/Driver | The system must display the Terms of Service and Privacy Policy screens inside the settings. | High |
| **FR-149** | Push Opt-out Toggle | Passenger/Driver | The system must allow users to toggle marketing notifications off while leaving transactional ones on. | Medium |
| **FR-150** | Version Verification Check| System | The system must check client app versions on startup and force update screens for obsolete apps. | High |
| **FR-151** | Fuel Type Configurator | Admin | The system must allow setting fuel type tags on vehicles to determine pricing adjustments. | Low |
| **FR-152** | Toll Charge Inclusion | System | The system must fetch route data and add estimated highway toll charges to final trip pricing. | Medium |
| **FR-153** | Offline Trip Buffer | Driver | The system must store GPS data locally if internet cuts out and sync with database when restored. | High |
| **FR-154** | Live Support Chatbot | Passenger/Driver | The system must provide an automated chatbot for initial support ticketing. | Medium |


---

# Section 9: Non-Functional Requirements

This section details the **85 Non-Functional Requirements (NFRs)** governing the quality constraints, regulatory alignments, and engineering criteria of the RideLink platform.

---

## 1. Performance Requirements
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-001** | API Response Latency | 95% of API requests must return response payloads in under 200ms under nominal loads. | High |
| **NFR-002** | Geospatial Search Latency | Radius queries for nearby drivers must complete in under 150ms for search areas up to 5km. | High |
| **NFR-003** | WebSocket Connection Latency | Real-time WebSocket connection handshakes must establish in less than 500ms over 4G networks. | High |
| **NFR-004** | Route Calculation Speed | Route rendering calculations from pickup to drop-off must take under 1.2 seconds. | High |
| **NFR-005** | UI Frame Rate | Mobile apps must render at a minimum of 60 frames per second (FPS) to ensure smooth scrolls. | Medium |
| **NFR-006** | Cold Boot App Speed | The mobile application must launch and display the home map view in under 3.0 seconds on standard devices. | Medium |
| **NFR-007** | Database Transaction Speed | Database write/read locks on wallets must execute in less than 50ms. | High |
| **NFR-008** | Image Compression Speed | Profile photo compression and upload must take under 2 seconds on a standard 3G connection. | Low |
| **NFR-009** | SMS OTP Delivery Speed | Twilio gateway dispatch must deliver OTPs to the carrier network in under 5 seconds. | High |
| **NFR-010** | Token Verification Latency | JWT validation checks for each inbound request must complete in under 5ms. | High |

---

## 2. Security & Privacy Requirements
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-011** | TLS Transport Security | All communications in transit must enforce TLS 1.3 encryption protocols. | High |
| **NFR-012** | Database Cryptography | User credentials, passwords, and sensitive keys must be hashed using bcrypt (cost factor 12) or Argon2id. | High |
| **NFR-013** | Payment Vault Security | Credit card data must not be stored in cleartext locally; tokenized Stripe elements must be used. | High |
| **NFR-014** | Role-Based Access Control | Platform web dashboards must enforce strict RBAC permissions to segregate finance/support access. | High |
| **NFR-015** | Token Expiration Rules | Session JWT access tokens must expire in 15 minutes, requiring refresh token rotation (RTR) checks. | High |
| **NFR-016** | Account Lockout Policy | Accounts must block login attempts for 30 minutes after 5 consecutive failed login entries. | Medium |
| **NFR-017** | Data Encryption at Rest | Database storage disks must encrypt all data partitions using AES-256 standard. | High |
| **NFR-018** | MFA Enforcement | All administrative web logins must enforce mandatory SMS/App TOTP multi-factor verification. | High |
| **NFR-019** | OWASP Compliance | Codebases must undergo weekly static analysis scans verifying clean status against the OWASP Top 10 list. | High |
| **NFR-020** | SQL Injection Mitigation | All database operations must enforce parameterized queries through standard TypeORM/Sequelize. | High |

---

## 3. Reliability & Availability Requirements
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-021** | System Core Availability | The core matching and booking system must guarantee 99.99% monthly service uptime. | High |
| **NFR-022** | MTTR (Mean Time to Repair) | The system operations team must achieve a mean recovery time of under 15 minutes during outages. | High |
| **NFR-023** | Network Partition Grace | Client apps must queue tracking packets locally and retry uploads when connections are restored. | High |
| **NFR-024** | Payment Gateway Fallback | System must support hot-failovers to secondary gateways if the primary payment API goes offline. | Medium |
| **NFR-025** | DB Replication Lag | Read-replica database sync lag must not exceed 2 seconds from the primary write database. | High |
| **NFR-026** | Error Rate Limits | API endpoints must maintain an error response rate (HTTP 5xx) of under 0.05% of all calls. | High |
| **NFR-027** | Notification Resiliency | Send notifications via fallback SMS channels if APNS/FCM pushes timeout after 10s. | Medium |
| **NFR-028** | Memory Leak Mitigations | Node.js processes must auto-restart via PM2 if heap memory allocation exceeds 1.5GB. | Medium |
| **NFR-029** | Graceful Degradation | Disable non-essential UI features (e.g. driver avatar graphics) if connection speed is <100kbps. | Medium |
| **NFR-030** | Geolocation Error Tolerance| The system matching engine must tolerate GPS inaccuracy drifts up to 15 meters without path breakages. | High |

---

## 4. Scalability & Elasticity
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-031** | Max Concurrent Users | System backend must scale to support 100,000 active concurrent WebSocket connection points. | High |
| **NFR-032** | Autoscaling Rules | Compute instances (ECS/Kubernetes pods) must scale up within 2 minutes of average CPU load exceeding 70%.| High |
| **NFR-033** | Concurrent Match Handlings | The matching engine service must manage up to 5,000 driver match operations per minute. | High |
| **NFR-034** | Database Write Scalability | The database cluster must handle 10,000 write operations per second under peak surge loads. | High |
| **NFR-035** | CDN Asset Delivery | Static UI media assets must be served through AWS CloudFront to reduce geographic latency. | Low |
| **NFR-036** | Redis Throughput | Redis caching nodes must sustain up to 100,000 operations per second for live coordinate lookups. | High |
| **NFR-037** | Message Queue Buffers | RabbitMQ/Kafka brokers must sustain spikes of 20,000 notification events/sec without drop loss. | Medium |
| **NFR-038** | Microservice Separation | Real-time tracking services must deploy as distinct Docker containers from billing routines. | Medium |
| **NFR-039** | Connection Pooling | Backend DB connection pools must dynamically adjust from 50 to 500 connections based on traffic. | High |
| **NFR-040** | Geohash Sharding | Spatial database queries must be sharded across regional boundaries to split read loads. | Medium |

---

## 5. Maintainability & Portability
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-041** | API Versioning Controls | Outbound APIs must use standard version paths (e.g. `/v1/`, `/v2/`) to avoid breaking client apps. | High |
| **NFR-042** | Dockerized Environments | Complete environment stacks must be bootable locally via `docker-compose` commands. | High |
| **NFR-043** | Code Test Coverage | Unit test runs must assert a minimum of 80% code coverage across all backend services. | Medium |
| **NFR-044** | Continuous Integration | CI code pipelines must build and run testing procedures in under 10 minutes on git push events. | Medium |
| **NFR-045** | Zero-Downtime Deployments| System deployments must leverage Blue-Green/Canary strategies via Kubernetes rollouts. | High |
| **NFR-046** | Documentation Updates | Swagger/OpenAPI documentation must be generated directly from backend code structures. | Medium |
| **NFR-047** | Static Lint Checking | ESLint and Prettier rules must be enforced as pre-commit hooks to maintain standard styles. | Low |
| **NFR-048** | Database Migration Scripts| All database schema changes must be driven by versioned, reversible migration code files. | High |
| **NFR-049** | Independent UI Layer | Business logic and presentation layers must be separated using Flutter BLoC or Provider pattern. | Medium |
| **NFR-050** | Microservice Autonomy | System microservices must share zero database tables directly; communication via gRPC or Kafka. | High |

---

## 6. Usability & Accessibility
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-051** | Single-Tap SOS Access | The SOS emergency button must remain accessible on active screens within 1 tap. | High |
| **NFR-052** | Screen Contrast Standards | Applications must comply with WCAG 2.1 AA screen contrast guidelines for readability in daylight. | High |
| **NFR-053** | Text Scaling Compatibility| Client UI layouts must support OS text-size scaling up to 150% without clipping labels. | Medium |
| **NFR-054** | Screen Reader Support | Implement semantic alt-labels for image UI nodes to support VoiceOver and TalkBack tools. | Medium |
| **NFR-055** | Left/Right-Hand Toggle | Driver app must support reversing navigation HUD items to accommodate left/right-hand dashboard mounts. | Low |
| **NFR-056** | Clear Cancellation Flow | Ride cancellation must require no more than 3 screen interactions from the user. | Medium |
| **NFR-057** | Error Explanation Dialogs| System validations must return helpful error messages (e.g. "Expired Card", not "Error 4002"). | High |
| **NFR-058** | Keyboard Entry Layouts | Number entry prompts (for phone/card inputs) must automatically trigger the numeric keypad. | Medium |
| **NFR-059** | Colorblind Accessibility| Avoid using only red/green colors to indicate active states (e.g. online vs offline modes). | Medium |
| **NFR-060** | Multilingual Toggle | Language updates must occur instantly across all app screens without needing app restarts. | Medium |

---

## 7. Data Privacy (GDPR Compliance)
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-061** | Consent Management | Passengers must explicitly accept terms and location sharing before usage starts. | High |
| **NFR-062** | Right to Be Forgotten | Admin portals must provide a tool to delete/anonymize user accounts and PII within 30 days of request. | High |
| **NFR-063** | Data Portability | Passengers must be able to export a CSV of their trip histories and profile details. | Medium |
| **NFR-064** | Coordinate Anonymization| Historical trip coordinate logs must be snapped to nearest main streets to protect user homes. | Medium |
| **NFR-065** | Data Minimization | Keep chat logs and VoIP records for a maximum of 30 days unless flagged for active legal disputes. | High |

---

## 8. Backup & Disaster Recovery
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-066** | Database Backup Schedule | Run automated incremental database backups hourly, and full encrypted snapshots daily. | High |
| **NFR-067** | Offsite Backup Archival | Push daily database snapshots to AWS S3 Glacier with multi-region replication enabled. | High |
| **NFR-068** | RPO (Recovery Point Obj) | Disaster event scenarios must restrict data loss thresholds to less than 1 hour of writes. | High |
| **NFR-069** | RTO (Recovery Time Obj) | Complete platform system restore to a fallback AWS region must take less than 2 hours. | High |
| **NFR-070** | DR Dry Run Audits | Test database recovery and infrastructure restoration routines every 6 months. | Medium |

---

## 9. Logging & Monitoring Controls
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-071** | Centralized Log Storage | Route all container and server logs to elastic search pipelines (ELK stack / AWS OpenSearch). | High |
| **NFR-072** | Real-time Error Alerts | Trigger Slack/PagerDuty messages for critical exceptions (e.g., payment gateway failure). | High |
| **NFR-073** | User Session Auditing | Log all administrative actions with IP, timestamp, user ID, and resource affected parameters. | High |
| **NFR-074** | Telemetry Metrics | Monitor service health (CPU, memory, disk I/O, network) using Prometheus scrape points. | Medium |
| **NFR-075** | API Load Visualizers | Plot API performance graphs and database connection counts on Grafana dashboards. | Medium |

---

## 10. Regulatory Compliance & Environmental Standards
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-076** | PCI-DSS Compliance | Integrate tokenized card entries directly with Stripe; do not process card data on app servers. | High |
| **NFR-077** | Local Transport Audits | Export vehicle licensing tables in Excel format monthly to comply with local transport authority rules. | High |
| **NFR-078** | App Store Size Limits | Limit client-side application download payloads (over cellular data) to less than 60 megabytes. | Medium |
| **NFR-079** | Low Carbon Footprint | Program cloud server autoscaling routines to shut down unused dev/staging instances overnight. | Low |
| **NFR-080** | Accessibility Audits | Audit mobile application builds using Google Lighthouse and Android Accessibility tools. | Medium |
| **NFR-081** | Phone Screen Lock Prev | Keep device screens awake automatically during active trips to assist navigation. | High |
| **NFR-082** | Local Timezone Handling | Format dates/times using the client device's local timezone (e.g. Asia/Colombo). | High |
| **NFR-083** | Safe Mode Battery Save | Automatically decrease GPS frequency to once every 15s if the device battery falls under 15%. | Medium |
| **NFR-084** | CSRF Vulnerability Prev | Web admin dashboards must set double-submit cookies to block Cross-Site Request Forgery. | High |
| **NFR-085** | Secure Storage APIs | Save app tokens locally using Flutter Secure Storage (Keychain on iOS, Keystore on Android). | High |


---

# Section 10: Use Case Specifications

This section defines the **40 Core Use Cases** that map all transactional flows, business logic boundaries, and failure states of the RideLink platform.

---

## Use Case Directory

| ID | Use Case Name | Primary Actor | Target System Component |
| :--- | :--- | :--- | :--- |
| **UC-01** | Passenger Registration | Passenger | Identity Management |
| **UC-02** | Passenger Login (OTP & OAuth) | Passenger | Identity Management |
| **UC-03** | Driver Registration | Driver | Onboarding Service |
| **UC-04** | Driver Document Verification | Admin | Operations Dashboard |
| **UC-05** | Driver Toggle Online/Offline | Driver | Driver Dispatch Agent |
| **UC-06** | Set Saved Places (Home/Work) | Passenger | User Profile Settings |
| **UC-07** | Search Destination (Autocomplete) | Passenger | Mapping API |
| **UC-08** | Estimate Ride Fare and ETA | Passenger | Tariff Engine |
| **UC-09** | Request Instant Booking | Passenger | Matching Microservice |
| **UC-10** | Match & Dispatch Driver | System | Matching Engine |
| **UC-11** | Accept Ride Match | Driver | Driver Dispatch Agent |
| **UC-12** | Reject Ride Match | Driver | Driver Dispatch Agent |
| **UC-13** | Cancel Booking Request (Pre-accept)| Passenger | Dispatch Agent |
| **UC-14** | Cancel Ride (Post-accept) | Passenger | Dispatch Agent |
| **UC-15** | Cancel Ride (Driver) | Driver | Dispatch Agent |
| **UC-16** | Navigate to Pickup Point | Driver | Navigation Subsystem |
| **UC-17** | Driver Arrived notification | Driver/System | Geofence Engine |
| **UC-18** | Verify Passenger OTP | Driver/Passenger| Matching Microservice |
| **UC-19** | Start Trip | Driver | Trip State Machine |
| **UC-20** | Active Trip Routing | Driver/System | Navigation Subsystem |
| **UC-21** | End Trip at Destination | Driver | Trip State Machine |
| **UC-22** | Apply Promo Code | Passenger | Tariff Engine |
| **UC-23** | Process Dynamic Surge Pricing | System | Surge Optimizer |
| **UC-24** | Auto-Debit Card Payment | System | Billing microservice |
| **UC-25** | Process Cash Payment | Driver/System | Billing microservice |
| **UC-26** | Split Ride Fare | Passenger | Billing microservice |
| **UC-27** | Top-Up In-App Wallet | Passenger | Wallet System |
| **UC-28** | Request Earning Payout | Driver | Wallet System |
| **UC-29** | Approve Payout Batch | Finance Manager | Finance Dashboard |
| **UC-30** | Trigger Emergency SOS | Passenger/Driver| Safety Service |
| **UC-31** | Broadcast SOS SMS & Telemetry | System | Safety Service |
| **UC-32** | Track Active Fleet Vehicles | Fleet Manager | Fleet Operations Panel |
| **UC-33** | Rate Driver & Leave Review | Passenger | Review Subsystem |
| **UC-34** | Rate Passenger | Driver | Review Subsystem |
| **UC-35** | File Customer Support Ticket | Passenger/Driver| Support Center |
| **UC-36** | Chat with Live Support Agent | Passenger/Driver| Support Live Chat |
| **UC-37** | Update Base Tariff Rates | Admin | System Settings Panel |
| **UC-38** | Configure Geofenced Surge Polygons| Admin | Geo-config Dashboard |
| **UC-39** | Review Platform Revenue Analytics| Finance Manager | Financial Ledger |
| **UC-40** | Suspend User Account | Admin | System Operations Panel |

---

## Detailed Use Case Specifications (UC-01 to UC-40)

### UC-01: Passenger Registration
* **Description**: A new passenger registers on the mobile application to book rides.
* **Actors**: Passenger, SMS Gateway (System).
* **Preconditions**: Passenger has downloaded the application and has cellular connectivity.
* **Postconditions**: Passenger profile created with state `UNVERIFIED` until OTP success, then transitioned to `ACTIVE`.
* **Normal Flow**:
  1. Passenger opens app, selects "Register".
  2. Passenger enters Full Name, Email, Phone number, and Password.
  3. Passenger clicks "Submit".
  4. System validates inputs and sends SMS containing 6-digit verification OTP.
  5. Passenger enters OTP.
  6. System registers account and transitions user status to `ACTIVE`.
* **Alternative Flow**: Social sign-up (UC-02 steps for Google/Apple).
* **Exception Flow**: Phone number already registered: System displays alert "Account exists" and redirects to login.
* **Business Rules**: BR-003, GDPR privacy constraints.
* **Priority**: High.

### UC-02: Passenger Login (OTP & OAuth)
* **Description**: An existing passenger authenticates their identity to access booking dashboards.
* **Actors**: Passenger, Google Auth API (External), Apple ID API (External).
* **Preconditions**: Account exists in user database.
* **Postconditions**: JWT access token issued to passenger device.
* **Normal Flow**:
  1. Passenger selects Login, enters phone number.
  2. System sends OTP via SMS.
  3. Passenger enters OTP.
  4. System grants access and initiates mapping dashboard.
* **Alternative Flow**: User selects "Login with Google/Apple". External API returns verify payload. System maps token to user record.
* **Exception Flow**: Invalid OTP entered: System displays error, permits 3 retries, then blocks phone number login for 15 mins.
* **Business Rules**: NFR-015, NFR-016.
* **Priority**: High.

### UC-03: Driver Registration
* **Description**: Driver candidate applies to join RideLink platform.
* **Actors**: Driver, Admin (System Reviewer).
* **Preconditions**: Driver has required licenses and documents on hand.
* **Postconditions**: Driver account created with status `PENDING_VERIFICATION`.
* **Normal Flow**:
  1. Driver opens app, selects "Apply as Driver".
  2. Driver inputs personal metadata and vehicle parameters.
  3. Driver uploads photos of license, insurance, and vehicle registration.
  4. System saves uploads to secure AWS S3 buckets and creates database logs.
* **Alternative Flow**: Fleet Manager adds driver to their business registry (UC-32).
* **Exception Flow**: Incomplete upload: System alerts driver and blocks submission.
* **Business Rules**: BR-003.
* **Priority**: High.

### UC-04: Driver Document Verification
* **Description**: Administrator audits and approves a driver's credentials.
* **Actors**: Administrator, Driver (System notifier).
* **Preconditions**: Driver is in `PENDING_VERIFICATION` status.
* **Postconditions**: Driver is set to `VERIFIED` and authorized to take ride dispatch orders.
* **Normal Flow**:
  1. Admin opens dashboard, selects "Pending Drivers".
  2. Admin reviews uploaded document images.
  3. Admin clicks "Verify Account".
  4. System sends success email/push notification to driver.
* **Alternative Flow**: Admin rejects documents: Inputs rejection reasons. System sets driver status to `REJECTED`, notifying driver.
* **Exception Flow**: Image loading failure: Admin clicks "Flag for re-upload", notifying driver.
* **Business Rules**: BR-003.
* **Priority**: High.

### UC-05: Driver Toggle Online/Offline
* **Description**: Driver changes operational availability status.
* **Actors**: Driver.
* **Preconditions**: Driver status is `VERIFIED`.
* **Postconditions**: Driver state updated to `ONLINE` or `OFFLINE` in location tracking services.
* **Normal Flow**:
  1. Driver slides availability switch to "Go Online".
  2. System connects WebSocket, publishes driver's coordinate updates to active memory.
* **Alternative Flow**: Driver slides "Go Offline". WebSocket closes, location record is removed from active matching cache.
* **Exception Flow**: Driver fatigue threshold reached (BR-006): System displays warning and forces offline toggle.
* **Business Rules**: BR-006, BR-007.
* **Priority**: High.

### UC-06: Set Saved Places (Home/Work)
* **Description**: Passenger saves frequently used coordinate pins.
* **Actors**: Passenger.
* **Preconditions**: Passenger is logged in.
* **Postconditions**: Coordinate pair saved under name string in database.
* **Normal Flow**:
  1. Passenger goes to Settings > Saved Places.
  2. Passenger searches location, inputs label string (e.g. "Work").
  3. Passenger clicks "Save". System updates profile database.
* **Alternative Flow**: None.
* **Exception Flow**: Database connection timeout: Local caching retains data, syncs on reload.
* **Business Rules**: NFR-023.
* **Priority**: Low.

### UC-07: Search Destination (Autocomplete)
* **Description**: Passenger enters query to find target location.
* **Actors**: Passenger, Google Places API (External).
* **Preconditions**: Active internet connection on passenger app.
* **Postconditions**: Selected address string and coordinates returned.
* **Normal Flow**:
  1. Passenger taps "Where to?".
  2. Passenger enters text string (e.g., "Colombo Fort").
  3. System calls Google API, returning 5 matches.
  4. Passenger selects desired destination.
* **Alternative Flow**: Selecting a coordinate pin on the map.
* **Exception Flow**: Zero API matches: Displays "Address not found, use map pin".
* **Business Rules**: NFR-004.
* **Priority**: High.

### UC-08: Estimate Ride Fare and ETA
* **Description**: Calculate pricing estimates and vehicle ETAs for a proposed route.
* **Actors**: Passenger, Google Directions API (External).
* **Preconditions**: Pickup and Drop-off locations defined.
* **Postconditions**: Fare estimate options displayed on UI.
* **Normal Flow**:
  1. System queries Google Directions API for distance/time matrix.
  2. System calls Tariff engine to calculate base rate + distance + traffic estimates.
  3. System queries Redis cache for nearby drivers to compute vehicle class ETAs.
  4. System renders estimates (e.g., "Economy: $5.00, 3 mins").
* **Alternative Flow**: Surge pricing enabled (UC-23): Displays surge indicator and adjusted price.
* **Exception Flow**: Routing failure: System displays route warning.
* **Business Rules**: BR-004.
* **Priority**: High.

### UC-09: Request Instant Booking
* **Description**: Passenger requests a ride in real-time.
* **Actors**: Passenger, System Matching Engine.
* **Preconditions**: Fare estimates rendered, payment method linked.
* **Postconditions**: Trip request entry queued with status `DISPATCHING`.
* **Normal Flow**:
  1. Passenger selects vehicle type, selects payment method, taps "Request Ride".
  2. System locks fare, reserves authorization hold on passenger credit card (if card selected).
  3. System creates a `Trip` database record with status `REQUESTED` and starts driver search.
* **Alternative Flow**: Scheduled Booking: Passenger selects date/time. System queues dispatch for later.
* **Exception Flow**: Payment card pre-auth fails: Booking blocked, alerts user to modify payment method.
* **Business Rules**: BR-002, BR-004.
* **Priority**: High.

### UC-10: Match & Dispatch Driver
* **Description**: Matches pending request with closest drivers.
* **Actors**: System.
* **Preconditions**: Trip request state is `DISPATCHING`.
* **Postconditions**: Trip assigned to driver or transitioned to `UNMATCHED`.
* **Normal Flow**:
  1. Matching Engine queries spatial DB for drivers within 3km of pickup coordinate.
  2. Matches are sorted by proximity.
  3. System sends dispatch offer to closest driver via WebSocket.
  4. If driver declines/expires, system queries next closest driver.
* **Alternative Flow**: Search radius expands sequentially (up to 7km) if no match in first 45s.
* **Exception Flow**: No active drivers found: System cancels request, transitions trip state to `FAILED`, and notifies passenger.
* **Business Rules**: NFR-033.
* **Priority**: High.

### UC-11: Accept Ride Match
* **Description**: Driver accepts a dispatch order.
* **Actors**: Driver.
* **Preconditions**: Dispatch offer sent to driver's HUD.
* **Postconditions**: Trip state updated to `ACCEPTED`, notifying passenger.
* **Normal Flow**:
  1. Driver receives alert HUD, taps "Accept" button.
  2. System cancels offers sent to other drivers for this trip.
  3. System sets Trip state to `ACCEPTED` and links Driver ID to the Trip record.
  4. Passenger screen shows driver details, vehicle plate, and route overlay.
* **Alternative Flow**: None.
* **Exception Flow**: Driver accepts after 15s limit: system flags offer as expired and assigns to next driver.
* **Business Rules**: NFR-001.
* **Priority**: High.

### UC-12: Reject Ride Match
* **Description**: Driver declines an incoming ride offer.
* **Actors**: Driver.
* **Preconditions**: Dispatch offer active on driver HUD.
* **Postconditions**: Offer redirected to next closest driver.
* **Normal Flow**:
  1. Driver taps "Decline" or lets the 15-second timer expire.
  2. System removes driver from this trip's search pool.
  3. System executes UC-10 to query the next available driver.
* **Alternative Flow**: None.
* **Exception Flow**: Driver rejects 3 rides in a row: System forces driver offline for 10 minutes (cool-down period).
* **Business Rules**: BR-007.
* **Priority**: High.

### UC-13: Cancel Booking Request (Pre-accept)
* **Description**: Passenger cancels ride request before matching.
* **Actors**: Passenger.
* **Preconditions**: Trip state is `DISPATCHING`.
* **Postconditions**: Trip state set to `CANCELLED`, pre-auth hold released.
* **Normal Flow**:
  1. Passenger taps "Cancel Request".
  2. System stops matching engine search, transitions Trip state to `CANCELLED`.
  3. System releases credit card pre-authorization hold.
* **Alternative Flow**: None.
* **Exception Flow**: Concurrent match occurs during cancel tap: Redirects to post-accept cancel flow.
* **Business Rules**: None.
* **Priority**: High.

### UC-14: Cancel Ride (Post-accept)
* **Description**: Passenger cancels booking after driver has accepted.
* **Actors**: Passenger, Driver (System notifier).
* **Preconditions**: Trip state is `ACCEPTED` or `ARRIVED`.
* **Postconditions**: Trip state set to `CANCELLED`. Cancellation charge processed.
* **Normal Flow**:
  1. Passenger clicks "Cancel Ride".
  2. System warns passenger about cancellation fee (if >3 minutes since accept).
  3. Passenger confirms. System sets Trip to `CANCELLED`, alerts driver.
  4. System processes cancellation fee.
* **Alternative Flow**: Cancellation occurs within 3 minutes: No fee charged.
* **Exception Flow**: DB transaction fails: Queue cancellation fee to billing retry workers.
* **Business Rules**: BR-002.
* **Priority**: High.

### UC-15: Cancel Ride (Driver)
* **Description**: Driver cancels accepted ride assignment.
* **Actors**: Driver.
* **Preconditions**: Trip state is `ACCEPTED` or `ARRIVED`.
* **Postconditions**: Driver unlinked from trip; trip re-queued for dispatch.
* **Normal Flow**:
  1. Driver clicks "Cancel", selects reason (e.g., "Passenger no-show").
  2. System removes driver ID link from trip, alerts passenger.
  3. System runs matching engine (UC-10) to find replacement driver.
* **Alternative Flow**: If driver waits >5 minutes at pickup (trip status `ARRIVED`): Driver cancels, charging passenger a cancellation fee.
* **Exception Flow**: Repeated driver cancellations: System logs warning, lowers driver priority score.
* **Business Rules**: BR-002.
* **Priority**: High.

### UC-16: Navigate to Pickup Point
* **Description**: Guide driver to the passenger's start coordinates.
* **Actors**: Driver, GPS Service.
* **Preconditions**: Trip state is `ACCEPTED`.
* **Postconditions**: Driver location tracked until arrival.
* **Normal Flow**:
  1. Driver app launches active routing HUD.
  2. Driver drives towards pickup point.
  3. System streams driver coordinates via WebSockets, rendering location to passenger screen.
* **Alternative Flow**: Route modification due to traffic: GPS service recalculates route automatically.
* **Exception Flow**: GPS connection dropped: Driver app falls back to cached offline maps interface.
* **Business Rules**: NFR-030.
* **Priority**: High.

### UC-17: Driver Arrived Notification
* **Description**: Alerts passenger that vehicle has arrived at pickup.
* **Actors**: Driver, System Geofence.
* **Preconditions**: Trip state is `ACCEPTED`.
* **Postconditions**: Trip state transitioned to `ARRIVED`, passenger notified.
* **Normal Flow**:
  1. Driver arrives near pickup coordinates.
  2. System geofencing automatically detects vehicle is within 50m of pickup point.
  3. System sets Trip state to `ARRIVED`, plays arrival alert sound on passenger device.
* **Alternative Flow**: Manual Trigger: If GPS drifts, driver clicks "I Have Arrived" button manually.
* **Exception Flow**: Driver clicks arrival button when >200m away: System blocks command, displaying warning.
* **Business Rules**: BR-002.
* **Priority**: High.

### UC-18: Verify Passenger OTP
* **Description**: Securely verify passenger identity prior to trip start.
* **Actors**: Driver, Passenger.
* **Preconditions**: Trip state is `ARRIVED`, vehicle stopped at pickup.
* **Postconditions**: Trip state verification successful.
* **Normal Flow**:
  1. Passenger boards vehicle.
  2. Passenger reads 4-digit code displayed on their app to driver.
  3. Driver inputs code on driver application HUD.
  4. System validates code matches DB trip verification code.
* **Alternative Flow**: Admin override: Driver calls passenger to verify name, support updates state if system is down.
* **Exception Flow**: Code mismatch: System alerts driver, blocks trip start.
* **Business Rules**: NFR-020.
* **Priority**: High.

### UC-19: Start Trip
* **Description**: Transition ride state to active transit.
* **Actors**: Driver.
* **Preconditions**: UC-18 verification successful.
* **Postconditions**: Trip state set to `IN_PROGRESS`.
* **Normal Flow**:
  1. Driver inputs correct OTP.
  2. Driver taps "Start Trip" button.
  3. System transitions Trip state to `IN_PROGRESS`, locks cancellation features on passenger app.
  4. System begins odometer log mapping.
* **Alternative Flow**: None.
* **Exception Flow**: DB update fails: App retries request with exponential backoff.
* **Business Rules**: NFR-023.
* **Priority**: High.

### UC-20: Active Trip Routing
* **Description**: Navigate driver and track passenger through transit route.
* **Actors**: Driver, System Geofencing.
* **Preconditions**: Trip state is `IN_PROGRESS`.
* **Postconditions**: Route monitored, coordinates saved to DB.
* **Normal Flow**:
  1. Driver follows GPS directions.
  2. Passenger app renders vehicle coordinate changes on maps.
  3. System logs coordinates to trip geometry database log.
* **Alternative Flow**: Route deviation: System detects vehicle has drifted from path, alerts passenger.
* **Exception Flow**: GPS signal loss: Driver uses offline compass directions, system interpolates route on sync.
* **Business Rules**: NFR-086.
* **Priority**: High.

### UC-21: End Trip at Destination
* **Description**: Driver completes transit delivery.
* **Actors**: Driver, Passenger.
* **Preconditions**: Trip state is `IN_PROGRESS`, vehicle arrived within target geofence coordinates.
* **Postconditions**: Trip state set to `COMPLETED`, invoice generated.
* **Normal Flow**:
  1. Vehicle arrives at destination, driver taps "End Trip" button.
  2. System records final timestamp, distance travelled, and calculates final invoice fare.
  3. System transitions Trip state to `COMPLETED` and initiates payment debit routines.
* **Alternative Flow**: Passenger requests early drop-off: Driver stops and ends trip early. System recalculates fare based on actual coordinates.
* **Exception Flow**: Network failure: Offline buffer stores completion telemetry, uploads on reconnect.
* **Business Rules**: BR-001.
* **Priority**: High.

### UC-22: Apply Promo Code
* **Description**: Apply discount codes to passengers' trip calculations.
* **Actors**: Passenger.
* **Preconditions**: Ride booking request is open.
* **Postconditions**: Coupon applied, reducing booking fare estimate.
* **Normal Flow**:
  1. Passenger enters promo code string (e.g. "RIDE50").
  2. System validates code expiry date and usage limitations.
  3. System applies discount (percentage or flat rate) to estimate displays.
* **Alternative Flow**: Auto-apply best available coupon in passenger wallet.
* **Exception Flow**: Code invalid/expired: System displays error alert "Promo code invalid".
* **Business Rules**: FR-076.
* **Priority**: Medium.

### UC-23: Process Dynamic Surge Pricing
* **Description**: System increases base fare rates during high demand spikes.
* **Actors**: System Engine.
* **Preconditions**: High booking rate detected relative to active drivers in geofence.
* **Postconditions**: Surge pricing factor (e.g. 1.5x) applied to active tariff matrices.
* **Normal Flow**:
  1. System checks active geofence demand ratio every 60 seconds.
  2. If requests > online drivers by 20%, surge multiplier calculations run.
  3. Base tariff rate is multiplied by surge factor for all incoming booking requests in that area.
* **Alternative Flow**: None.
* **Exception Flow**: Spatial DB failure: System falls back to default base rates.
* **Business Rules**: BR-004.
* **Priority**: High.

### UC-24: Auto-Debit Card Payment
* **Description**: Deducts trip costs from passenger's linked credit card.
* **Actors**: System Billing Engine, Stripe API (External).
* **Preconditions**: Trip state is `COMPLETED`, payment method is Credit/Debit card.
* **Postconditions**: Cash received, invoice marked `PAID`.
* **Normal Flow**:
  1. System captures card transaction via tokenized Stripe client call.
  2. Stripe returns transaction success token.
  3. System marks Invoice as `PAID`.
  4. System allocates driver's commission balance splits to driver wallet database.
* **Alternative Flow**: Card pre-auth hold exists: Capture payment from hold balance.
* **Exception Flow**: Insufficient funds: Stripe returns failure. Invoice set to `UNPAID`. System locks passenger account from requesting new rides, transfers debit amount to system debt ledger.
* **Business Rules**: BR-001, NFR-076.
* **Priority**: High.

### UC-25: Process Cash Payment
* **Description**: Driver collects payment directly in physical currency.
* **Actors**: Driver, Passenger, System Billing Engine.
* **Preconditions**: Trip state is `COMPLETED`, payment method is Cash.
* **Postconditions**: Driver collects cash, system deducts platform commission from driver's digital wallet balance.
* **Normal Flow**:
  1. Passenger handovers estimated cash sum to driver.
  2. Driver counts cash, hits "Cash Received" button on app.
  3. System marks Invoice status as `PAID`.
  4. System subtracts platform commission (18%) from the driver's virtual wallet ledger.
* **Alternative Flow**: Passenger gives extra cash as tip: Driver logs tips to compute daily records.
* **Exception Flow**: Passenger does not pay: Driver logs "Passenger did not pay dispute", ticket routed to support.
* **Business Rules**: BR-001, BR-005.
* **Priority**: High.

### UC-26: Split Ride Fare
* **Description**: Share trip costs among multiple passengers.
* **Actors**: Passenger (Initiator), Passengers (Recipients).
* **Preconditions**: Trip is active or completed.
* **Postconditions**: Fare divided, separate invoice items generated.
* **Normal Flow**:
  1. Initiating passenger taps "Split Fare", selects up to 2 active contact phone numbers.
  2. Recipients receive push notification and accept split request.
  3. System splits total bill into equal portions and processes separate card charges.
* **Alternative Flow**: Reject Split: Recipient rejects split request, system returns balance billing to initiator.
* **Exception Flow**: One recipient's payment card fails: System bills initiator for the unpaid share.
* **Business Rules**: FR-072.
* **Priority**: Medium.

### UC-27: Top-Up In-App Wallet
* **Description**: Passenger transfers cash to digital in-app wallet.
* **Actors**: Passenger, Stripe API (External).
* **Preconditions**: Passenger card linked.
* **Postconditions**: Wallet balance updated.
* **Normal Flow**:
  1. Passenger selects Wallet > Top Up.
  2. Passenger enters amount (e.g. $10.00).
  3. System processes charge via Stripe.
  4. Stripe confirms, system updates wallet ledger.
* **Alternative Flow**: Apple Pay/Google Pay checkout options.
* **Exception Flow**: Stripe transaction rejected: System displays top-up failure notice.
* **Business Rules**: NFR-076.
* **Priority**: High.

### UC-28: Request Earning Payout
* **Description**: Driver requests balance payout to their bank.
* **Actors**: Driver.
* **Preconditions**: Driver wallet balance > $20.00 (BR-005).
* **Postconditions**: Payout entry queued with status `PENDING`.
* **Normal Flow**:
  1. Driver opens Wallet, clicks "Request Payout".
  2. Driver enters withdrawal sum.
  3. System validates minimum limit parameters and creates payout queue log.
* **Alternative Flow**: Fleet drivers: Earnings redirected to Fleet Manager wallet.
* **Exception Flow**: Balance under threshold: Button disabled with warning text.
* **Business Rules**: BR-005.
* **Priority**: High.

### UC-29: Approve Payout Batch
* **Description**: Finance manager approves driver withdrawals.
* **Actors**: Finance Manager, Banking API (External).
* **Preconditions**: Payout queue entries exist with status `PENDING`.
* **Postconditions**: Payout entries processed, bank transactions triggered.
* **Normal Flow**:
  1. Finance manager filters dashboard by "Pending Payouts".
  2. Manager reviews balances, clicks "Approve and Export Batch".
  3. System hits banking API to route wire transfers.
  4. System transitions payout records to `PROCESSED` and decrements driver wallets.
* **Alternative Flow**: Reject payout: Manager enters rejection reason. System flags entry as `REJECTED` and returns funds to driver wallet.
* **Exception Flow**: Banking network offline: System flags batch as `FAILED` and raises support alerts.
* **Business Rules**: BR-005.
* **Priority**: High.

### UC-30: Trigger Emergency SOS
* **Description**: Passenger or driver alerts safety response team during dangerous events.
* **Actors**: Passenger or Driver.
* **Preconditions**: Active trip is in progress.
* **Postconditions**: SOS system alerts raised.
* **Normal Flow**:
  1. User holds red "SOS" button for 2 seconds.
  2. App triggers audio capture using microphone.
  3. System initiates UC-31 to dispatch coordinates and alert contacts.
* **Alternative Flow**: Silent tap: Tap button twice silently without audible phone sirens.
* **Exception Flow**: Zero cellular network: App attempts to send coordinate data via SMS gateway protocol.
* **Business Rules**: NFR-051.
* **Priority**: High.

### UC-31: Broadcast SOS SMS & Telemetry
* **Description**: Deliver emergency details to response teams.
* **Actors**: System, Twilio API (External), Police API (External).
* **Preconditions**: UC-30 triggered.
* **Postconditions**: Emergency alerts dispatched, active monitoring logs open.
* **Normal Flow**:
  1. System reads user's saved emergency contact numbers from DB.
  2. System routes SMS texts containing tracking map URLs using Twilio.
  3. System sends real-time coordinates to local emergency services.
  4. System opens a high-priority warning dashboard on the Admin portal.
* **Alternative Flow**: None.
* **Exception Flow**: Twilio gateway down: System retries using secondary SMS vendor APIs.
* **Business Rules**: NFR-027.
* **Priority**: High.

### UC-32: Track Active Fleet Vehicles
* **Description**: Fleet Manager monitors vehicle locations.
* **Actors**: Fleet Manager.
* **Preconditions**: Manager is logged into Fleet Console, linked vehicles are online.
* **Postconditions**: Live vehicle pins rendered on maps.
* **Normal Flow**:
  1. Fleet Manager selects "Fleet Map".
  2. System renders active coordinates of all online drivers associated with fleet ID.
  3. Manager clicks vehicle icon to view telemetry (speed, fuel, active passenger).
* **Alternative Flow**: Historical track view: Manager selects specific date range to render path trails.
* **Exception Flow**: Driver offline: Displays "Offline, Last seen 1h ago".
* **Business Rules**: FR-138.
* **Priority**: Medium.

### UC-33: Rate Driver & Leave Review
* **Description**: Passenger submits trip rating and reviews.
* **Actors**: Passenger.
* **Preconditions**: Trip status is `COMPLETED`.
* **Postconditions**: Average ratings updated.
* **Normal Flow**:
  1. Passenger app displays popup overlay with 5-star selector.
  2. Passenger selects 5 stars, enters comment, and taps "Submit".
  3. System saves review to database, calculates new aggregate rating for driver.
* **Alternative Flow**: Tap "Skip": Review closed, defaults rating entry to empty.
* **Exception Flow**: Offensive comments entered: Sentiment filter detects profanity, flags review for admin vetting.
* **Business Rules**: BR-007.
* **Priority**: High.

### UC-34: Rate Passenger
* **Description**: Driver submits rating on passenger behavior.
* **Actors**: Driver.
* **Preconditions**: Trip status is `COMPLETED`.
* **Postconditions**: Passenger average rating updated.
* **Normal Flow**:
  1. Driver app displays post-trip overlay.
  2. Driver selects star score (1-5), taps "Submit".
  3. System saves record, updates passenger's rating.
* **Alternative Flow**: None.
* **Exception Flow**: Mismatched trip rating database key: App alerts user and logs validation error.
* **Business Rules**: FR-104.
* **Priority**: High.

### UC-35: File Customer Support Ticket
* **Description**: User registers a complaint or lost item.
* **Actors**: Passenger or Driver.
* **Preconditions**: Relevant trip exists in database.
* **Postconditions**: Support ticket created in status `OPEN`.
* **Normal Flow**:
  1. User selects Trip History > Select Trip > "Help".
  2. User selects category ("Charged incorrect fare") and types details.
  3. User submits. System creates ticket, assigning UUID.
* **Alternative Flow**: User attaches image file showing error or issue.
* **Exception Flow**: Ticket category null: User blocked from submitting.
* **Business Rules**: FR-127.
* **Priority**: Medium.

### UC-36: Chat with Live Support Agent
* **Description**: Users communicate in real-time with customer service.
* **Actors**: Passenger/Driver, Customer Support Agent.
* **Preconditions**: Active support ticket assigned to agent.
* **Postconditions**: Chat log closed, ticket status set to `RESOLVED`.
* **Normal Flow**:
  1. User clicks "Live Chat".
  2. Support console alerts agent, opening chat view.
  3. User and Agent exchange messages via WebSockets.
  4. Agent resolves issue, clicks "End Chat".
* **Alternative Flow**: User exits app: Ticket pauses, resumes on reconnect.
* **Exception Flow**: Zero agents online: Automated chatbot takes messages (UC-154).
* **Business Rules**: FR-120.
* **Priority**: Medium.

### UC-37: Update Base Tariff Rates
* **Description**: Admin modifies platform pricing rates.
* **Actors**: Admin.
* **Preconditions**: Admin has pricing configuration credentials.
* **Postconditions**: New pricing matrices active in system calculations.
* **Normal Flow**:
  1. Admin opens Admin Settings > Pricing config.
  2. Admin enters new rates (e.g., Mini Base Fare: $1.20 to $1.40).
  3. Admin clicks "Update Tariff".
  4. System updates config cache, applying adjustments to future estimates.
* **Alternative Flow**: Set promo schedule: Apply tariff drops for future date ranges.
* **Exception Flow**: Rate field negative value: Input validation blocks write.
* **Business Rules**: FR-114.
* **Priority**: High.

### UC-38: Configure Geofenced Surge Polygons
* **Description**: Define geographical zones where surge pricing applies.
* **Actors**: Admin.
* **Preconditions**: Admin has dashboard permissions.
* **Postconditions**: Spatial geofence boundaries stored in GIS tables.
* **Normal Flow**:
  1. Admin opens Geofence Dashboard, displays Google map.
  2. Admin draws polygon on map using coordinates pointer.
  3. Admin names region (e.g. "Airport Zone") and sets base surge coefficient.
  4. Admin clicks "Activate Geofence". System updates spatial database.
* **Alternative Flow**: Disable Geofence: Toggle active flag to false.
* **Exception Flow**: Overlapping bounds: System alerts admin, requires correction.
* **Business Rules**: FR-115.
* **Priority**: High.

### UC-39: Review Platform Revenue Analytics
* **Description**: Access aggregate financial performance charts.
* **Actors**: Finance Manager.
* **Preconditions**: Manager is logged into Finance console.
* **Postconditions**: Transaction logs and revenue charts displayed.
* **Normal Flow**:
  1. Finance manager opens Dashboard, selects date range.
  2. System queries database logs, aggregates total revenues, commissions, and tips.
  3. System renders dynamic line charts and ledger tables.
* **Alternative Flow**: Export CSV: Manager clicks "Export", system downloads CSV ledger.
* **Exception Flow**: Database overload: Renders cached aggregations from Redis store.
* **Business Rules**: FR-121.
* **Priority**: High.

### UC-40: Suspend User Account
* **Description**: Revoke platform access privileges for accounts with violations.
* **Actors**: Administrator.
* **Preconditions**: Target user profile exists.
* **Postconditions**: User state transitioned to `SUSPENDED`, active sessions revoked.
* **Normal Flow**:
  1. Admin searches user by phone number, selects profile details.
  2. Admin clicks "Suspend Account", writes reason log.
  3. System updates database user state flag to `SUSPENDED`.
  4. System invalidates user access JWT tokens, logging user out of client app.
* **Alternative Flow**: Revoke Suspension: Admin clicks "Activate Account", resetting user status.
* **Exception Flow**: Admin attempts to suspend Super Admin account: System blocks action, raising safety alerts.
* **Business Rules**: FR-113.
* **Priority**: High.


---

# Section 11, 12, 13, 14 & 15: UML and PlantUML Diagrams

This section contains the **PlantUML specifications** for all system models. These specifications can be rendered directly using any standard PlantUML renderer.

---

## 1. Use Case Diagram

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle

actor Passenger as P
actor Driver as D
actor Administrator as A
actor "Customer Support" as CS
actor "Finance Manager" as FM

rectangle "RideLink System" {
    usecase "Register & Verify OTP" as UC_Reg
    usecase "Request Booking" as UC_Req
    usecase "Cancel Ride" as UC_Cancel
    usecase "Track Active Ride" as UC_Track
    usecase "Process Payment" as UC_Pay
    usecase "Rate and Review" as UC_Rate
    usecase "Accept/Reject Match" as UC_Accept
    usecase "Navigate Route" as UC_Nav
    usecase "Update Trip Status" as UC_Status
    usecase "Manage Earnings" as UC_Earnings
    usecase "Vet Driver Documents" as UC_Vet
    usecase "Resolve Complaints" as UC_Support
    usecase "Audit Ledger & Revenue" as UC_Finance
}

P --> UC_Reg
P --> UC_Req
P --> UC_Cancel
P --> UC_Track
P --> UC_Pay
P --> UC_Rate
P --> UC_Support

D --> UC_Reg
D --> UC_Accept
D --> UC_Nav
D --> UC_Status
D --> UC_Earnings
D --> UC_Support

A --> UC_Vet
A --> UC_Cancel
A --> UC_Support

CS --> UC_Support

FM --> UC_Finance
FM --> UC_Earnings
@endum
```

---

## 2. Activity Diagrams

### 2.1 Passenger Booking Flow
```plantuml
@startuml
start
:Enter destination address;
:Autocomplete options displayed;
:Select address or place pin;
:Query route & fare estimates;
:Choose vehicle class and payment method;
:Apply promotion code (optional);
if (Verify card pre-authorization?) then (fails)
    :Alert payment error;
    stop
else (success)
    :Dispatch booking request;
    :Start search matching countdown;
    if (Driver accepts?) then (no/timeout)
        :Expand search radius;
        if (Driver accepts on retry?) then (no)
            :Show "No drivers found";
            stop
        else (yes)
        endif
    else (yes)
    endif
    :Display driver details and ETA;
    stop
endif
@endum
```

### 2.2 Driver Accept Ride
```plantuml
@startuml
start
:System notifies driver of matching request;
:Play alert tone and display ride HUD;
:Start 15-second countdown timer;
if (Driver clicks Accept?) then (no/timeout)
    :Alert expires;
    :Flag driver as skipped;
    :Query next available driver;
    stop
else (yes)
    :Set trip state to ACCEPTED;
    :Launch GPS turn-by-turn navigation;
    :Route to passenger pickup;
    stop
endif
@endum
```

### 2.3 Payment Processing
```plantuml
@startuml
start
:Trip status set to COMPLETED;
:Read selected payment method;
if (Method is Cash?) then (yes)
    :Display invoice sum;
    :Collect cash manually;
    :Driver logs cash receipt;
    :Debit platform commission from driver balance;
else (Card / Wallet)
    :Call payment gateway token;
    if (Transaction success?) then (yes)
        :Set payment status to PAID;
        :Send payment success notification;
    else (no)
        :Flag invoice as UNPAID;
        :Link outstanding debt to passenger profile;
        :Block passenger from future bookings;
    endif
endif
:Generate PDF receipt;
:Email receipt to passenger;
stop
@endum
```

### 2.4 Ride Completion
```plantuml
@startuml
start
:Vehicle arrives near drop-off coordinates;
:Driver clicks "End Trip";
:Verify destination geofence;
:Record trip end timestamp and end coordinates;
:Compute total distance and time;
:Initiate payment processing flow;
:Allocate earnings splits to driver wallet;
:Trigger rating overlays for both actors;
stop
@endum
```

### 2.5 Cancellation Flow
```plantuml
@startuml
start
:Initiate cancellation request;
if (Actor is Passenger?) then (yes)
    if (Driver accepted match?) then (yes)
        if (Elapsed time since accept > 3 mins?) then (yes)
            :Charge passenger cancellation fee;
            :Credit cancellation share to driver;
        else (no)
            :Free cancellation;
        endif
    else (no)
        :Free cancellation;
    endif
    :Re-verify card hold releases;
else (Driver)
    if (Arrived state active & waited > 5 mins?) then (yes)
        :Charge passenger cancellation fee;
        :Credit cancellation share to driver;
    else (no)
        :Flag driver cancellation count;
        :Re-dispatch trip to next driver;
    endif
endif
:Set trip status to CANCELLED;
stop
@endum
```

### 2.6 Registration & Verification
```plantuml
@startuml
start
:Select role (Passenger / Driver);
:Input personal registry details;
if (Role is Passenger?) then (yes)
    :Verify mobile number via SMS OTP;
    :Active account profile instantly;
else (Driver)
    :Upload licenses, vehicle logbook, insurance images;
    :Submit application;
    :Status set to PENDING_VERIFICATION;
    partition "Admin Dashboard Operations" {
        :Admin reviews documents;
        if (Documents valid?) then (yes)
            :Approve application;
            :Driver set to ACTIVE;
        else (no)
            :Input rejection notes;
            :Application set to REJECTED;
        endif
    }
endif
stop
@endum
```

---

## 3. Sequence Diagrams

### 3.1 Booking Ride Sequence
```plantuml
@startuml
autonumber
actor Passenger as P
participant "Mobile App UI" as UI
participant "API Gateway" as GW
participant "Matching Engine" as ME
database "Spatial Redis" as DB

P -> UI: Input destination and click Request
UI -> GW: POST /v1/trips/book (auth-token, bookingDetails)
activate GW
GW -> ME: InitiateMatch(passengerId, pickupCoords, dropCoords)
activate ME
ME -> DB: GeoRadiusQuery(pickupCoords, 3km)
activate DB
DB --> ME: List of nearby active driver IDs
deactivate DB
loop for each driver in list
    ME -> GW: DispatchOffer(driverId, tripId)
    GW --> ME: Offer rejected/timed out
end
ME --> GW: MatchFound(driverId, vehicleDetails)
deactivate ME
GW --> UI: BookingDetailsResponse(driverName, plateNumber, ETA)
deactivate GW
UI --> P: Render matched driver details and map overlay
@endum
```

### 3.2 Payment Process Sequence
```plantuml
@startuml
autonumber
participant "Trip Service" as TS
participant "Billing Engine" as BE
participant "Stripe API" as Stripe
database "PostgreSQL DB" as PG
participant "Notification Service" as NS

TS -> BE: ProcessInvoice(tripId, passengerId, driverId, fareAmount)
activate BE
BE -> PG: GetPassengerCardToken(passengerId)
activate PG
PG --> BE: cardToken
deactivate PG
BE -> Stripe: ChargeCard(cardToken, amount, "RideLink Trip")
activate Stripe
Stripe --> BE: chargeSuccessToken
deactivate Stripe
BE -> PG: WriteLedgerEntry(tripId, driverId, creditAmount, commAmount)
activate PG
PG --> BE: ledgerUpdated
deactivate PG
BE -> TS: BillingSuccessStatus()
deactivate BE
TS -> NS: SendReceipt(passengerEmail, invoicePDF)
activate NS
NS --> TS: receiptSent
deactivate NS
@endum
```

### 3.3 Driver Acceptance Sequence
```plantuml
@startuml
autonumber
actor Driver as D
participant "Driver Mobile HUD" as UI
participant "WebSocket Gateway" as WS
participant "Trip Service" as TS
database "PostgreSQL DB" as PG

WS -> UI: Emit "RIDE_OFFER" (tripDetails, countdown)
D -> UI: Clicks Accept
UI -> WS: Send WS message "OFFER_ACCEPTED" (driverId, tripId)
activate WS
WS -> TS: BindDriver(tripId, driverId)
activate TS
TS -> PG: UPDATE trips SET status='ACCEPTED', driver_id=driverId
activate PG
PG --> TS: rowsUpdated
deactivate PG
TS --> WS: BindSuccess()
deactivate TS
WS --> UI: NavigationRouteUrl()
deactivate WS
@endum
```

### 3.4 Ride Completion Sequence
```plantuml
@startuml
autonumber
actor Driver as D
participant "Driver Mobile HUD" as UI
participant "API Gateway" as GW
participant "Trip Service" as TS
participant "Billing Engine" as BE
actor Passenger as P

D -> UI: Taps "End Trip" at destination
UI -> GW: POST /v1/trips/complete (tripId, currentCoordinates)
activate GW
GW -> TS: CompleteTrip(tripId)
activate TS
TS -> BE: InitiateBilling(tripId)
activate BE
BE --> TS: PaymentSuccessful
deactivate BE
TS -> GW: TripFinishedDetails(fareSum, routeDistance)
deactivate TS
GW -> UI: ShowEarningsSummary()
GW -> P: ShowRateReviewPopup()
deactivate GW
@endum
```

### 3.5 Admin Verification Sequence
```plantuml
@startuml
autonumber
actor Admin as A
participant "Admin Web Portal" as Portal
participant "Operations Service" as OS
database "PostgreSQL DB" as DB
participant "S3 Storage" as S3

A -> Portal: Selects Pending Driver applications
Portal -> OS: GET /v1/admin/drivers/pending
activate OS
OS -> DB: SELECT * FROM drivers WHERE status='PENDING'
activate DB
DB --> OS: PendingDriversRecords
deactivate DB
OS --> Portal: PendingDriversList
deactivate OS
Portal -> A: Renders application tables and document preview triggers
A -> Portal: Clicks preview document
Portal -> S3: GetSignedUrl(documentPath)
activate S3
S3 --> Portal: signedUrl
deactivate S3
Portal --> A: Render document image
A -> Portal: Click Verify Application
Portal -> OS: PUT /v1/admin/drivers/verify (driverId, status='ACTIVE')
activate OS
OS -> DB: UPDATE drivers SET status='ACTIVE' WHERE id=driverId
activate DB
DB --> OS: updateStatusSuccess
deactivate DB
OS --> Portal: VerificationApplied()
deactivate OS
Portal --> A: Render Success alerts
@endum
```

---

## 4. UML Class Diagram

```plantuml
@startuml
class User {
  +uuid id
  +string first_name
  +string last_name
  +string phone_number
  +string email
  +string status
  +float rating
  +timestamp created_at
  +register()
  +login()
}

class Passenger {
  +string card_token
  +string home_address
  +string work_address
  +requestRide()
  +cancelRide()
  +rateDriver()
}

class Driver {
  +string license_number
  +string verification_status
  +boolean is_online
  +float earnings_balance
  +toggleStatus()
  +acceptMatch()
  +withdrawEarnings()
}

class Vehicle {
  +uuid id
  +string license_plate
  +string make
  +string model
  +string color
  +string type
  +uuid driver_id
  +verifyVehicle()
}

class Trip {
  +uuid id
  +uuid passenger_id
  +uuid driver_id
  +string status
  +string pickup_address
  +string dropoff_address
  +point pickup_geom
  +point dropoff_geom
  +string otp_code
  +timestamp start_time
  +timestamp end_time
  +calculateETA()
  +startTrip()
  +endTrip()
}

class Payment {
  +uuid id
  +uuid trip_id
  +float amount
  +string payment_method
  +string payment_status
  +string stripe_charge_id
  +timestamp processed_at
  +captureCharge()
  +refundCharge()
}

class Wallet {
  +uuid id
  +uuid user_id
  +float balance
  +string currency
  +adjustBalance()
}

class Admin {
  +uuid id
  +string role_level
  +auditSystem()
  +verifyDriver()
}

class Notification {
  +uuid id
  +uuid user_id
  +string title
  +string body
  +string type
  +boolean is_read
  +sendPushNotification()
}

class Review {
  +uuid id
  +uuid trip_id
  +uuid reviewer_id
  +uuid reviewee_id
  +int star_rating
  +string comments
  +submitReview()
}

class Complaint {
  +uuid id
  +uuid trip_id
  +uuid user_id
  +string category
  +string status
  +string details
  +resolveComplaint()
}

class Coupon {
  +uuid id
  +string code
  +string discount_type
  +float value
  +timestamp expiry_date
  +int max_uses
  +validateCoupon()
}

User <|-- Passenger
User <|-- Driver
User <|-- Admin

Driver "1" -- "0..3" Vehicle: operates
Passenger "1" -- "0..*" Trip: books
Driver "1" -- "0..*" Trip: drives
Trip "1" -- "0..1" Payment: billed_by
User "1" -- "1" Wallet: holds
Trip "1" -- "0..2" Review: rated_by
Trip "1" -- "0..*" Complaint: has_dispute
Passenger "1" -- "0..*" Coupon: holds
User "1" -- "0..*" Notification: receives
@endum
```

---

## 5. Entity-Relationship (ER) Diagram

```plantuml
@startuml
skinparam linetype ortho

entity "users" as users {
  *id : uuid <<PK>>
  --
  first_name : varchar(50)
  last_name : varchar(50)
  email : varchar(100)
  phone_number : varchar(15)
  password_hash : varchar(255)
  status : varchar(20)
  rating : numeric(3,2)
  created_at : timestamp
}

entity "passengers" as passengers {
  *user_id : uuid <<PK, FK>>
  --
  stripe_customer_id : varchar(100)
  home_lat : double precision
  home_lng : double precision
  work_lat : double precision
  work_lng : double precision
}

entity "drivers" as drivers {
  *user_id : uuid <<PK, FK>>
  --
  license_number : varchar(50)
  background_checked : boolean
  is_online : boolean
  verification_status : varchar(20)
}

entity "vehicles" as vehicles {
  *id : uuid <<PK>>
  --
  driver_id : uuid <<FK>>
  license_plate : varchar(15)
  make : varchar(50)
  model : varchar(50)
  year : integer
  color : varchar(20)
  category : varchar(20)
}

entity "trips" as trips {
  *id : uuid <<PK>>
  --
  passenger_id : uuid <<FK>>
  driver_id : uuid <<FK>>
  vehicle_id : uuid <<FK>>
  pickup_address : varchar(255)
  pickup_geom : geometry(Point, 4326)
  dropoff_address : varchar(255)
  dropoff_geom : geometry(Point, 4326)
  status : varchar(30)
  otp_code : varchar(4)
  distance_meters : integer
  duration_seconds : integer
  start_time : timestamp
  end_time : timestamp
  created_at : timestamp
}

entity "payments" as payments {
  *id : uuid <<PK>>
  --
  trip_id : uuid <<FK>>
  amount : numeric(10,2)
  commission : numeric(10,2)
  tax : numeric(10,2)
  payment_method : varchar(20)
  payment_status : varchar(20)
  stripe_charge_id : varchar(100)
  created_at : timestamp
}

entity "wallets" as wallets {
  *id : uuid <<PK>>
  --
  user_id : uuid <<FK>>
  balance : numeric(12,2)
  currency : varchar(3)
}

entity "wallet_transactions" as wallet_transactions {
  *id : uuid <<PK>>
  --
  wallet_id : uuid <<FK>>
  amount : numeric(12,2)
  type : varchar(20)
  reference_id : uuid
  created_at : timestamp
}

users ||--|| passengers
users ||--|| drivers
drivers ||--o{ vehicles
passengers ||--o{ trips
drivers ||--o{ trips
vehicles ||--o{ trips
trips ||--o| payments
users ||--|| wallets
wallets ||--o{ wallet_transactions
@endum
```


---

# Section 16: Database Design

This section details the normalized **35 database tables** structure for the RideLink platform. The database architecture is built on PostgreSQL 15, leveraging the **PostGIS** extension for spatial geometries.

---

## Database Schemas Reference

### 1. `users`
* **Description**: Holds core authentication and identification metrics for all platform actors.
* **Columns**:
  * `id` (UUID, Primary Key, Default: `uuid_generate_v4()`)
  * `first_name` (VARCHAR(50), NOT NULL)
  * `last_name` (VARCHAR(50), NOT NULL)
  * `email` (VARCHAR(100), UNIQUE, NOT NULL)
  * `phone_number` (VARCHAR(15), UNIQUE, NOT NULL)
  * `password_hash` (VARCHAR(255), NOT NULL)
  * `role` (VARCHAR(20), NOT NULL) -- E.g. 'PASSENGER', 'DRIVER', 'SUPPORT', etc.
  * `status` (VARCHAR(20), Default: 'ACTIVE')
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)
  * `updated_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)
* **Indexes**:
  * `idx_users_email` (B-Tree on `email`)
  * `idx_users_phone` (B-Tree on `phone_number`)

### 2. `passengers`
* **Description**: Extension of the users table holding passenger-specific data points.
* **Columns**:
  * `user_id` (UUID, Primary Key, Foreign Key referencing `users(id)` ON DELETE CASCADE)
  * `stripe_customer_id` (VARCHAR(100), NULL)
  * `home_address` (VARCHAR(255), NULL)
  * `work_address` (VARCHAR(255), NULL)
  * `rating` (NUMERIC(3,2), Default: 5.00)
* **Relationships**: One-to-One mapping to `users`.

### 3. `drivers`
* **Description**: Extension of the users table holding driver verification states and balances.
* **Columns**:
  * `user_id` (UUID, Primary Key, Foreign Key referencing `users(id)` ON DELETE CASCADE)
  * `license_number` (VARCHAR(50), UNIQUE, NOT NULL)
  * `is_online` (BOOLEAN, Default: `FALSE`)
  * `verification_status` (VARCHAR(20), Default: 'PENDING')
  * `fatigue_timer_minutes` (INTEGER, Default: 0)
  * `rating` (NUMERIC(3,2), Default: 5.00)
* **Indexes**:
  * `idx_drivers_online` (B-Tree on `is_online` WHERE `is_online` IS TRUE)

### 4. `administrators`
* **Description**: System administrator security parameters.
* **Columns**:
  * `user_id` (UUID, Primary Key, Foreign Key referencing `users(id)` ON DELETE CASCADE)
  * `role_level` (VARCHAR(30), NOT NULL) -- E.g. 'SUPER_ADMIN', 'FINANCE', 'FLEET'
  * `mfa_secret` (VARCHAR(128), NULL)

### 5. `vehicles`
* **Description**: Vehicles registered to driver accounts.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `driver_id` (UUID, Foreign Key referencing `drivers(user_id)` ON DELETE CASCADE)
  * `license_plate` (VARCHAR(15), UNIQUE, NOT NULL)
  * `make` (VARCHAR(50), NOT NULL)
  * `model` (VARCHAR(50), NOT NULL)
  * `year` (INTEGER, NOT NULL)
  * `color` (VARCHAR(20), NOT NULL)
  * `category` (VARCHAR(20), NOT NULL) -- 'MINI', 'SEDAN', 'LUXURY', 'TUKTUK'
  * `is_active` (BOOLEAN, Default: `TRUE`)
* **Indexes**:
  * `idx_vehicles_plate` (B-Tree on `license_plate`)

### 6. `driver_documents`
* **Description**: Stores driver licenses, permits, and background certificates.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `driver_id` (UUID, Foreign Key referencing `drivers(user_id)` ON DELETE CASCADE)
  * `document_type` (VARCHAR(30), NOT NULL) -- 'LICENSE', 'INSURANCE', 'REVENUE_LIC'
  * `document_url` (VARCHAR(512), NOT NULL)
  * `expiry_date` (DATE, NOT NULL)
  * `verification_status` (VARCHAR(20), Default: 'PENDING')
  * `rejection_notes` (TEXT, NULL)

### 7. `trips`
* **Description**: Captures all rides, routing metadata, and life-cycle progress states.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `passenger_id` (UUID, Foreign Key referencing `passengers(user_id)`)
  * `driver_id` (UUID, Foreign Key referencing `drivers(user_id)`, NULL)
  * `vehicle_id` (UUID, Foreign Key referencing `vehicles(id)`, NULL)
  * `pickup_address` (VARCHAR(255), NOT NULL)
  * `pickup_geom` (GEOMETRY(Point, 4326), NOT NULL)
  * `dropoff_address` (VARCHAR(255), NOT NULL)
  * `dropoff_geom` (GEOMETRY(Point, 4326), NOT NULL)
  * `status` (VARCHAR(30), Default: 'REQUESTED')
  * `otp_code` (VARCHAR(4), NOT NULL)
  * `distance_meters` (INTEGER, Default: 0)
  * `duration_seconds` (INTEGER, Default: 0)
  * `start_time` (TIMESTAMP, NULL)
  * `end_time` (TIMESTAMP, NULL)
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)
* **Indexes**:
  * `idx_trips_pickup_gist` (GiST on `pickup_geom`)
  * `idx_trips_status` (B-Tree on `status`)

### 8. `trip_waypoints`
* **Description**: Intermediate stops added by passengers during trip planning.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `trip_id` (UUID, Foreign Key referencing `trips(id)` ON DELETE CASCADE)
  * `stop_sequence` (INTEGER, NOT NULL)
  * `address` (VARCHAR(255), NOT NULL)
  * `waypoint_geom` (GEOMETRY(Point, 4326), NOT NULL)

### 9. `trip_coordinates`
* **Description**: High-frequency tracking database logs storing the vehicle's historical breadcrumb trails.
* **Columns**:
  * `id` (BIGSERIAL, Primary Key)
  * `trip_id` (UUID, Foreign Key referencing `trips(id)` ON DELETE CASCADE)
  * `coordinate` (GEOMETRY(Point, 4326), NOT NULL)
  * `speed_mps` (REAL, NOT NULL)
  * `recorded_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)
* **Indexes**:
  * `idx_coords_trip_id_time` (B-Tree on `trip_id`, `recorded_at` DESC)

### 10. `payments`
* **Description**: Transactional billing invoice events for trips.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `trip_id` (UUID, UNIQUE, Foreign Key referencing `trips(id)`)
  * `amount` (NUMERIC(10,2), NOT NULL)
  * `commission` (NUMERIC(10,2), NOT NULL)
  * `tax` (NUMERIC(10,2), Default: 0.00)
  * `payment_method` (VARCHAR(20), NOT NULL) -- 'CASH', 'CARD', 'WALLET'
  * `payment_status` (VARCHAR(20), Default: 'PENDING')
  * `stripe_charge_id` (VARCHAR(100), UNIQUE, NULL)
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 11. `refunds`
* **Description**: Support-approved refund entries.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `payment_id` (UUID, Foreign Key referencing `payments(id)`)
  * `amount` (NUMERIC(10,2), NOT NULL)
  * `reason` (TEXT, NOT NULL)
  * `processed_by` (UUID, Foreign Key referencing `users(id)`)
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 12. `wallets`
* **Description**: Digital account balance ledgers for both drivers and passengers.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `user_id` (UUID, UNIQUE, Foreign Key referencing `users(id)` ON DELETE CASCADE)
  * `balance` (NUMERIC(12,2), Default: 0.00)
  * `currency` (VARCHAR(3), Default: 'LKR')

### 13. `wallet_transactions`
* **Description**: Double-entry ledger audit record items for wallet operations.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `wallet_id` (UUID, Foreign Key referencing `wallets(id)` ON DELETE CASCADE)
  * `amount` (NUMERIC(12,2), NOT NULL)
  * `type` (VARCHAR(20), NOT NULL) -- 'CREDIT', 'DEBIT'
  * `description` (VARCHAR(255), NOT NULL)
  * `reference_id` (UUID, NULL) -- References trip, payout, or coupon
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)
* **Indexes**:
  * `idx_wallet_trans_wallet` (B-Tree on `wallet_id`)

### 14. `payout_requests`
* **Description**: Driver earnings payout claims.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `driver_id` (UUID, Foreign Key referencing `drivers(user_id)`)
  * `amount` (NUMERIC(12,2), NOT NULL)
  * `status` (VARCHAR(20), Default: 'PENDING')
  * `batch_id` (UUID, NULL)
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 15. `payout_batches`
* **Description**: Consolidated wire groups generated by Finance Managers.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `processed_by` (UUID, Foreign Key referencing `users(id)`)
  * `total_payout_sum` (NUMERIC(12,2), NOT NULL)
  * `status` (VARCHAR(20), Default: 'QUEUED')
  * `processed_at` (TIMESTAMP, NULL)

### 16. `coupons`
* **Description**: System promotion settings.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `code` (VARCHAR(20), UNIQUE, NOT NULL)
  * `discount_type` (VARCHAR(20), NOT NULL) -- 'PERCENT', 'FLAT'
  * `value` (NUMERIC(10,2), NOT NULL)
  * `expiry_date` (DATE, NOT NULL)
  * `max_uses_per_user` (INTEGER, Default: 1)
  * `max_total_uses` (INTEGER, Default: 1000)

### 17. `coupon_usages`
* **Description**: Tracks user applications of promo codes.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `coupon_id` (UUID, Foreign Key referencing `coupons(id)`)
  * `user_id` (UUID, Foreign Key referencing `users(id)`)
  * `trip_id` (UUID, Foreign Key referencing `trips(id)`)
  * `applied_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 18. `reviews`
* **Description**: Passenger rating logs assessing driver performance.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `trip_id` (UUID, UNIQUE, Foreign Key referencing `trips(id)`)
  * `passenger_id` (UUID, Foreign Key referencing `passengers(user_id)`)
  * `driver_id` (UUID, Foreign Key referencing `drivers(user_id)`)
  * `rating_stars` (INTEGER, NOT NULL)
  * `comment` (TEXT, NULL)
  * `sentiment_flagged` (BOOLEAN, Default: `FALSE`)
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 19. `driver_ratings`
* **Description**: Drivers rating passenger reviews logs.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `trip_id` (UUID, UNIQUE, Foreign Key referencing `trips(id)`)
  * `driver_id` (UUID, Foreign Key referencing `drivers(user_id)`)
  * `passenger_id` (UUID, Foreign Key referencing `passengers(user_id)`)
  * `rating_stars` (INTEGER, NOT NULL)
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 20. `complaints`
* **Description**: Support complaints and claims registrations.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `trip_id` (UUID, Foreign Key referencing `trips(id)`, NULL)
  * `user_id` (UUID, Foreign Key referencing `users(id)`)
  * `category` (VARCHAR(30), NOT NULL) -- 'SAFETY', 'BILLING', 'FLEET'
  * `status` (VARCHAR(20), Default: 'OPEN')
  * `details` (TEXT, NOT NULL)
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 21. `complaint_comments`
* **Description**: Conversation threads inside complaints tickets.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `complaint_id` (UUID, Foreign Key referencing `complaints(id)` ON DELETE CASCADE)
  * `sender_id` (UUID, Foreign Key referencing `users(id)`)
  * `message` (TEXT, NOT NULL)
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 22. `emergency_contacts`
* **Description**: SOS contact lists.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `passenger_id` (UUID, Foreign Key referencing `passengers(user_id)` ON DELETE CASCADE)
  * `contact_name` (VARCHAR(100), NOT NULL)
  * `contact_phone` (VARCHAR(15), NOT NULL)

### 23. `emergency_logs`
* **Description**: Active emergency incidents tracking logs.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `trip_id` (UUID, Foreign Key referencing `trips(id)`)
  * `triggered_by` (UUID, Foreign Key referencing `users(id)`)
  * `incident_geom` (GEOMETRY(Point, 4326), NOT NULL)
  * `status` (VARCHAR(20), Default: 'RESOLVED')
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 24. `emergency_audio_recordings`
* **Description**: AWS S3 paths of recorded SOS audios.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `emergency_log_id` (UUID, Foreign Key referencing `emergency_logs(id)` ON DELETE CASCADE)
  * `audio_url` (VARCHAR(512), NOT NULL)
  * `captured_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 25. `notifications`
* **Description**: Push notification audit trials.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `user_id` (UUID, Foreign Key referencing `users(id)` ON DELETE CASCADE)
  * `title` (VARCHAR(150), NOT NULL)
  * `body` (TEXT, NOT NULL)
  * `is_read` (BOOLEAN, Default: `FALSE`)
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 26. `fleets`
* **Description**: Business fleet registers.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `owner_name` (VARCHAR(100), NOT NULL)
  * `company_registration` (VARCHAR(50), UNIQUE, NOT NULL)
  * `email` (VARCHAR(100), UNIQUE, NOT NULL)
  * `commission_split_rate` (NUMERIC(5,2), Default: 50.00)

### 27. `fleet_drivers`
* **Description**: Resolves Many-to-Many ties of fleets and drivers.
* **Columns**:
  * `fleet_id` (UUID, Foreign Key referencing `fleets(id)` ON DELETE CASCADE)
  * `driver_id` (UUID, Primary Key, Foreign Key referencing `drivers(user_id)` ON DELETE CASCADE)
  * `linked_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 28. `tariffs`
* **Description**: Baseline pricing scales based on geography and vehicle configurations.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `region_name` (VARCHAR(100), UNIQUE, NOT NULL)
  * `vehicle_category` (VARCHAR(20), NOT NULL)
  * `base_fare` (NUMERIC(10,2), NOT NULL)
  * `per_km_fare` (NUMERIC(10,2), NOT NULL)
  * `per_minute_fare` (NUMERIC(10,2), NOT NULL)
  * `waiting_fee_per_min` (NUMERIC(10,2), NOT NULL)

### 29. `surge_zones`
* **Description**: Spatial bounding polygons mapping dynamic tariff boundaries.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `zone_name` (VARCHAR(100), UNIQUE, NOT NULL)
  * `boundary_geom` (GEOMETRY(Polygon, 4326), NOT NULL)
  * `surge_multiplier` (NUMERIC(3,2), Default: 1.00)
  * `is_active` (BOOLEAN, Default: `TRUE`)
* **Indexes**:
  * `idx_surge_boundary_gist` (GiST on `boundary_geom`)

### 30. `audit_logs`
* **Description**: Tracks administrative actions on data logs.
* **Columns**:
  * `id` (BIGSERIAL, Primary Key)
  * `admin_id` (UUID, Foreign Key referencing `users(id)`)
  * `action` (VARCHAR(100), NOT NULL)
  * `table_affected` (VARCHAR(50), NOT NULL)
  * `row_id` (UUID, NULL)
  * `payload` (JSONB, NULL)
  * `recorded_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 31. `system_configs`
* **Description**: System environment parameters.
* **Columns**:
  * `key` (VARCHAR(100), Primary Key)
  * `value` (TEXT, NOT NULL)
  * `description` (TEXT, NULL)

### 32. `support_tickets`
* **Description**: Core ticketing entity.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `user_id` (UUID, Foreign Key referencing `users(id)`)
  * `agent_id` (UUID, Foreign Key referencing `users(id)`, NULL)
  * `priority` (VARCHAR(10), Default: 'MEDIUM') -- 'LOW', 'MEDIUM', 'HIGH'
  * `status` (VARCHAR(20), Default: 'OPEN') -- 'OPEN', 'PENDING', 'CLOSED'
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)

### 33. `devices`
* **Description**: User device parameters and FCM push tokens.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `user_id` (UUID, Foreign Key referencing `users(id)` ON DELETE CASCADE)
  * `fcm_token` (VARCHAR(512), NOT NULL)
  * `platform` (VARCHAR(10), NOT NULL) -- 'IOS', 'ANDROID'
  * `device_model` (VARCHAR(100), NULL)

### 34. `loyalty_points`
* **Description**: Tracks loyalty reward balance logs.
* **Columns**:
  * `user_id` (UUID, Primary Key, Foreign Key referencing `users(id)` ON DELETE CASCADE)
  * `points_balance` (INTEGER, Default: 0)

### 35. `loyalty_transactions`
* **Description**: Tracks point balances audit trails.
* **Columns**:
  * `id` (UUID, Primary Key)
  * `user_id` (UUID, Foreign Key referencing `loyalty_points(user_id)` ON DELETE CASCADE)
  * `points_delta` (INTEGER, NOT NULL) -- positive or negative
  * `reason` (VARCHAR(150), NOT NULL)
  * `created_at` (TIMESTAMP, Default: `CURRENT_TIMESTAMP`)


---

# Section 17: API Specification

This section documents the REST API surface for the RideLink platform, covering **80 API endpoints** partitioned by service areas. 

---

## Global Headers & Security Rules

All secure endpoints (marked `Secure: Yes` below) require an authorization header containing bearer tokens:
```http
Authorization: Bearer <JWT_Access_Token>
Content-Type: application/json
Accept-Language: lkr-en
```

---

## API Endpoint Catalog (1 to 80)

### 1. Authentication & Identity Management (1 - 10)
1. **`POST /v1/auth/passenger/register`**
   * *Description*: Registers a passenger user.
   * *Secure*: No.
   * *Parameters (Body)*: `first_name`, `last_name`, `email`, `phone_number`, `password`.
   * *Response (201)*: Account created message, verification UUID.
2. **`POST /v1/auth/driver/register`**
   * *Description*: Registers a driver applicant.
   * *Secure*: No.
   * *Parameters (Body)*: `first_name`, `last_name`, `email`, `phone_number`, `password`, `license_number`, `vehicle_plate`, `vehicle_category`.
   * *Response (201)*: Application queued message.
3. **`POST /v1/auth/verify-otp`**
   * *Description*: Verifies mobile number using 6-digit OTP code.
   * *Secure*: No.
   * *Parameters (Body)*: `phone_number`, `otp_code`.
   * *Response (200)*: Access and Refresh tokens.
4. **`POST /v1/auth/resend-otp`**
   * *Description*: Re-sends SMS OTP to a phone number.
   * *Secure*: No.
   * *Parameters (Body)*: `phone_number`.
   * *Response (200)*: Success confirmation.
5. **`POST /v1/auth/login/phone`**
   * *Description*: Initiates phone login by sending SMS OTP code.
   * *Secure*: No.
   * *Parameters (Body)*: `phone_number`.
   * *Response (200)*: OTP dispatched confirmation.
6. **`POST /v1/auth/login/social`**
   * *Description*: Social login handler.
   * *Secure*: No.
   * *Parameters (Body)*: `provider` ("google" / "apple"), `identity_token`.
   * *Response (200)*: Access token.
7. **`POST /v1/auth/token/refresh`**
   * *Description*: Issues new JWT using refresh tokens.
   * *Secure*: No.
   * *Parameters (Body)*: `refresh_token`.
   * *Response (200)*: New Access token.
8. **`POST /v1/auth/logout`**
   * *Description*: Invalidate user JWT session.
   * *Secure*: Yes.
   * *Response (200)*: Logout success confirmation.
9. **`POST /v1/auth/password/reset-request`**
   * *Description*: Sends email link to reset password.
   * *Secure*: No.
   * *Parameters (Body)*: `email`.
   * *Response (200)*: Email sent message.
10. **`POST /v1/auth/password/reset-confirm`**
    * *Description*: Commits new password to DB.
    * *Secure*: No.
    * *Parameters (Body)*: `reset_token`, `new_password`.
    * *Response (200)*: Password updated.

### 2. User Profiles & Saved Configurations (11 - 20)
11. **`GET /v1/users/profile`**
    * *Description*: Retrieves active user metadata profile.
    * *Secure*: Yes.
    * *Response (200)*: User profile model.
12. **`PUT /v1/users/profile`**
    * *Description*: Updates profile picture or metadata.
    * *Secure*: Yes.
    * *Parameters (Body)*: `first_name`, `last_name`, `profile_picture_url`.
    * *Response (200)*: Updated profile representation.
13. **`DELETE /v1/users/profile`**
    * *Description*: Deletes account (GDPR).
    * *Secure*: Yes.
    * *Response (204)*: No content.
14. **`GET /v1/users/saved-places`**
    * *Description*: Lists saved addresses (Home, Work, Gym).
    * *Secure*: Yes.
    * *Response (200)*: Saved places array.
15. **`POST /v1/users/saved-places`**
    * *Description*: Saves a named address.
    * *Secure*: Yes.
    * *Parameters (Body)*: `label`, `address`, `lat`, `lng`.
    * *Response (201)*: Place created records.
16. **`DELETE /v1/users/saved-places/:id`**
    * *Description*: Removes saved places item.
    * *Secure*: Yes.
    * *Response (204)*: No content.
17. **`GET /v1/users/history`**
    * *Description*: Returns historical trip log array with pagination.
    * *Secure*: Yes.
    * *Response (200)*: Trip histories.
18. **`GET /v1/users/rating`**
    * *Description*: Retrieves user rating aggregate.
    * *Secure*: Yes.
    * *Response (200)*: Rating metadata.
19. **`POST /v1/users/emergency-contacts`**
    * *Description*: Saves an SOS contact.
    * *Secure*: Yes.
    * *Parameters (Body)*: `contact_name`, `contact_phone`.
    * *Response (201)*: Contact created data.
20. **`DELETE /v1/users/emergency-contacts/:id`**
    * *Description*: Deletes SOS contact entry.
    * *Secure*: Yes.
    * *Response (204)*: No content.

### 3. Passenger Ride Management (21 - 35)
21. **`POST /v1/trips/estimate`**
    * *Description*: Gets fare estimates for vehicle classes.
    * *Secure*: Yes.
    * *Parameters (Body)*: `pickup_lat`, `pickup_lng`, `dropoff_lat`, `dropoff_lng`.
    * *Response (200)*: Array of vehicle classes with pricing estimates and ETAs.
22. **`POST /v1/trips/book`**
    * *Description*: Requests a live matching session.
    * *Secure*: Yes.
    * *Parameters (Body)*: `pickup_lat`, `pickup_lng`, `dropoff_lat`, `dropoff_lng`, `vehicle_category`, `payment_method`.
    * *Response (201)*: Trip instance state metadata.
23. **`POST /v1/trips/:id/cancel`**
    * *Description*: Passenger cancels active trip.
    * *Secure*: Yes.
    * *Parameters (Body)*: `reason` (string, optional).
    * *Response (200)*: Cancel confirmation, charges applied values.
24. **`GET /v1/trips/:id/status`**
    * *Description*: Pulls active trip details and states.
    * *Secure*: Yes.
    * *Response (200)*: Full trip model.
25. **`GET /v1/trips/active`**
    * *Description*: Fetches current active trip for user.
    * *Secure*: Yes.
    * *Response (200)*: Trip or 404.
26. **`POST /v1/trips/:id/split-fare`**
    * *Description*: Request splitting of trip fare with other users.
    * *Secure*: Yes.
    * *Parameters (Body)*: `phone_numbers` (array).
    * *Response (200)*: Split invitations dispatched status.
27. **`POST /v1/trips/:id/rate`**
    * *Description*: Rates and reviews completed driver.
    * *Secure*: Yes.
    * *Parameters (Body)*: `rating_stars`, `comment`.
    * *Response (200)*: Success confirmation.
28. **`GET /v1/trips/:id/invoice`**
    * *Description*: Fetches trip pricing calculations.
    * *Secure*: Yes.
    * *Response (200)*: Invoice details.
29. **`POST /v1/trips/scheduled`**
    * *Description*: Creates scheduled ride bookings.
    * *Secure*: Yes.
    * *Parameters (Body)*: `pickup_lat`, `pickup_lng`, `dropoff_lat`, `dropoff_lng`, `scheduled_time`, `vehicle_category`.
    * *Response (201)*: Scheduled booking reference.
30. **`GET /v1/trips/scheduled`**
    * *Description*: Lists active scheduled passenger bookings.
    * *Secure*: Yes.
    * *Response (200)*: Bookings array.
31. **`DELETE /v1/trips/scheduled/:id`**
    * *Description*: Cancels scheduled ride booking.
    * *Secure*: Yes.
    * *Response (204)*: No content.
32. **`POST /v1/trips/:id/waypoints`**
    * *Description*: Appends waypoint stop.
    * *Secure*: Yes.
    * *Parameters (Body)*: `address`, `lat`, `lng`, `stop_sequence`.
    * *Response (200)*: Waypoints log lists.
33. **`PUT /v1/trips/:id/waypoints/:waypointId`**
    * *Description*: Modifies waypoint target address.
    * *Secure*: Yes.
    * *Parameters (Body)*: `address`, `lat`, `lng`.
    * *Response (200)*: Waypoint updated.
34. **`DELETE /v1/trips/:id/waypoints/:waypointId`**
    * *Description*: Deletes waypoint stop from route.
    * *Secure*: Yes.
    * *Response (204)*: No content.
35. **`POST /v1/trips/:id/promo`**
    * *Description*: Attaches discount code.
    * *Secure*: Yes.
    * *Parameters (Body)*: `promo_code`.
    * *Response (200)*: Adjusted estimates structures.

### 4. Driver Operations & Earnings (36 - 45)
36. **`PUT /v1/driver/status`**
    * *Description*: Toggles driver Online/Offline status.
    * *Secure*: Yes.
    * *Parameters (Body)*: `is_online` (boolean).
    * *Response (200)*: Driver status updated.
37. **`GET /v1/driver/status`**
    * *Description*: Fetches driver online and lock metrics.
    * *Secure*: Yes.
    * *Response (200)*: Online status details.
38. **`POST /v1/driver/trips/:id/accept`**
    * *Description*: Driver accepts dispatch order.
    * *Secure*: Yes.
    * *Response (200)*: Trip model, passenger details.
39. **`POST /v1/driver/trips/:id/decline`**
    * *Description*: Driver declines dispatch order.
    * *Secure*: Yes.
    * *Response (200)*: Decline registered.
40. **`POST /v1/driver/trips/:id/arrive`**
    * *Description*: Driver triggers "Arrived" state.
    * *Secure*: Yes.
    * *Response (200)*: Wait timer active flags.
41. **`POST /v1/driver/trips/:id/verify-otp`**
    * *Description*: Verifies trip start OTP code.
    * *Secure*: Yes.
    * *Parameters (Body)*: `otp_code` (4 digits).
    * *Response (200)*: OTP correct confirmation.
42. **`POST /v1/driver/trips/:id/start`**
    * *Description*: Starts transit route tracking.
    * *Secure*: Yes.
    * *Response (200)*: Trip set to IN_PROGRESS.
43. **`POST /v1/driver/trips/:id/end`**
    * *Description*: Completes trip delivery.
    * *Secure*: Yes.
    * *Parameters (Body)*: `dropoff_lat`, `dropoff_lng`.
    * *Response (200)*: Completed invoice data structures.
44. **`GET /v1/driver/earnings/summary`**
    * *Description*: Pulls driver daily/weekly earnings charts data.
    * *Secure*: Yes.
    * *Response (200)*: Earnings aggregation charts data.
45. **`GET /v1/driver/earnings/history`**
    * *Description*: Lists transaction history entries for driver.
    * *Secure*: Yes.
    * *Response (200)*: List arrays.

### 5. Wallets & Card Management (46 - 55)
46. **`GET /v1/wallet/balance`**
    * *Description*: Fetches wallet balances.
    * *Secure*: Yes.
    * *Response (200)*: Balance and currency.
47. **`POST /v1/wallet/topup`**
    * *Description*: Topup wallet balance via card.
    * *Secure*: Yes.
    * *Parameters (Body)*: `amount`, `payment_method_id`.
    * *Response (200)*: Success wallet state models.
48. **`GET /v1/wallet/transactions`**
    * *Description*: Returns double entry transaction lists.
    * *Secure*: Yes.
    * *Response (200)*: Transactions arrays.
49. **`POST /v1/wallet/withdraw`**
    * *Description*: Requests bank balance payout.
    * *Secure*: Yes.
    * *Parameters (Body)*: `amount`.
    * *Response (201)*: Payout confirmation details.
50. **`GET /v1/wallet/withdrawals`**
    * *Description*: Returns history list of withdrawals.
    * *Secure*: Yes.
    * *Response (200)*: List details.
51. **`DELETE /v1/wallet/withdrawals/:id`**
    * *Description*: Cancels pending withdrawal request.
    * *Secure*: Yes.
    * *Response (204)*: No content.
52. **`GET /v1/payment/cards`**
    * *Description*: Lists passenger Stripe card profiles.
    * *Secure*: Yes.
    * *Response (200)*: Cards list (masked last 4 digits).
53. **`POST /v1/payment/cards`**
    * *Description*: Registers credit/debit card token.
    * *Secure*: Yes.
    * *Parameters (Body)*: `stripe_token`.
    * *Response (201)*: Success link.
54. **`DELETE /v1/payment/cards/:id`**
    * *Description*: Removes card token.
    * *Secure*: Yes.
    * *Response (204)*: No content.
55. **`POST /v1/payment/cards/default`**
    * *Description*: Configures default billing card.
    * *Secure*: Yes.
    * *Parameters (Body)*: `card_id`.
    * *Response (200)*: Default set.

### 6. Emergency SOS & GPS Tracking (56 - 60)
56. **`POST /v1/safety/sos/trigger`**
    * *Description*: Starts active emergency processes.
    * *Secure*: Yes.
    * *Parameters (Body)*: `trip_id`, `lat`, `lng`.
    * *Response (201)*: SOS Event UUID.
57. **`POST /v1/safety/sos/:id/resolve`**
    * *Description*: Resolves active SOS ticket alert status.
    * *Secure*: Yes (Admin/Support only).
    * *Parameters (Body)*: `resolution_notes`.
    * *Response (200)*: Resolve status.
58. **`POST /v1/safety/sos/:id/audio-upload`**
    * *Description*: Uploads ambient audio files from mobile apps.
    * *Secure*: Yes.
    * *Parameters (Multipart File)*: `audio_data`.
    * *Response (200)*: Upload registered.
59. **`GET /v1/safety/sos/active`**
    * *Description*: Lists ongoing active emergencies.
    * *Secure*: Yes (Admin/Support only).
    * *Response (200)*: SOS events array.
60. **`GET /v1/safety/sos/:id/telemetry`**
    * *Description*: Returns GPS location history of target SOS trip.
    * *Secure*: Yes (Admin/Support only).
    * *Response (200)*: Route arrays.

### 7. Support, Tickets & Communication (61 - 70)
61. **`POST /v1/support/tickets`**
    * *Description*: Submits a support complaint.
    * *Secure*: Yes.
    * *Parameters (Body)*: `trip_id`, `category`, `details`.
    * *Response (201)*: Ticket registry references.
62. **`GET /v1/support/tickets`**
    * *Description*: Retrieves user's submitted support cases.
    * *Secure*: Yes.
    * *Response (200)*: Tickets array.
63. **`GET /v1/support/tickets/:id`**
    * *Description*: Returns detail view of support ticket.
    * *Secure*: Yes.
    * *Response (200)*: Ticket record models.
64. **`POST /v1/support/tickets/:id/comments`**
    * *Description*: Taps chat response on support tickets.
    * *Secure*: Yes.
    * *Parameters (Body)*: `message`.
    * *Response (201)*: Comment added.
65. **`GET /v1/support/tickets/:id/comments`**
    * *Description*: Fetches commentary trails of support tickets.
    * *Secure*: Yes.
    * *Response (200)*: Comments array.
66. **`PUT /v1/support/tickets/:id/resolve`**
    * *Description*: Support agent closes open ticket.
    * *Secure*: Yes (Support/Admin only).
    * *Response (200)*: Status changed.
67. **`POST /v1/support/chat/send`**
    * *Description*: WebSocket fallback message pipeline.
    * *Secure*: Yes.
    * *Parameters (Body)*: `trip_id`, `receiver_id`, `message`.
    * *Response (200)*: Dispatched.
68. **`GET /v1/support/chat/history`**
    * *Description*: Pulls active trip chat history records.
    * *Secure*: Yes.
    * *Response (200)*: History list arrays.
69. **`GET /v1/support/categories`**
    * *Description*: Returns valid ticket categories listing.
    * *Secure*: Yes.
    * *Response (200)*: List.
70. **`POST /v1/support/refunds`**
    * *Description*: Approves user wallet refund logic.
    * *Secure*: Yes (Support/Admin only).
    * *Parameters (Body)*: `payment_id`, `amount`, `reason`.
    * *Response (201)*: Refund logged.

### 8. Admin Controls & System Tariffs (71 - 80)
71. **`GET /v1/admin/drivers/pending`**
    * *Description*: Lists drivers awaiting document verification.
    * *Secure*: Yes (Admin only).
    * *Response (200)*: Drivers array.
72. **`PUT /v1/admin/drivers/:id/verify`**
    * *Description*: Vets or rejects driver applications.
    * *Secure*: Yes (Admin only).
    * *Parameters (Body)*: `status` ("ACTIVE" / "REJECTED"), `rejection_notes`.
    * *Response (200)*: Document verification updated.
73. **`GET /v1/admin/users`**
    * *Description*: Dynamic user search dashboard console.
    * *Secure*: Yes (Admin only).
    * *Parameters (Query)*: `query` (name/phone/email string).
    * *Response (200)*: Matches.
74. **`PUT /v1/admin/users/:id/suspend`**
    * *Description*: Revokes platform access for users.
    * *Secure*: Yes (Admin only).
    * *Parameters (Body)*: `suspend_reason`.
    * *Response (200)*: Suspension active.
75. **`GET /v1/admin/tariffs`**
    * *Description*: Lists regional pricing schemes.
    * *Secure*: Yes (Admin only).
    * *Response (200)*: Tariffs tables array.
76. **`PUT /v1/admin/tariffs/:id`**
    * *Description*: Updates specific vehicle class price models.
    * *Secure*: Yes (Admin only).
    * *Parameters (Body)*: `base_fare`, `per_km_fare`, `per_minute_fare`.
    * *Response (200)*: Pricing settings updated.
77. **`POST /v1/admin/surge-zones`**
    * *Description*: Creates regional surge polygon overlays.
    * *Secure*: Yes (Admin only).
    * *Parameters (Body)*: `zone_name`, `coordinates` (GeoJSON Polygon array), `surge_multiplier`.
    * *Response (201)*: Geofence registered.
78. **`DELETE /v1/admin/surge-zones/:id`**
    * *Description*: Deletes surge zone geofence.
    * *Secure*: Yes (Admin only).
    * *Response (204)*: No content.
79. **`GET /v1/admin/audit-logs`**
    * *Description*: Access admin operation histories.
    * *Secure*: Yes (Super Admin only).
    * *Response (200)*: Logs.
80. **`GET /v1/admin/analytics/revenue`**
    * *Description*: Aggregate financial metrics reporting.
    * *Secure*: Yes (Finance/Admin only).
    * *Response (200)*: Daily aggregate revenue charts.

---

## Detailed JSON Payload Examples

### Example 1: Request Instant Booking (`POST /v1/trips/book`)

**Request Payload**:
```json
{
  "pickup_lat": 6.927079,
  "pickup_lng": 79.861244,
  "pickup_address": "Colombo Fort Station, Colombo, Sri Lanka",
  "dropoff_lat": 6.840244,
  "dropoff_lng": 79.926244,
  "dropoff_address": "Maharagama Bus Stand, Maharagama, Sri Lanka",
  "vehicle_category": "TUKTUK",
  "payment_method": "CARD"
}
```

**Response (201 Created)**:
```json
{
  "trip_id": "8e364e0a-4712-429a-ae18-c21d8b74c8b6",
  "passenger_id": "d04a60cb-98ea-4ff4-a14a-f5ee893112bd",
  "pickup_address": "Colombo Fort Station, Colombo, Sri Lanka",
  "dropoff_address": "Maharagama Bus Stand, Maharagama, Sri Lanka",
  "status": "REQUESTED",
  "otp_code": "4852",
  "estimated_fare": 850.00,
  "currency": "LKR",
  "created_at": "2026-07-08T11:21:51.482Z"
}
```

### Example 2: API Exception Response (`422 Unprocessable Entity`)
```json
{
  "error_code": "VAL_ERR_012",
  "message": "Validation constraints failed for the payload.",
  "errors": [
    {
      "field": "pickup_lat",
      "issue": "Latitude coordinate value must range between -90 and 90 degrees."
    }
  ],
  "timestamp": "2026-07-08T11:21:52.004Z"
}
```


---

# Section 18, 19 & 20: UI Requirements & System Architecture

This section documents the User Interface layouts, System Architecture microservices, and Technology Stack choices for the RideLink platform.

---

## 1. UI Requirements

The system includes 20 primary interfaces across Passenger Mobile, Driver Mobile, and Web Admin apps:

### 1.1 Splash Screen (Mobile)
* **Layout**: Centered minimalist company logo animation against primary dark brand background.
* **CTAs**: None. Auto-transitions after 2.0s checking authentication token states.
* **Behaviors**: Redirects to Home Dashboard if token is valid, else loads Login screen.

### 1.2 Login Screen (Mobile)
* **Layout**: Minimal input field for Phone number, clean country-code prefix picker dropdown, and "Next" button.
* **CTAs**: "Send OTP Verification", "Login with Google", "Login with Apple".
* **Behaviors**: Input validation forces phone digits formatting prior to activating the OTP button.

### 1.3 Signup Screen (Mobile)
* **Layout**: Multi-step wizard. Fields for Name, Email, Password, and Emergency contact inputs.
* **CTAs**: "Register Account", "Read Terms of Service".
* **Behaviors**: Captures user metrics, sends phone OTP verification instantly.

### 1.4 Home Dashboard Screen (Mobile Passenger)
* **Layout**: Upper 70% screen displays Google Maps overlay showing passenger pin and 3 nearest driver icons. Bottom 30% presents sliding sheet with "Where to?" target bar.
* **CTAs**: "Search Destination", "Open Drawer Menu", "Quick Save places shortcuts".
* **Behaviors**: Map centers on the device's current location via GPS.

### 1.5 Booking Selection Screen (Mobile Passenger)
* **Layout**: Route line drawn on map overlay. Bottom slider lists vehicle categories (Tuk-Tuk, Economy, Premium) with ETAs, estimated fares, and payment options selector.
* **CTAs**: "Apply Promo Code", "Confirm Booking", "Toggle Payment Method".
* **Behaviors**: Highlight selected vehicle class and locks pricing estimation for 5 minutes.

### 1.6 Maps Route Screen (Mobile)
* **Layout**: Clean full-screen map interface displaying directions routing path using blue polyline markers.
* **CTAs**: "Recenter Map", "Toggle Traffic view".
* **Behaviors**: Recalculates paths on location drifts >50m.

### 1.7 Ride Tracking Screen (Mobile Passenger)
* **Layout**: Live map showing driver car icon approaching passenger's pickup location, overlay showing estimated arrival timer, driver profile photo, and vehicle plate details.
* **CTAs**: "Call Driver" (masked), "Open Chat", "Trigger SOS Panic", "Cancel Ride".
* **Behaviors**: Emits alarm sound on driver arrival geofence match.

### 1.8 Wallet Dashboard Screen (Mobile)
* **Layout**: Dynamic card displaying virtual balances, currency type, and secondary tabs for Transaction logs.
* **CTAs**: "Top-Up Wallet", "Request Earnings Withdrawal" (Driver only), "Add Card".
* **Behaviors**: Tapping transactions renders detailed invoices details sheets.

### 1.9 Payments Config Screen (Mobile)
* **Layout**: List showing linked debit/credit cards (masked digits) and active payment selections.
* **CTAs**: "Add Payment Method", "Link Stripe Card", "Remove Selected Card".
* **Behaviors**: Directs input capture through tokenized Stripe Elements overlay.

### 1.10 User Profile Screen (Mobile)
* **Layout**: Vertical list detailing username avatar, phone, email, average ratings, and default language selectors.
* **CTAs**: "Edit Profile Details", "Save Changes", "Delete Account".
* **Behaviors**: Restricts email/phone modification without OTP confirmation.

### 1.11 Notification Feed Screen (Mobile)
* **Layout**: Simple vertical list of notification items ordered chronologically.
* **CTAs**: "Clear Notifications Feed", "Mark all read".
* **Behaviors**: Tapping notification item navigates to linked resources (e.g. support ticket, trip invoice).

### 1.12 Application Settings Screen (Mobile)
* **Layout**: System parameters panel containing toggle keys for Dark mode, notification alerts, localization settings, and terms.
* **CTAs**: "Clear app cache", "Logout account".
* **Behaviors**: Re-renders UI instantly on changing dark mode states or language choice.

### 1.13 Driver Dashboard Home (Mobile Driver)
* **Layout**: Top HUD showing Online/Offline sliding switch and current session earnings. Lower part shows active map and waiting status alerts.
* **CTAs**: "Toggle Online State", "Open Sidebar Menu", "Quick earnings overview".
* **Behaviors**: Blocks online transition if driver document approvals are pending.

### 1.14 Web Admin Dashboard Panel (Web)
* **Layout**: Grid panel illustrating active statistics (online drivers, active trips, daily income, pending support claims) beside navigation lists.
* **CTAs**: "Filter stats", "Export Daily Activity Report".
* **Behaviors**: Refreshes core metrics dashboard counts every 10 seconds.

### 1.15 Admin Vetting Console (Web)
* **Layout**: Dual-pane. Left side lists drivers with status `PENDING`, right side shows document image previews and approval triggers.
* **CTAs**: "Approve Documents", "Reject Applications" (requires comment input).
* **Behaviors**: Highlights expired registration dates in warning red.

### 1.16 Financial Ledger & Reports Screen (Web)
* **Layout**: Aggregated tables mapping trips, commission deductions, system vat totals, payouts, and chargebacks.
* **CTAs**: "Approve Payout Batches", "Export Finance Sheets to CSV".
* **Behaviors**: Renders earnings growth line charts dynamically.

### 1.17 Customer Support Tickets Screen (Web)
* **Layout**: Inbox showing open tickets categorized by urgency levels, passenger details, and chat threads.
* **CTAs**: "Assign to Agent", "Resolve Dispute", "Trigger Refund".
* **Behaviors**: Integrates live text chat editor matching WebSocket updates.

### 1.18 Ratings & Reviews Management Screen (Web)
* **Layout**: Dense list showing reviews, comments, stars, passenger name, and driver name.
* **CTAs**: "Flag Review", "Delete Defamatory Review".
* **Behaviors**: Automatically highlights reviews flagged by profanity filters.

### 1.19 SOS Warning Center (Web)
* **Layout**: Flashing emergency dashboard displaying live tracking paths of vehicles in SOS alert states, passenger details, and audio play buttons.
* **CTAs**: "Dispatch Services", "Call Passenger", "Resolve SOS Incident".
* **Behaviors**: Plays siren alerts over admin console monitors on emergency events.

### 1.20 Trip Details Screen (Mobile & Web)
* **Layout**: Summary details of completed trips: map illustrating start/end points, distance indicators, price splits, and timestamps.
* **CTAs**: "Rebook Ride", "File Ticket dispute".
* **Behaviors**: Renders direct PDF invoice download handles.

---

## 2. System Architecture

```
                                  +-----------------------+
                                  |   Passenger/Driver    |
                                  |     Mobile Apps       |
                                  +-----------+-----------+
                                              | HTTPS / WebSockets
                                              v
                                  +-----------+-----------+
                                  |  NGINX / API Gateway  |
                                  +-----------+-----------+
                                              |
      +------------------+--------------------+------------------+------------------+
      |                  |                    |                  |                  |
      v                  v                    v                  v                  v
+-----+------+     +-----+------+     +-------+-------+    +-----+------+     +-----+------+
| Auth       |     | Matching   |     | Location      |    | Billing    |     | Support    |
| Service    |     | Service    |     | Tracker       |    | Service    |     | Service    |
+-----+------+     +-----+------+     +-------+-------+    +-----+------+     +-----+------+
      |                  |                    |                  |                  |
      +------------------+--------------------+------------------+------------------+
                                              |
                                              v
                                   +----------+----------+
                                   | Redis Cache (Spatial|
                                   |   & Auth Session)   |
                                   +----------+----------+
                                              |
                                              v
                                   +----------+----------+
                                   |    PostgreSQL DB    |
                                   | (Master/Replica GIS)|
                                   +----------+----------+
```

### 2.1 API Gateway (NGINX)
Accepts incoming traffic from client apps. Manages HTTPS termination, rate limiting, and route forwarding to appropriate backend microservices.

### 2.2 Microservices Architecture
The system backend is partitioned into 5 independent microservices:
1. **Auth Service**: Manages accounts registration, SMS OTP delivery, JWT validations, and authorization scopes.
2. **Matching Service**: Calculates spatial proximity lists using PostGIS spatial algorithms to pair passengers with online drivers.
3. **Location Tracker**: Ingests high-frequency location coordinate telemetry streams from online drivers via WebSockets, caching active coordinates in Redis.
4. **Billing Service**: Processes Stripe checkouts, invoices, wallet updates, commission splits, and payouts.
5. **Support Service**: Handles customer ticket queues, live customer support chat pipelines, and SOS events logs.

### 2.3 Caching & Spatial Engine (Redis)
* **Real-time Positions**: Driver coordinates are cached in Redis using Geospatial (GEO) indexes.
* **Session Storage**: JWT refresh token states are cached in Redis with strict TTL expirations matching security policies.

### 2.4 Persistent Database (PostgreSQL + PostGIS)
* Core operational database enforcing relations integrity.
* Spatial extensions (PostGIS) allow storing geographic coordinate tracks (`LineString`) and geofenced zones boundaries (`Polygon`).

### 2.5 Notification & Payments integrations
* **FCM (Firebase Cloud Messaging)**: Handles cross-platform mobile push notification events.
* **Stripe API**: Manages credit card tokenizations and charge transactions.
* **Twilio**: Standard backup route for OTP and emergency SOS text dispatches.

---

## 3. Technology Stack

| Architecture Layer | Chosen Technology | Engineering Rationale |
| :--- | :--- | :--- |
| **Mobile Frontend** | Flutter (Dart) | High-performance single codebase deploying native iOS and Android apps; supports smooth 60fps maps rendering. |
| **Web Frontend** | React / Next.js | Server-side rendering (SSR) optimizes page loads for admin tools and provides fast responsive layouts. |
| **Backend Engine** | Node.js / Express.js | Asynchronous event-driven I/O model handles high WebSocket connection densities with low memory footprint. |
| **Spatial Database** | PostgreSQL + PostGIS | Enterprise-grade ACID compliance combined with highly optimized spatial indexing (GiST) for location queries. |
| **Cache Database** | Redis | Sub-millisecond latency read/write speeds, built-in geo-radius queries, and session expiry setups. |
| **SMS/OTP gateway** | Twilio | High global delivery success rate and resilient API interfaces. |
| **Notification Engine**| Firebase Cloud Messaging| Seamless unified push pipeline mapping iOS APNs and Android notification engines. |
| **Payment Processor** | Stripe SDK | Standard compliant tokenized checkout flows eliminating direct PCI-DSS liability risks. |
| **Infrastructure Hosting**| AWS (EC2, EKS, RDS, S3)| High scalability, auto-recovery pipelines, and geographical database replication. |
| **Containers** | Docker / Kubernetes | Ensures local-to-cloud environment consistency and dynamic autoscale clustering based on CPU load factors. |
| **CI/CD Pipelines** | GitHub Actions | Automated lint checks, test suites, and Docker image builds triggered on git repository pushes. |


---

# Section 21 & 22: Security & Testing Specifications

This section outlines the Security Enforcement Policies and details the Test Suite covering **100 Sample Test Cases** for platform validation.

---

## 1. Security Requirements

### 1.1 Authentication & Authorization
* **JSON Web Tokens (JWT)**: Client applications utilize double-token authentication. Upon successful login, the system issues an `access_token` (valid for 15 minutes) and a `refresh_token` (valid for 30 days, stored securely with HTTP-only cookies on web, and encrypted keychains on mobile).
* **Refresh Token Rotation (RTR)**: Every time a refresh token is used to generate a new access token, the old refresh token is invalidated, and a new one is issued. This prevents replay attacks if a refresh token is compromised.
* **Multi-Factor Authentication (MFA)**: Administrators must configure Time-based One-Time Passwords (TOTP) via Google Authenticator or SMS verification prior to dashboard access.
* **Role-Based Access Control (RBAC)**: Enforces access bounds based on user permissions:
  * `Super Admin`: Complete database CRUD and configurations authority.
  * `Administrator`: Driver vetting, pricing setups, geofencing modifications.
  * `Customer Support`: User profiles lookup, live chat, ticket resolutions.
  * `Finance Manager`: Revenue ledgers, payout batch approvals.

### 1.2 Data Encryption & Cryptography
* **In-Transit**: Enforces TLS 1.3 for all HTTPS and Secure WebSocket (WSS) traffic.
* **At-Rest**: Storage volumes encrypt data partitions using AES-256.
* **Hashing**: Passwords are hashed using bcrypt with a work factor of 12. Tokenized card numbers are handled via Stripe API gateways.

### 1.3 Application Protection (OWASP Top 10 Mitigation)
* **SQL Injection Prevention**: All queries to PostgreSQL run through TypeORM/Sequelize parameterized queries. Direct string concatenations are banned.
* **Cross-Site Scripting (XSS) Prevention**: React/Next.js dashboard web tools escape HTML templates by default. Security headers (Content Security Policy) block inline scripts executions.
* **Cross-Site Request Forgery (CSRF) Protection**: Admin endpoints enforce double-submit CSRF token validation on state-modifying POST/PUT operations.
* **Rate Limiting**: NGINX API Gateways throttle IP traffic requests to a maximum of 100 requests per minute. Authentication endpoints are throttled to 5 requests per minute per IP to block brute-force attempts.

---

## 2. Testing Framework

The verification plan maps 4 testing quadrants:
* **Unit Testing**: Automated runs using Jest/Mocha asserting logic blocks (e.g. fare calculations).
* **Integration Testing**: Verification of database connection states, caching operations, and external API calls.
* **Performance Testing**: Load testing via k6 to assert latency checks under 100k concurrent WebSocket operations.
* **User Acceptance Testing (UAT)**: Manual execution matching standard user behaviors.

---

## 3. Test Cases Suite (TC-001 to TC-100)

| ID | Component | Test Description | Input / Test Steps | Expected Result |
| :--- | :--- | :--- | :--- | :--- |
| **TC-001** | Identity | Register passenger account | Enter valid phone, name, email, password. | User created in state PENDING_OTP, SMS sent. |
| **TC-002** | Identity | Verify valid OTP | Enter matching 6-digit OTP code. | Account state set to ACTIVE. JWT tokens issued. |
| **TC-003** | Identity | Verify invalid OTP | Enter incorrect OTP code. | Returns validation error, blocks access. |
| **TC-004** | Identity | OTP Expired validation | Submit OTP after 5-minute timeout. | OTP rejected. Prompts user to resend code. |
| **TC-005** | Identity | Duplicate registration block| Attempt sign-up with an existing email. | Registration blocked, displays duplicate warning. |
| **TC-006** | Identity | Password complexity check | Register with password under 8 characters. | Validator rejects, displays strength rules. |
| **TC-007** | Identity | OAuth registration (Google) | Choose "Register with Google", verify payload. | Syncs account, sets state to ACTIVE. |
| **TC-008** | Identity | OAuth login (Apple) | Select "Login with Apple ID" with valid token. | Logs user in, returns access token. |
| **TC-009** | Identity | Password reset request | Input email in forgot password screen. | Dispatches password reset link via SendGrid. |
| **TC-010** | Identity | Password reset execution | Click reset link, input new password. | Database password hash updated. Old tokens expired. |
| **TC-011** | Identity | Driver registration upload | Driver submits details, license photo, vehicle info. | Driver created, status set to PENDING_VERIFICATION. |
| **TC-012** | Identity | Driver invalid plate format | Enter vehicle plate "1234567" (invalid schema). | Validation fails, blocks submission. |
| **TC-013** | Identity | Account lockout check | Input incorrect password 5 times in row. | Account locked for 30 minutes, SMS alert sent. |
| **TC-014** | Identity | JWT access token expiry | Present expired JWT access token. | Gateway returns 401 Unauthorized. |
| **TC-015** | Identity | Token refresh rotation | Present valid refresh token to refresh endpoint. | Returns new access token and new refresh token. |
| **TC-016** | Profile | View profile metadata | Call GET /v1/users/profile. | Returns correct JSON containing user fields. |
| **TC-017** | Profile | Update profile name | PUT profile updates. | User record changed, updates displayed. |
| **TC-018** | Profile | Delete account GDPR | DELETE profile request. | Anonymizes user details, sets state to DELETED. |
| **TC-019** | Profile | Add saved places | POST address "Home" with coordinates. | Coordinates saved in PostgreSQL database. |
| **TC-020** | Profile | Delete saved places | DELETE saved place item. | Place removed, database record deleted. |
| **TC-021** | Profile | Saved places limit check | Attempt to save 11 places (limit is 10). | Rejects request, alerts user of limit. |
| **TC-022** | Profile | Add emergency contact | POST name and phone of contact. | Contact added to list. |
| **TC-023** | Profile | Delete emergency contact | DELETE target contact ID. | Contact entry removed from list. |
| **TC-024** | Profile | Toggle notification settings| Modify email toggle to FALSE. | Preferences updated. Marketing emails blocked. |
| **TC-025** | Profile | View historical trips list | Call GET /v1/users/history. | Returns page-indexed trip records. |
| **TC-026** | Booking | Destination address search | Enter "Colombo" in address search bar. | Autocomplete suggestions rendered. |
| **TC-027** | Booking | Fare estimate calculation | Request pickup A and drop B. | Renders routing path on map and prices list. |
| **TC-028** | Booking | Zero ETA driver check | Request estimates with no drivers online. | Shows vehicle categories with label "No drivers". |
| **TC-029** | Booking | Apply promo code percentage | Input code "RIDE20" (20% off). | Est. fare drops by 20%. |
| **TC-030** | Booking | Apply expired promo code | Input coupon code that has expired. | Returns error "Coupon expired". Est. fare unchanged. |
| **TC-031** | Booking | Select card payment | Select Card payment method for booking. | Checks if card token linked. Displays card logo. |
| **TC-032** | Booking | Select cash payment | Select Cash payment method. | Confirms billing method set to Cash. |
| **TC-033** | Booking | Card authorization hold check| Request booking with linked card. | Stripe reserves estimation sum hold on card. |
| **TC-034** | Booking | Card pre-auth failure | Request ride with card having zero funds. | Booking blocked. Prompts user for alternative card. |
| **TC-035** | Booking | Create booking entry | Tap "Request Ride". | Trip logged, status set to DISPATCHING. |
| **TC-036** | Booking | Cancel booking pre-accept | Click "Cancel" while in state DISPATCHING. | Trip set to CANCELLED. Card hold released. |
| **TC-037** | Booking | Scheduled booking registry | Post booking time 3 days in advance. | Scheduled booking logged in databases. |
| **TC-038** | Booking | Schedule validation timing | Request schedule booking 10 mins in advance. | Validator fails; scheduling must be >= 30 mins. |
| **TC-039** | Booking | Add intermediate stop | Append stop coordinates during booking flow. | Directions API recalculates route and fare. |
| **TC-040** | Booking | Remove intermediate stop | Click delete on waypoint stop item. | Route updated, fare estimation decreased. |
| **TC-041** | Dispatch | Spatial search proximity | Trigger match with active driver 500m away. | Driver receives match offer overlay. |
| **TC-042** | Dispatch | Max search boundary check | Trigger match with active driver 8km away. | Out of bounds check fails, driver not selected. |
| **TC-043** | Dispatch | Accept match countdown | Driver clicks accept within 15 seconds. | Trip state set to ACCEPTED, D-App loads route. |
| **TC-044** | Dispatch | Timeout match decline | Driver ignores match HUD for 15 seconds. | Offer expires, assigns to next closest driver. |
| **TC-045** | Dispatch | Manual decline offer | Driver taps "Decline". | Offer closed immediately, re-routes dispatch. |
| **TC-046** | Dispatch | Driver toggle offline | Driver goes offline during dispatch search. | Removed from location cache. Dispatch offer skips him. |
| **TC-047** | Dispatch | Passenger cancels post-accept | Passenger cancels ride 1 minute after accept. | Trip status set to CANCELLED. No fee charged. |
| **TC-048** | Dispatch | Passenger cancel charge | Passenger cancels ride 5 minutes after accept. | Trip status set to CANCELLED. $2.50 card fee debited. |
| **TC-049** | Dispatch | Driver cancel dispatch | Driver cancels match before arrival. | Trip returned to dispatch pool. Driver penalized. |
| **TC-050** | Dispatch | Auto-re-dispatch verify | Matched driver declines; passenger app waits. | Match engine routes to Driver 2 transparently. |
| **TC-051** | Trip Operations | GPS coordinates sync | D-App sends location ping while in accepted status. | WebSocket broadcasts coordinate update to passenger. |
| **TC-052** | Trip Operations | Geofence arrival check | Vehicle moves within 50m of pickup coordinates. | Geofence triggers, status transitions to ARRIVED. |
| **TC-053** | Trip Operations | Manual arrival override | Driver clicks "Arrived" when >100m away. | System blocks request with validation error. |
| **TC-054** | Trip Operations | Driver wait countdown | Wait timer starts running on passenger arrival. | Displays countdown wait timer. |
| **TC-055** | Trip Operations | Driver no-show cancellation| Driver waits 6 minutes, cancels with "No show". | Ride cancelled, passenger charged cancellation fee. |
| **TC-056** | Trip Operations | Start trip OTP match | Input matching 4-digit passenger OTP. | OTP validation passes, trip allowed to start. |
| **TC-057** | Trip Operations | Start trip OTP mismatch | Input incorrect 4-digit OTP. | Verification blocked, displays mismatch warning. |
| **TC-058** | Trip Operations | Start trip execution | Driver clicks "Start Trip" after OTP check. | Trip status set to IN_PROGRESS. |
| **TC-059** | Trip Operations | Route deviation warning | Driver drifts >500m off mapped route path. | Alerts passenger of off-route deviation. |
| **TC-060** | Trip Operations | End trip geofence check | Driver clicks "End Trip" at drop-off geofence. | Trip status set to COMPLETED, invoice calculations run. |
| **TC-061** | Trip Operations | End trip early override | Driver clicks "End Trip" when 2km from drop-off. | System prompts confirmation, recalculates actual distance fare. |
| **TC-062** | Trip Operations | Chat message delivery | Send WebSocket text during trip. | Instant delivery to chat screen of other actor. |
| **TC-063** | Trip Operations | Masks phone calls | Click call button inside driver profile HUD. | Connects call masking gateway. User number masked. |
| **TC-064** | Trip Operations | Offline buffer logs sync | Network disconnects during ride. GPS data caches. | Caches data. Syncs coordinates on reconnect. |
| **TC-065** | Trip Operations | Dynamic ETA update check | Network traffic changes active route speed. | ETA display increments automatically. |
| **TC-066** | Finance | Capture payment card | POST trip complete for card payment. | Stripe captures card auth, transaction logs save. |
| **TC-067** | Finance | Split fare calculation | Initiator requests split with Passenger 2. | Total price splits 50/50. Stripe executes dual charges. |
| **TC-068** | Finance | Process cash commission | Cash trip ends. Commission is $2.00. | Driver wallet decremented by $2.00 commission. |
| **TC-069** | Finance | Debt threshold online block| Commission debt reaches $51.00. Driver logs in. | Login blocked. Displays "Clear debt balance first". |
| **TC-070** | Finance | Top-up passenger wallet | Top up wallet balance with $10.00. | Wallet balance increments. Transaction logged. |
| **TC-071** | Finance | Wallet payment checkout | Complete trip billed to wallet (balance $50). | Wallet decremented. Payment status updated to PAID. |
| **TC-072** | Finance | Driver payout request | Driver requests payout of $50.00. | Payout queued, balance reserved. Status PENDING. |
| **TC-073** | Finance | Payout threshold limit | Driver requests payout of $15.00 (limit $20). | Request rejected. Error displays "Below minimum limit". |
| **TC-074** | Finance | Payout batch execution | Finance manager clicks "Approve batch". | Batch processed, money wired via banking APIs. |
| **TC-075** | Finance | Refund allocation | Support processes refund of $10.00. | Passenger wallet credited. Refund event audited. |
| **TC-076** | Finance | Tip allocation logic | Passenger adds $5.00 tip post-trip. | Card charged. Tip credited 100% to driver wallet. |
| **TC-077** | Finance | Dynamic tax calculation | Request fare in Colombo (12% tax area). | Tax component correctly calculated and displayed. |
| **TC-078** | Finance | Multi-currency toggle | Change device locale to USA. | App pricing numbers display in USD equivalents. |
| **TC-079** | Finance | Card removal validation | Attempt deletion of card with pending invoice. | Deletion blocked until outstanding debt resolved. |
| **TC-080** | Finance | Add loyalty points | Trip completes (1000 points earned). | User loyalty ledger points balance increments. |
| **TC-081** | Safety | SOS Button press duration | Hold SOS button for 0.5s (should be 2.0s). | SOS not triggered, shows hold instructions. |
| **TC-082** | Safety | SOS trigger activation | Hold SOS button for 2.0s during active trip. | App sirens trigger, location streams flag emergency. |
| **TC-083** | Safety | SOS SMS dispatch | Verify SMS delivery during active SOS. | Contacts receive Twilio SMS containing tracking URL. |
| **TC-084** | Safety | Audio capture upload | SOS active. Mic records ambient audio. | File saves, uploads to target S3 bucket logs. |
| **TC-085** | Safety | SOS emergency routing | Dispatch telemetry details to police gateway. | Emergency services dashboard receives coordinate data. |
| **TC-086** | Safety | Admin SOS dashboard | Admin panel opens alerts HUD on active SOS. | Alerts flashing red, loads live map of target vehicle. |
| **TC-087** | Safety | Resolve SOS incident | Admin clicks "Mark Resolved" with resolution logs. | SOS alarm state deactivated. Status set to RESOLVED. |
| **TC-088** | Safety | Geofence route drift | Vehicle drifts 600m off mapped route path. | Generates drift warning to passenger. |
| **TC-089** | Safety | Battery saver mode check | Device battery drops to 14%. | GPS updates automatically slow to 15s pings. |
| **TC-090** | Safety | Masked agent records access | Support agent accesses driver phone field. | Dashboard renders phone masked: "+94 ******24". |
| **TC-091** | Admin Operations| Admin Dashboard login MFA | Enter password, then enter valid Google MFA code. | Login approved. Access to panels granted. |
| **TC-092** | Admin Operations| Driver document vetting | Admin reviews uploaded files and clicks "Verify". | Driver verification status transitions to ACTIVE. |
| **TC-093** | Admin Operations| Reject driver vetting | Admin clicks "Reject" and enters reason logs. | Status set to REJECTED. Email sent to driver. |
| **TC-094** | Admin Operations| Update system base tariff | Admin modifies base fare config in settings. | Global config table modified, prices cache updates. |
| **TC-095** | Admin Operations| Map surge pricing polygon | Draw surge geofence boundary coordinates on map. | Spatial database registers polygon boundary. |
| **TC-096** | Admin Operations| Suspend user account | Admin clicks "Suspend" on user detail dashboard. | User status set to SUSPENDED. Active JWT revoked. |
| **TC-097** | Admin Operations| Flag profanity review | Post comment review containing bad language. | Review logged, flagged TRUE, hidden from public. |
| **TC-098** | Admin Operations| Export revenue audit sheet| Finance manager requests CSV download. | Database extracts records, downloads CSV package. |
| **TC-099** | Admin Operations| System Audit Log verify | Admin modifies pricing settings. Review audit log. | Logging writes: "Admin ID: X, Changed: base_fare". |
| **TC-100** | Admin Operations| Rate limit API threshold | Send 101 requests/min from single IP gateway. | Gateway block. Returns HTTP 429 Too Many Requests. |


---

# Section 23, 24 & 25: Risk Analysis & Appendices

This section details the Risk Management matrices, the Future Enhancements engineering roadmap, and the glossary metrics for the RideLink platform.

---

## 1. Risk Analysis

The project manages 4 risk domains: Technical, Business, Operational, and Security.

### Risk Assessment Matrix

| Risk ID | Risk Description | Category | Likelihood | Impact | Severity | Mitigation Plan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **RSK-001** | Google Maps Platform API price hikes or rate-limit changes. | Technical | Medium | High | High | Implement local caching systems for routes. Build fallback connectors mapping OpenStreetMap (OSM) routing services. |
| **RSK-002** | Stripe API server downtime during peak matching events. | Technical | Low | High | Medium | Configure multi-gateway payment routing. Enable automatic fallback to Braintree or Adyen networks. |
| **RSK-003** | Low driver acquisition rates post-launch. | Business | Medium | High | High | Reduce commission rates (to 10%) during the first 3 months. Launch loyalty bonus programs for active drivers. |
| **RSK-004** | Severe system database locking under peak concurrent loads. | Technical | Medium | Medium | Medium | Configure vertical database read-replicas. Enable geohash sharding caches inside Redis. |
| **RSK-005** | Drivers uploading falsified licensing documentation. | Operational | Medium | High | High | Establish automatic OCR document analysis checks. Mandate human-in-the-loop manual document approval stages. |
| **RSK-006** | Data breaches compromising user tracking histories (PII). | Security | Low | High | Critical | Anonymize spatial geometry trails. Enforce strict database column encryption keys for coordinates tables. |
| **RSK-007** | Local regulatory bodies banning ride-hailing app commissions. | Business | Low | Critical | High | Design corporate subscription options as alternative revenue models to commissions. |
| **RSK-008** | Client device location service accuracy drifts. | Technical | High | Low | Low | Integrate Kalman filtering algorithms within client map layers to smooth GPS markers. |

---

## 2. Future Enhancements

The RideLink roadmap schedules 9 future development milestones:

### 2.1 AI Ride Demand Prediction
* **Description**: Implement machine learning algorithms (using TensorFlow/AWS SageMaker) to predict high-demand spatial zones based on historical booking rates, weather, and calendar events.
* **Requirements Impact**: Configures driver pre-dispatch recommendations UI, warning drivers to head to specific zones prior to demand surges.

### 2.2 Shared Ride Pooling (RideLink Pool)
* **Description**: Enable matching multiple passengers travelling along matching route lines to share a single vehicle class (similar to UberPool).
* **Requirements Impact**: Requires complex routing algorithms dynamically inserting waypoints based on passenger matching overlaps.

### 2.3 EV Charging Station Locator
* **Description**: Integrate electric vehicle charging points mappings inside the driver application dashboard.
* **Requirements Impact**: Tracks battery charge levels of electric fleet vehicles and routes drivers to closest compatible charging docks during low activity.

### 2.4 Enterprise Corporate Accounts
* **Description**: Web platform portals for corporate clients to book rides for staff members, billing corporate monthly wallets.
* **Requirements Impact**: Adds billing structures, employee registry interfaces, and PDF invoice batch logs.

### 2.5 Subscription Travel Plans
* **Description**: Weekly or monthly discount subscription packages (e.g. $20/month for free base fares).
* **Requirements Impact**: Creates subscription logic in backend billing workflows, checking active subscription tables prior to trip calculations.

### 2.6 Driver Loyalty Rewards Engine
* **Description**: Allocate loyalty reward points to drivers based on cancellation performance and high star reviews.
* **Requirements Impact**: Integrates points balances tables, allowing drivers to exchange points for fuel vouchers.

### 2.7 Multi-Language Voice Booking
* **Description**: Voice-to-text booking integration using neural language processing (NLP) to book rides via voice commands.
* **Requirements Impact**: Adds microphone triggers inside Passenger Mobile UIs.

### 2.8 AI Customer Support Chatbot
* **Description**: Integrate LLM (Large Language Model) agents to resolve passenger dispute claims (lost items, fare deviations) automatically without support staff interventions.
* **Requirements Impact**: Microservice routes tickets first to AI agent API before human queues.

### 2.9 International Multi-Timezone Scaling
* **Description**: Expand architectural bounds to support multi-national locales, timezones, tax rates, and currencies.
* **Requirements Impact**: Configures database entries to store timestamps using UTC.

---

## 3. Appendices

### 3.1 Glossary
* **ACID (Atomicity, Consistency, Isolation, Durability)**: Database execution parameters ensuring financial transactions run safely without corruption.
* **Geofence**: A virtual geographic boundary defined by coordinate polygons. Emits system alerts when matching coordinate markers cross boundary lines.
* **JWT (JSON Web Token)**: An open standard (RFC 7519) defining compact self-contained security payloads for digital identity transmissions.
* **MFA (Multi-Factor Authentication)**: Identity checks requiring two or more verification components (e.g. Password + Authenticator Code).
* **PostGIS**: A spatial database extender for PostgreSQL databases, adding support for GIS objects and queries.
* **PCI-DSS (Payment Card Industry Data Security Standard)**: Information security requirements for entities handling branded credit cards.
* **Surge Multiplier**: An adjustment coefficient applied dynamically to base tariff rates during demand imbalances.
* **UAT (User Acceptance Testing)**: Phase of software development verifying client systems fit end-user workflow goals.
* **UUID (Universally Unique Identifier)**: 128-bit label numbers ensuring identifier uniqueness across distributed database tables.
* **WebSocket**: Full-duplex client-server communications protocol operating over a single TCP connection.

### 3.2 Abbreviations Index
* **APNS**: Apple Push Notification Service
* **API**: Application Programming Interface
* **AWS**: Amazon Web Services
* **BR**: Business Rule
* **CDN**: Content Delivery Network
* **CSV**: Comma-Separated Values
* **DB**: Database
* **DR**: Disaster Recovery
* **ETA**: Estimated Time of Arrival
* **FCM**: Firebase Cloud Messaging
* **FK**: Foreign Key
* **FR**: Functional Requirement
* **GPS**: Global Positioning System
* **HUD**: Heads-Up Display
* **LTV**: Lifetime Value
* **MFA**: Multi-Factor Authentication
* **NFR**: Non-Functional Requirement
* **OTP**: One-Time Password
* **PK**: Primary Key
* **RBAC**: Role-Based Access Control
* **RPO**: Recovery Point Objective
* **RTO**: Recovery Time Objective
* **S3**: Simple Storage Service
* **SMS**: Short Message Service
* **SOS**: Save Our Souls (Emergency)
* **SSL**: Secure Sockets Layer
* **TLS**: Transport Layer Security
* **TOC**: Table of Contents
* **TOTP**: Time-based One-Time Password
* **UI**: User Interface
* **UX**: User Experience
* **VOIP**: Voice Over IP
