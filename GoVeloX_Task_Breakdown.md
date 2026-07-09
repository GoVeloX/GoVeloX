# GoVeloX – Full Task Breakdown
## Project: RideLink Ride-Hailing Platform
### Team: 3 Members | Model: Scrumban | Stack: Flutter + Node.js + PostgreSQL

> **Task ID Format:** `GVX-<member>-<number>`
> - `GVX-P-XX` = Passenger Module (Member 1)
> - `GVX-D-XX` = Driver Module (Member 2)
> - `GVX-A-XX` = Admin Module (Member 3)
> - `GVX-C-XX` = Common Tasks (All 3 Together)

---

## 🔵 MEMBER 1 — Passenger Module (Frontend + Backend + Database)

### 📁 Phase 1: Project Setup & Database
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-P-01` | Set up Node.js/Express project structure for Passenger APIs | 🔴 High | 1 |
| `GVX-P-02` | Create PostgreSQL tables: `users`, `passengers` | 🔴 High | 1 |
| `GVX-P-03` | Create PostgreSQL tables: `wallets`, `wallet_transactions` | 🔴 High | 1 |
| `GVX-P-04` | Create PostgreSQL tables: `trips`, `trip_waypoints`, `trip_coordinates` | 🔴 High | 2 |
| `GVX-P-05` | Create PostgreSQL tables: `payments`, `refunds`, `coupons`, `coupon_usages` | 🔴 High | 1 |
| `GVX-P-06` | Create PostgreSQL tables: `reviews`, `emergency_contacts`, `emergency_logs`, `emergency_audio_recordings` | 🟡 Medium | 1 |
| `GVX-P-07` | Create PostgreSQL tables: `notifications`, `loyalty_points`, `loyalty_transactions` | 🟡 Medium | 1 |

### 🔐 Phase 2: Authentication APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-P-08` | Implement POST `/auth/register` – Passenger Registration with OTP trigger | 🔴 High | 2 |
| `GVX-P-09` | Implement POST `/auth/verify-otp` – OTP Verification & JWT issuance | 🔴 High | 1 |
| `GVX-P-10` | Implement POST `/auth/login` – Phone Login with OTP | 🔴 High | 1 |
| `GVX-P-11` | Implement POST `/auth/refresh-token` – JWT Refresh Token | 🔴 High | 1 |
| `GVX-P-12` | Implement POST `/auth/forgot-password` – Password reset via OTP | 🟡 Medium | 1 |
| `GVX-P-13` | Implement POST `/auth/logout` – Invalidate refresh token in Redis | 🟡 Medium | 1 |

### 👤 Phase 3: Passenger Profile APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-P-14` | Implement GET `/passenger/profile` – Fetch profile data | 🔴 High | 1 |
| `GVX-P-15` | Implement PUT `/passenger/profile` – Update name, email, avatar | 🔴 High | 1 |
| `GVX-P-16` | Implement POST `/passenger/profile/avatar` – Upload profile photo to AWS S3 | 🟡 Medium | 1 |
| `GVX-P-17` | Implement DELETE `/passenger/account` – GDPR account deletion | 🟡 Medium | 1 |

### 🗺️ Phase 4: Search & Booking APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-P-18` | Implement GET `/ride/estimate` – Fare estimation (distance, time, surge) | 🔴 High | 2 |
| `GVX-P-19` | Implement POST `/ride/request` – Create ride request, write trip row, OTP generation | 🔴 High | 2 |
| `GVX-P-20` | Implement POST `/ride/schedule` – Future ride scheduling with scheduled time | 🟡 Medium | 1 |
| `GVX-P-21` | Implement PATCH `/ride/:id/cancel` – Cancel ride, handle cancellation fee logic | 🔴 High | 1 |
| `GVX-P-22` | Implement POST `/ride/apply-coupon` – Validate coupon and apply discount | 🟡 Medium | 1 |

