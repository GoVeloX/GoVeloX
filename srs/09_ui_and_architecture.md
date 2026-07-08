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
