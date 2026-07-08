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