### 📍 Phase 5: Live Tracking APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-P-23` | Implement WebSocket listener `/ws/passenger` – Receive live driver location | 🔴 High | 2 |
| `GVX-P-24` | Implement GET `/ride/:id/status` – Current ride status polling | 🔴 High | 1 |
| `GVX-P-25` | Implement GET `/ride/:id/driver-location` – Driver real-time coordinates | 🔴 High | 1 |

### 💳 Phase 6: Wallet & Payments APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-P-26` | Implement GET `/wallet` – Fetch balance and transaction history | 🔴 High | 1 |
| `GVX-P-27` | Implement POST `/wallet/topup` – Top-up wallet via Stripe | 🔴 High | 2 |
| `GVX-P-28` | Implement POST `/payment/card` – Add Stripe card via tokenized checkout | 🔴 High | 2 |
| `GVX-P-29` | Implement DELETE `/payment/card/:id` – Remove saved card | 🟡 Medium | 1 |
| `GVX-P-30` | Implement GET `/payment/history` – Payment transaction log | 🟡 Medium | 1 |

### ⭐ Phase 7: Reviews, SOS & Notifications APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-P-31` | Implement POST `/review` – Submit 1-5 star driver rating and comment | 🟡 Medium | 1 |
| `GVX-P-32` | Implement POST `/sos/trigger` – SOS emergency alert with GPS coordinate | 🔴 High | 2 |
| `GVX-P-33` | Implement POST `/sos/emergency-contacts` – Add/update emergency contacts | 🟡 Medium | 1 |
| `GVX-P-34` | Implement GET `/notifications` – Fetch notification feed | 🟡 Medium | 1 |
| `GVX-P-35` | Implement PATCH `/notifications/read-all` – Mark all notifications read | 🟢 Low | 0.5 |
| `GVX-P-36` | Implement GET `/ride/history` – Past rides list with pagination | 🟡 Medium | 1 |
| `GVX-P-37` | Implement GET `/ride/:id/receipt` – Generate PDF receipt for a completed trip | 🟢 Low | 1 |

---

### 📱 Flutter UI — Passenger App
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-P-38` | Set up Flutter project: folder structure, theme, fonts, colors | 🔴 High | 1 |
| `GVX-P-39` | Build Splash Screen (logo animation, auto-redirect on token check) | 🔴 High | 1 |
| `GVX-P-40` | Build Login Screen (phone input, country code picker, Send OTP button) | 🔴 High | 1 |
| `GVX-P-41` | Build OTP Verification Screen (6-digit input, timer, resend) | 🔴 High | 1 |
| `GVX-P-42` | Build Signup Screen (multi-step: Name, Email, Password, Emergency contact) | 🔴 High | 2 |
| `GVX-P-43` | Build Forgot Password Screen | 🟡 Medium | 1 |
| `GVX-P-44` | Build Home Dashboard (Google Maps full-screen, "Where to?" bottom sheet) | 🔴 High | 3 |
| `GVX-P-45` | Build Destination Search Screen (autocomplete places via Google Maps API) | 🔴 High | 2 |
| `GVX-P-46` | Build Booking Selection Screen (vehicle categories, ETAs, pricing, promo field) | 🔴 High | 2 |
| `GVX-P-47` | Build Ride Tracking Screen (live driver icon on map, ETA, driver info card) | 🔴 High | 3 |
| `GVX-P-48` | Build Ride Completed Screen (fare summary, tip option, rating trigger) | 🔴 High | 1 |
| `GVX-P-49` | Build Rating & Review Sheet (1-5 stars, comment box, submit) | 🟡 Medium | 1 |
| `GVX-P-50` | Build Ride History Screen (paginated list of past trips) | 🟡 Medium | 1 |
| `GVX-P-51` | Build Wallet Screen (balance card, transaction list, top-up button) | 🔴 High | 2 |
| `GVX-P-52` | Build Payments Screen (saved cards list, Stripe card form) | 🔴 High | 2 |
| `GVX-P-53` | Build Profile Screen (avatar, name, email, phone, ratings) | 🟡 Medium | 1 |
| `GVX-P-54` | Build Notifications Screen (chronological list, tap to navigate) | 🟡 Medium | 1 |
| `GVX-P-55` | Build Settings Screen (dark mode toggle, language, cache clear, logout) | 🟢 Low | 1 |
| `GVX-P-56` | Build SOS Trigger (panic button, contact dispatch, audio record) | 🔴 High | 2 |
| `GVX-P-57` | Build Scheduled Ride Screen (date-time picker, confirm booking) | 🟡 Medium | 1 |

> **Member 1 Total: 57 Tasks**

---

## 🟢 MEMBER 2 — Driver Module (Frontend + Backend + Database)

### 📁 Phase 1: Database
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-D-01` | Create PostgreSQL tables: `drivers`, `driver_documents` | 🔴 High | 1 |
| `GVX-D-02` | Create PostgreSQL tables: `vehicles`, `fleets`, `fleet_drivers` | 🔴 High | 1 |
| `GVX-D-03` | Create PostgreSQL tables: `driver_ratings`, `payout_requests`, `payout_batches` | 🟡 Medium | 1 |
| `GVX-D-04` | Create PostgreSQL tables: `devices` (FCM tokens) | 🟡 Medium | 0.5 |

### 🔐 Phase 2: Driver Registration & Verification APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-D-05` | Implement POST `/driver/register` – Driver registration (with user row creation) | 🔴 High | 2 |
| `GVX-D-06` | Implement POST `/driver/documents/upload` – Upload docs to AWS S3 (license, insurance) | 🔴 High | 2 |
| `GVX-D-07` | Implement GET `/driver/documents/status` – Check verification status | 🔴 High | 1 |
| `GVX-D-08` | Implement POST `/driver/vehicle` – Register vehicle for a driver | 🔴 High | 1 |
| `GVX-D-09` | Implement GET `/driver/vehicle` – Fetch driver's registered vehicles | 🟡 Medium | 1 |
| `GVX-D-10` | Implement PATCH `/driver/vehicle/:id` – Update vehicle details | 🟡 Medium | 1 |

### 👤 Phase 3: Driver Profile & Status APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-D-11` | Implement GET `/driver/profile` – Fetch driver profile | 🔴 High | 1 |
| `GVX-D-12` | Implement PUT `/driver/profile` – Update driver profile | 🔴 High | 1 |
| `GVX-D-13` | Implement PATCH `/driver/status` – Toggle Online/Offline | 🔴 High | 1 |
| `GVX-D-14` | Implement WebSocket emitter `/ws/driver` – Stream GPS coordinates to Location Tracker | 🔴 High | 3 |

### 🚗 Phase 4: Ride Management APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-D-15` | Implement WebSocket listener – Receive incoming ride requests from Matching Service | 🔴 High | 2 |
| `GVX-D-16` | Implement POST `/ride/:id/accept` – Accept ride request | 🔴 High | 1 |
| `GVX-D-17` | Implement POST `/ride/:id/reject` – Reject ride request | 🔴 High | 1 |
| `GVX-D-18` | Implement PATCH `/ride/:id/arrived` – Mark driver arrived at pickup | 🔴 High | 1 |
| `GVX-D-19` | Implement POST `/ride/:id/start` – Verify passenger OTP and start trip | 🔴 High | 2 |
| `GVX-D-20` | Implement PATCH `/ride/:id/end` – End ride, calculate final fare, trigger payment | 🔴 High | 2 |
| `GVX-D-21` | Implement GET `/driver/ride-history` – Past completed rides list | 🟡 Medium | 1 |

### 💰 Phase 5: Earnings & Wallet APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-D-22` | Implement GET `/driver/earnings` – Daily, weekly, monthly earnings summary | 🔴 High | 2 |
| `GVX-D-23` | Implement GET `/driver/wallet` – Driver wallet balance and transaction log | 🔴 High | 1 |
| `GVX-D-24` | Implement POST `/driver/payout/request` – Submit withdrawal request | 🔴 High | 1 |
| `GVX-D-25` | Implement GET `/driver/payout/history` – Past payout requests | 🟡 Medium | 1 |

### 🔔 Phase 6: Notifications APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-D-26` | Implement POST `/driver/device/register` – Register FCM token for push notifications | 🔴 High | 1 |
| `GVX-D-27` | Implement GET `/driver/notifications` – Fetch driver notification feed | 🟡 Medium | 1 |
| `GVX-D-28` | Integrate FCM push notification service for ride request alerts | 🔴 High | 2 |

---

### 📱 Flutter UI — Driver App
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-D-29` | Set up Driver Flutter app (separate flavor or module within same project) | 🔴 High | 1 |
| `GVX-D-30` | Build Driver Splash Screen | 🔴 High | 0.5 |
| `GVX-D-31` | Build Driver Login Screen (phone + OTP) | 🔴 High | 1 |
| `GVX-D-32` | Build Driver Registration Wizard (multi-step: details, documents, vehicle) | 🔴 High | 3 |
| `GVX-D-33` | Build Document Upload Screen (camera capture / file picker, upload status) | 🔴 High | 2 |
| `GVX-D-34` | Build Vehicle Registration Screen (make, model, year, plate, category) | 🔴 High | 1 |
| `GVX-D-35` | Build Verification Pending Screen (waiting for admin approval notice) | 🟡 Medium | 0.5 |
| `GVX-D-36` | Build Driver Home Dashboard (Online/Offline toggle, map, live earnings HUD) | 🔴 High | 3 |
| `GVX-D-37` | Build Incoming Ride Request Popup (accept/reject timer countdown, 30s) | 🔴 High | 2 |
| `GVX-D-38` | Build Navigation Screen (turn-by-turn, route polyline on Google Maps) | 🔴 High | 2 |
| `GVX-D-39` | Build Arrived Screen (notify passenger, OTP verification input field) | 🔴 High | 1 |
| `GVX-D-40` | Build Trip Active Screen (trip timer, stop button, passenger info card) | 🔴 High | 1 |
| `GVX-D-41` | Build Trip Completed Screen (fare earned, trip summary) | 🟡 Medium | 1 |
| `GVX-D-42` | Build Driver Earnings Screen (daily/weekly/monthly chart, session summary) | 🔴 High | 2 |
| `GVX-D-43` | Build Driver Wallet Screen (balance, transaction log, request withdrawal) | 🔴 High | 2 |
| `GVX-D-44` | Build Driver Profile Screen | 🟡 Medium | 1 |
| `GVX-D-45` | Build Driver Notifications Screen | 🟡 Medium | 1 |
| `GVX-D-46` | Build Driver Settings Screen (dark mode, logout) | 🟢 Low | 1 |
| `GVX-D-47` | Build Ride History Screen (list of past trips with earnings) | 🟡 Medium | 1 |

> **Member 2 Total: 47 Tasks**

---

## 🔴 MEMBER 3 — Admin & System Module (Frontend + Backend + Database)

### 📁 Phase 1: Database & Common Infrastructure
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-A-01` | Create PostgreSQL tables: `administrators` | 🔴 High | 0.5 |
| `GVX-A-02` | Create PostgreSQL tables: `complaints`, `complaint_comments`, `support_tickets` | 🔴 High | 1 |
| `GVX-A-03` | Create PostgreSQL tables: `tariffs`, `surge_zones` | 🔴 High | 1 |
| `GVX-A-04` | Create PostgreSQL tables: `audit_logs`, `system_configs` | 🔴 High | 1 |
| `GVX-A-05` | Configure Docker Compose (PostgreSQL, Redis, Node.js services) | 🔴 High | 2 |
| `GVX-A-06` | Configure NGINX reverse proxy and API Gateway routing | 🔴 High | 2 |
| `GVX-A-07` | Set up GitHub Actions CI/CD pipeline (lint, test, Docker build on push) | 🔴 High | 2 |
| `GVX-A-08` | Set up RBAC middleware (role-checking guards for Admin, Finance, Fleet roles) | 🔴 High | 2 |

### 🔐 Phase 2: Admin Auth & User Management APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-A-09` | Implement POST `/admin/login` – Admin login with MFA (TOTP secret) | 🔴 High | 2 |
| `GVX-A-10` | Implement GET `/admin/users` – List all users with filters (role, status, date) | 🔴 High | 1 |
| `GVX-A-11` | Implement GET `/admin/users/:id` – View individual user profile | 🔴 High | 1 |
| `GVX-A-12` | Implement PATCH `/admin/users/:id/suspend` – Suspend/Unsuspend user account | 🔴 High | 1 |
| `GVX-A-13` | Implement DELETE `/admin/users/:id` – Permanently delete user (GDPR) | 🟡 Medium | 1 |

### 🚗 Phase 3: Driver & Vehicle Management APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-A-14` | Implement GET `/admin/drivers/pending` – List drivers awaiting document verification | 🔴 High | 1 |
| `GVX-A-15` | Implement PATCH `/admin/drivers/:id/approve` – Approve driver documents | 🔴 High | 1 |
| `GVX-A-16` | Implement PATCH `/admin/drivers/:id/reject` – Reject driver with rejection note | 🔴 High | 1 |
| `GVX-A-17` | Implement GET `/admin/vehicles` – List all registered vehicles | 🟡 Medium | 1 |
| `GVX-A-18` | Implement PATCH `/admin/vehicles/:id/status` – Activate/Deactivate vehicle | 🟡 Medium | 1 |

### 📊 Phase 4: Trips & Finance APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-A-19` | Implement GET `/admin/trips` – All trips with status, date filters, pagination | 🔴 High | 1 |
| `GVX-A-20` | Implement GET `/admin/trips/:id` – Full trip detail (route, payment, users) | 🔴 High | 1 |
| `GVX-A-21` | Implement GET `/admin/finance/summary` – Revenue, commission, tax aggregates | 🔴 High | 2 |
| `GVX-A-22` | Implement GET `/admin/finance/payouts` – Pending driver payout requests | 🔴 High | 1 |
| `GVX-A-23` | Implement POST `/admin/finance/payouts/batch` – Approve payout batch | 🔴 High | 2 |
| `GVX-A-24` | Implement GET `/admin/finance/export` – Export financial data to CSV | 🟡 Medium | 1 |
| `GVX-A-25` | Implement POST `/admin/refund` – Process refund for a specific payment | 🟡 Medium | 1 |

### 🎟️ Phase 5: Complaints & Support APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-A-26` | Implement GET `/admin/complaints` – List all complaints by priority | 🔴 High | 1 |
| `GVX-A-27` | Implement GET `/admin/complaints/:id` – View complaint + comments thread | 🔴 High | 1 |
| `GVX-A-28` | Implement POST `/admin/complaints/:id/comment` – Reply to complaint | 🔴 High | 1 |
| `GVX-A-29` | Implement PATCH `/admin/complaints/:id/resolve` – Mark complaint resolved | 🟡 Medium | 1 |
| `GVX-A-30` | Implement PATCH `/admin/complaints/:id/assign` – Assign ticket to support agent | 🟡 Medium | 1 |

### 🏷️ Phase 6: Coupons, Promotions & Config APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-A-31` | Implement POST `/admin/coupons` – Create a new coupon/promo code | 🟡 Medium | 1 |
| `GVX-A-32` | Implement GET `/admin/coupons` – List all coupons | 🟡 Medium | 0.5 |
| `GVX-A-33` | Implement DELETE `/admin/coupons/:id` – Delete/expire a coupon | 🟢 Low | 0.5 |
| `GVX-A-34` | Implement GET/PUT `/admin/tariffs` – Read and update ride tariff pricing | 🔴 High | 2 |
| `GVX-A-35` | Implement POST `/admin/surge-zones` – Create surge pricing zone (GeoPolygon) | 🔴 High | 2 |
| `GVX-A-36` | Implement GET/PUT `/admin/config` – System-wide setting key-value management | 🟡 Medium | 1 |

### 🚨 Phase 7: Analytics, SOS & Security APIs
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-A-37` | Implement GET `/admin/analytics/overview` – KPIs: active trips, drivers, revenue, DAU | 🔴 High | 2 |
| `GVX-A-38` | Implement GET `/admin/analytics/trips` – Trip volume charts by day/week/month | 🔴 High | 1 |
| `GVX-A-39` | Implement GET `/admin/analytics/drivers` – Active drivers heatmap data | 🟡 Medium | 1 |
| `GVX-A-40` | Implement GET `/admin/sos` – List all active/resolved SOS emergencies | 🔴 High | 1 |
| `GVX-A-41` | Implement PATCH `/admin/sos/:id/resolve` – Resolve an SOS incident | 🔴 High | 1 |
| `GVX-A-42` | Implement GET `/admin/audit-logs` – View all admin action audit logs | 🟡 Medium | 1 |
| `GVX-A-43` | Implement POST `/admin/users/:id/role` – RBAC role assignment | 🔴 High | 1 |

---

### 🖥️ React/Next.js UI — Admin Web Portal
| Task ID | Task | Priority | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-A-44` | Set up Next.js project (folder structure, theme, auth guards) | 🔴 High | 1 |
| `GVX-A-45` | Build Admin Login Screen (email/password + MFA TOTP input) | 🔴 High | 1 |
| `GVX-A-46` | Build Sidebar Navigation + Layout Shell (links, role-based menu items) | 🔴 High | 2 |
| `GVX-A-47` | Build Dashboard Overview Screen (KPI cards: trips, revenue, drivers, SOS) | 🔴 High | 2 |
| `GVX-A-48` | Build User Management Table (search, filter, suspend, delete actions) | 🔴 High | 2 |
| `GVX-A-49` | Build Driver Vetting Console (dual-pane: list + document image preview) | 🔴 High | 2 |
| `GVX-A-50` | Build Trips Management Table (filter by status, date, driver) | 🔴 High | 1 |
| `GVX-A-51` | Build Trip Detail Page (map with route, payment summary, user info) | 🟡 Medium | 2 |
| `GVX-A-52` | Build Complaints Inbox (priority sort, ticket thread viewer) | 🔴 High | 2 |
| `GVX-A-53` | Build Support Chat Thread View (live reply editor) | 🔴 High | 2 |
| `GVX-A-54` | Build Finance Reports Screen (revenue line chart, payout table) | 🔴 High | 2 |
| `GVX-A-55` | Build Payout Approval Screen (batch approve pending driver payouts) | 🔴 High | 2 |
| `GVX-A-56` | Build Coupons Management Screen (create, list, expire promos) | 🟡 Medium | 1 |
| `GVX-A-57` | Build Tariff Management Screen (editable pricing table per vehicle + region) | 🔴 High | 2 |
| `GVX-A-58` | Build Surge Zone Map Editor (draw polygon zones on Google Maps, set multiplier) | 🔴 High | 3 |
| `GVX-A-59` | Build Analytics Charts Screen (trip volume chart, driver heatmap) | 🟡 Medium | 2 |
| `GVX-A-60` | Build SOS Emergency Center (flashing alert, live location map, resolve button) | 🔴 High | 3 |
| `GVX-A-61` | Build Audit Logs Screen (filterable table of all admin actions) | 🟢 Low | 1 |
| `GVX-A-62` | Build System Settings Screen (key-value config editor) | 🟢 Low | 1 |
| `GVX-A-63` | Implement Dark/Light mode toggle in Admin portal | 🟢 Low | 0.5 |

> **Member 3 Total: 63 Tasks**

---

## 🟡 COMMON TASKS — All 3 Members Together

| Task ID | Task | Who Leads | Est. Days |
| :--- | :--- | :--- | :--- |
| `GVX-C-01` | Finalize and review SRS document | Member 3 leads | 1 |
| `GVX-C-02` | Finalize full database ER diagram (all 35 tables reviewed together) | All 3 | 1 |
| `GVX-C-03` | Agree on System Architecture (microservices breakdown, port assignments) | All 3 | 1 |
| `GVX-C-04` | Design UI kit in Figma (colors, fonts, components, spacing system) | All 3 | 2 |
| `GVX-C-05` | Define API Standards (naming, versioning `/api/v1/`, error format, status codes) | All 3 | 1 |
| `GVX-C-06` | GitHub setup (create repo, branch protection rules, PR template, labels) | Member 3 leads | 1 |
| `GVX-C-07` | Define coding standards (.eslintrc, prettier config, folder naming rules) | All 3 | 0.5 |
| `GVX-C-08` | Write integration test plan (at least 30 key test cases from SRS) | All 3 | 2 |
| `GVX-C-09` | Create `.env.example` for all services (environment variables documented) | All 3 | 0.5 |
| `GVX-C-10` | Write final project documentation (README.md for each service) | All 3 | 2 |
| `GVX-C-11` | Create project presentation slides | All 3 | 2 |
| `GVX-C-12` | Record demo video walkthrough of the full platform | All 3 | 1 |

> **Common Total: 12 Tasks**

---

## 📊 Task Summary

| Member | Tasks | Estimated Days |
| :--- | :--- | :--- |
| Member 1 – Passenger Module | 57 | ~45 days |
| Member 2 – Driver Module | 47 | ~38 days |
| Member 3 – Admin Module | 63 | ~52 days |
| Common Tasks (All 3) | 12 | ~15 days total (shared) |
| **Total** | **179 Tasks** | **~3 months** |

---

## 🚀 Suggested Execution Order (First 2 Weeks)

### Week 1 — Foundations
| Day | Member 1 | Member 2 | Member 3 |
| :--- | :--- | :--- | :--- |
| Mon–Tue | `GVX-P-01` to `GVX-P-03` (DB Setup) | `GVX-D-01` to `GVX-D-04` (DB Setup) | `GVX-A-01` to `GVX-A-05` (DB + Docker) |
| Wed–Thu | `GVX-P-08` to `GVX-P-10` (Auth APIs) | `GVX-D-05` to `GVX-D-07` (Driver Reg) | `GVX-A-06` to `GVX-A-08` (NGINX + RBAC) |
| Fri | `GVX-C-01` to `GVX-C-07` (Common: DB review + API standards) ← ALL 3 TOGETHER |

### Week 2 — Core APIs
| Day | Member 1 | Member 2 | Member 3 |
| :--- | :--- | :--- | :--- |
| Mon–Tue | `GVX-P-11` to `GVX-P-17` (Profile APIs) | `GVX-D-08` to `GVX-D-14` (Vehicle + GPS) | `GVX-A-09` to `GVX-A-13` (Admin Auth) |
| Wed–Thu | `GVX-P-38` to `GVX-P-42` (Flutter Auth Screens) | `GVX-D-15` to `GVX-D-21` (Ride APIs) | `GVX-A-14` to `GVX-A-18` (Driver Mgmt APIs) |
| Fri | PR reviews + merge to `main` ← ALL 3 TOGETHER |
