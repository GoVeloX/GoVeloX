# GoVeloX — Git Branch & Commit Message Templates
## All 179 Tasks | Conventional Commits Standard

---

## 📐 Rules (Agree as a Team)

### Branch Naming Format
```
<type>/<task-id>-<short-kebab-case-description>
```

### Commit Message Format
```
<type>(<scope>): <short description> [<task-id>]
```

### PR Title Format
```
[<task-id>] <type>(<scope>): <description>
```

### Types Reference
| Type | When to Use |
| :--- | :--- |
| `feat` | Adding a new feature or screen |
| `fix` | Fixing a bug |
| `db` | Database table/migration creation |
| `api` | Backend API endpoint work |
| `ui` | Frontend screen or component |
| `config` | Setup, Docker, env, CI/CD configs |
| `docs` | Documentation, README updates |
| `test` | Writing test cases |
| `refactor` | Rewriting code without adding features |
| `chore` | Cleanup, package installs |

### Scopes Reference
| Scope | Meaning |
| :--- | :--- |
| `passenger` | Passenger module |
| `driver` | Driver module |
| `admin` | Admin module |
| `auth` | Authentication |
| `db` | Database |
| `ci` | GitHub Actions / CI-CD |
| `infra` | Docker, NGINX, Redis |
| `common` | Shared/cross-cutting |

---

---

# 🔵 MEMBER 1 — Passenger Module

## Phase 1: Database

### GVX-P-01
```bash
# Branch
git checkout -b db/GVX-P-01-passenger-user-tables

# Commit
git commit -m "db(passenger): create users and passengers tables [GVX-P-01]"

# PR Title
[GVX-P-01] db(passenger): create users and passengers tables
```

### GVX-P-02
```bash
# Branch
git checkout -b db/GVX-P-02-wallet-tables

# Commit
git commit -m "db(passenger): create wallets and wallet_transactions tables [GVX-P-02]"

# PR Title
[GVX-P-02] db(passenger): create wallets and wallet_transactions tables
```

### GVX-P-03
```bash
# Branch
git checkout -b db/GVX-P-03-trip-tables

# Commit
git commit -m "db(passenger): create trips, trip_waypoints, trip_coordinates tables [GVX-P-03]"

# PR Title
[GVX-P-03] db(passenger): create trips and trip tracking tables
```

### GVX-P-04
```bash
# Branch
git checkout -b db/GVX-P-04-payments-coupon-tables

# Commit
git commit -m "db(passenger): create payments, refunds, coupons, coupon_usages tables [GVX-P-04]"

# PR Title
[GVX-P-04] db(passenger): create payments and coupons tables
```

### GVX-P-05
```bash
# Branch
git checkout -b db/GVX-P-05-reviews-sos-tables

# Commit
git commit -m "db(passenger): create reviews, emergency_contacts, emergency_logs tables [GVX-P-05]"

# PR Title
[GVX-P-05] db(passenger): create reviews and SOS tables
```

### GVX-P-06
```bash
# Branch
git checkout -b db/GVX-P-06-notifications-loyalty-tables

# Commit
git commit -m "db(passenger): create notifications, loyalty_points, loyalty_transactions tables [GVX-P-06]"

# PR Title
[GVX-P-06] db(passenger): create notifications and loyalty tables
```

---

## Phase 2: Authentication APIs

### GVX-P-07
```bash
# Branch
git checkout -b feat/GVX-P-07-passenger-project-setup

# Commit
git commit -m "config(passenger): initialize Node.js Express project structure [GVX-P-07]"

# PR Title
[GVX-P-07] config(passenger): initialize backend project structure
```

### GVX-P-08
```bash
# Branch
git checkout -b api/GVX-P-08-register-api

# Commit
git commit -m "api(auth): implement POST /auth/register with OTP trigger [GVX-P-08]"

# PR Title
[GVX-P-08] api(auth): implement passenger registration endpoint
```

### GVX-P-09
```bash
# Branch
git checkout -b api/GVX-P-09-verify-otp

# Commit
git commit -m "api(auth): implement POST /auth/verify-otp and JWT issuance [GVX-P-09]"

# PR Title
[GVX-P-09] api(auth): implement OTP verification endpoint
```

### GVX-P-10
```bash
# Branch
git checkout -b api/GVX-P-10-login-api

# Commit
git commit -m "api(auth): implement POST /auth/login with phone and OTP [GVX-P-10]"

# PR Title
[GVX-P-10] api(auth): implement passenger login endpoint
```

### GVX-P-11
```bash
# Branch
git checkout -b api/GVX-P-11-refresh-token

# Commit
git commit -m "api(auth): implement POST /auth/refresh-token [GVX-P-11]"

# PR Title
[GVX-P-11] api(auth): implement JWT refresh token endpoint
```

### GVX-P-12
```bash
# Branch
git checkout -b api/GVX-P-12-forgot-password

# Commit
git commit -m "api(auth): implement POST /auth/forgot-password via OTP [GVX-P-12]"

# PR Title
[GVX-P-12] api(auth): implement forgot password flow
```

### GVX-P-13
```bash
# Branch
git checkout -b api/GVX-P-13-logout

# Commit
git commit -m "api(auth): implement POST /auth/logout and invalidate Redis token [GVX-P-13]"

# PR Title
[GVX-P-13] api(auth): implement logout and token invalidation
```

---

## Phase 3: Passenger Profile APIs

### GVX-P-14
```bash
# Branch
git checkout -b api/GVX-P-14-get-profile

# Commit
git commit -m "api(passenger): implement GET /passenger/profile [GVX-P-14]"

# PR Title
[GVX-P-14] api(passenger): implement get profile endpoint
```

### GVX-P-15
```bash
# Branch
git checkout -b api/GVX-P-15-update-profile

# Commit
git commit -m "api(passenger): implement PUT /passenger/profile [GVX-P-15]"

# PR Title
[GVX-P-15] api(passenger): implement update profile endpoint
```

### GVX-P-16
```bash
# Branch
git checkout -b api/GVX-P-16-avatar-upload

# Commit
git commit -m "api(passenger): implement POST /passenger/profile/avatar to S3 [GVX-P-16]"

# PR Title
[GVX-P-16] api(passenger): implement avatar upload to AWS S3
```

### GVX-P-17
```bash
# Branch
git checkout -b api/GVX-P-17-delete-account

# Commit
git commit -m "api(passenger): implement DELETE /passenger/account GDPR deletion [GVX-P-17]"

# PR Title
[GVX-P-17] api(passenger): implement GDPR account deletion
```

---

## Phase 4: Search & Booking APIs

### GVX-P-18
```bash
# Branch
git checkout -b api/GVX-P-18-fare-estimate

# Commit
git commit -m "api(passenger): implement GET /ride/estimate fare calculation [GVX-P-18]"

# PR Title
[GVX-P-18] api(passenger): implement ride fare estimation endpoint
```

### GVX-P-19
```bash
# Branch
git checkout -b api/GVX-P-19-request-ride

# Commit
git commit -m "api(passenger): implement POST /ride/request and trip creation [GVX-P-19]"

# PR Title
[GVX-P-19] api(passenger): implement book ride endpoint
```

### GVX-P-20
```bash
# Branch
git checkout -b api/GVX-P-20-schedule-ride

# Commit
git commit -m "api(passenger): implement POST /ride/schedule for future rides [GVX-P-20]"

# PR Title
[GVX-P-20] api(passenger): implement schedule ride endpoint
```

### GVX-P-21
```bash
# Branch
git checkout -b api/GVX-P-21-cancel-ride

# Commit
git commit -m "api(passenger): implement PATCH /ride/:id/cancel with fee logic [GVX-P-21]"

# PR Title
[GVX-P-21] api(passenger): implement cancel ride endpoint
```

### GVX-P-22
```bash
# Branch
git checkout -b api/GVX-P-22-apply-coupon

# Commit
git commit -m "api(passenger): implement POST /ride/apply-coupon validation [GVX-P-22]"

# PR Title
[GVX-P-22] api(passenger): implement promo coupon apply endpoint
```

---

## Phase 5: Live Tracking APIs

### GVX-P-23
```bash
# Branch
git checkout -b feat/GVX-P-23-websocket-passenger

# Commit
git commit -m "feat(passenger): implement WebSocket /ws/passenger driver location listener [GVX-P-23]"

# PR Title
[GVX-P-23] feat(passenger): implement passenger WebSocket live tracking
```

### GVX-P-24
```bash
# Branch
git checkout -b api/GVX-P-24-ride-status

# Commit
git commit -m "api(passenger): implement GET /ride/:id/status polling [GVX-P-24]"

# PR Title
[GVX-P-24] api(passenger): implement ride status endpoint
```

### GVX-P-25
```bash
# Branch
git checkout -b api/GVX-P-25-driver-location

# Commit
git commit -m "api(passenger): implement GET /ride/:id/driver-location [GVX-P-25]"

# PR Title
[GVX-P-25] api(passenger): implement driver real-time location endpoint
```

---

## Phase 6: Wallet & Payments APIs

### GVX-P-26
```bash
# Branch
git checkout -b api/GVX-P-26-get-wallet

# Commit
git commit -m "api(passenger): implement GET /wallet balance and history [GVX-P-26]"

# PR Title
[GVX-P-26] api(passenger): implement wallet overview endpoint
```

### GVX-P-27
```bash
# Branch
git checkout -b api/GVX-P-27-wallet-topup

# Commit
git commit -m "api(passenger): implement POST /wallet/topup via Stripe [GVX-P-27]"

# PR Title
[GVX-P-27] api(passenger): implement wallet top-up via Stripe
```

### GVX-P-28
```bash
# Branch
git checkout -b api/GVX-P-28-add-card

# Commit
git commit -m "api(passenger): implement POST /payment/card Stripe tokenized checkout [GVX-P-28]"

# PR Title
[GVX-P-28] api(passenger): implement add payment card endpoint
```

### GVX-P-29
```bash
# Branch
git checkout -b api/GVX-P-29-remove-card

# Commit
git commit -m "api(passenger): implement DELETE /payment/card/:id [GVX-P-29]"

# PR Title
[GVX-P-29] api(passenger): implement remove payment card endpoint
```

### GVX-P-30
```bash
# Branch
git checkout -b api/GVX-P-30-payment-history

# Commit
git commit -m "api(passenger): implement GET /payment/history transaction log [GVX-P-30]"

# PR Title
[GVX-P-30] api(passenger): implement payment history endpoint
```

---

## Phase 7: Reviews, SOS & Notifications APIs

### GVX-P-31
```bash
# Branch
git checkout -b api/GVX-P-31-submit-review

# Commit
git commit -m "api(passenger): implement POST /review driver rating submission [GVX-P-31]"

# PR Title
[GVX-P-31] api(passenger): implement submit driver review endpoint
```

### GVX-P-32
```bash
# Branch
git checkout -b api/GVX-P-32-sos-trigger

# Commit
git commit -m "api(passenger): implement POST /sos/trigger emergency alert with GPS [GVX-P-32]"

# PR Title
[GVX-P-32] api(passenger): implement SOS emergency trigger endpoint
```

### GVX-P-33
```bash
# Branch
git checkout -b api/GVX-P-33-emergency-contacts

# Commit
git commit -m "api(passenger): implement POST /sos/emergency-contacts management [GVX-P-33]"

# PR Title
[GVX-P-33] api(passenger): implement emergency contacts endpoint
```

### GVX-P-34
```bash
# Branch
git checkout -b api/GVX-P-34-get-notifications

# Commit
git commit -m "api(passenger): implement GET /notifications feed [GVX-P-34]"

# PR Title
[GVX-P-34] api(passenger): implement notifications fetch endpoint
```

### GVX-P-35
```bash
# Branch
git checkout -b api/GVX-P-35-mark-notifications-read

# Commit
git commit -m "api(passenger): implement PATCH /notifications/read-all [GVX-P-35]"

# PR Title
[GVX-P-35] api(passenger): implement mark all notifications read
```

### GVX-P-36
```bash
# Branch
git checkout -b api/GVX-P-36-ride-history

# Commit
git commit -m "api(passenger): implement GET /ride/history with pagination [GVX-P-36]"

# PR Title
[GVX-P-36] api(passenger): implement ride history endpoint
```

### GVX-P-37
```bash
# Branch
git checkout -b api/GVX-P-37-trip-receipt

# Commit
git commit -m "api(passenger): implement GET /ride/:id/receipt PDF generation [GVX-P-37]"

# PR Title
[GVX-P-37] api(passenger): implement trip receipt PDF endpoint
```

---

## Flutter UI — Passenger App

### GVX-P-38
```bash
# Branch
git checkout -b ui/GVX-P-38-flutter-project-setup

# Commit
git commit -m "config(passenger): initialize Flutter project with theme, fonts, colors [GVX-P-38]"

# PR Title
[GVX-P-38] config(passenger): initialize Flutter passenger app
```

### GVX-P-39
```bash
# Branch
git checkout -b ui/GVX-P-39-splash-screen

# Commit
git commit -m "ui(passenger): build splash screen with logo animation [GVX-P-39]"

# PR Title
[GVX-P-39] ui(passenger): build splash screen
```

### GVX-P-40
```bash
# Branch
git checkout -b ui/GVX-P-40-login-screen

# Commit
git commit -m "ui(passenger): build login screen with phone input and country picker [GVX-P-40]"

# PR Title
[GVX-P-40] ui(passenger): build login screen
```

### GVX-P-41
```bash
# Branch
git checkout -b ui/GVX-P-41-otp-screen

# Commit
git commit -m "ui(passenger): build OTP verification screen with timer and resend [GVX-P-41]"

# PR Title
[GVX-P-41] ui(passenger): build OTP verification screen
```

### GVX-P-42
```bash
# Branch
git checkout -b ui/GVX-P-42-signup-screen

# Commit
git commit -m "ui(passenger): build multi-step signup screen [GVX-P-42]"

# PR Title
[GVX-P-42] ui(passenger): build signup wizard screen
```

### GVX-P-43
```bash
# Branch
git checkout -b ui/GVX-P-43-forgot-password-screen

# Commit
git commit -m "ui(passenger): build forgot password screen [GVX-P-43]"

# PR Title
[GVX-P-43] ui(passenger): build forgot password screen
```

### GVX-P-44
```bash
# Branch
git checkout -b ui/GVX-P-44-home-dashboard

# Commit
git commit -m "ui(passenger): build home dashboard with Google Maps and where-to sheet [GVX-P-44]"

# PR Title
[GVX-P-44] ui(passenger): build home dashboard screen
```

### GVX-P-45
```bash
# Branch
git checkout -b ui/GVX-P-45-destination-search

# Commit
git commit -m "ui(passenger): build destination search screen with autocomplete [GVX-P-45]"

# PR Title
[GVX-P-45] ui(passenger): build destination search screen
```

### GVX-P-46
```bash
# Branch
git checkout -b ui/GVX-P-46-booking-selection

# Commit
git commit -m "ui(passenger): build booking selection screen with vehicle categories [GVX-P-46]"

# PR Title
[GVX-P-46] ui(passenger): build ride booking selection screen
```

### GVX-P-47
```bash
# Branch
git checkout -b ui/GVX-P-47-ride-tracking

# Commit
git commit -m "ui(passenger): build live ride tracking screen with driver map [GVX-P-47]"

# PR Title
[GVX-P-47] ui(passenger): build live ride tracking screen
```

### GVX-P-48
```bash
# Branch
git checkout -b ui/GVX-P-48-ride-completed

# Commit
git commit -m "ui(passenger): build ride completed screen with fare summary [GVX-P-48]"

# PR Title
[GVX-P-48] ui(passenger): build ride completed screen
```

### GVX-P-49
```bash
# Branch
git checkout -b ui/GVX-P-49-rating-sheet

# Commit
git commit -m "ui(passenger): build rating and review bottom sheet [GVX-P-49]"

# PR Title
[GVX-P-49] ui(passenger): build rating and review sheet
```

### GVX-P-50
```bash
# Branch
git checkout -b ui/GVX-P-50-ride-history

# Commit
git commit -m "ui(passenger): build ride history screen with paginated list [GVX-P-50]"

# PR Title
[GVX-P-50] ui(passenger): build ride history screen
```

### GVX-P-51
```bash
# Branch
git checkout -b ui/GVX-P-51-wallet-screen

# Commit
git commit -m "ui(passenger): build wallet screen with balance card and transactions [GVX-P-51]"

# PR Title
[GVX-P-51] ui(passenger): build wallet screen
```

### GVX-P-52
```bash
# Branch
git checkout -b ui/GVX-P-52-payments-screen

# Commit
git commit -m "ui(passenger): build payments screen with saved cards and Stripe form [GVX-P-52]"

# PR Title
[GVX-P-52] ui(passenger): build payments screen
```

### GVX-P-53
```bash
# Branch
git checkout -b ui/GVX-P-53-profile-screen

# Commit
git commit -m "ui(passenger): build passenger profile screen [GVX-P-53]"

# PR Title
[GVX-P-53] ui(passenger): build profile screen
```

### GVX-P-54
```bash
# Branch
git checkout -b ui/GVX-P-54-notifications-screen

# Commit
git commit -m "ui(passenger): build notifications feed screen [GVX-P-54]"

# PR Title
[GVX-P-54] ui(passenger): build notifications screen
```

### GVX-P-55
```bash
# Branch
git checkout -b ui/GVX-P-55-settings-screen

# Commit
git commit -m "ui(passenger): build settings screen with dark mode and logout [GVX-P-55]"

# PR Title
[GVX-P-55] ui(passenger): build settings screen
```

### GVX-P-56
```bash
# Branch
git checkout -b ui/GVX-P-56-sos-screen

# Commit
git commit -m "ui(passenger): build SOS panic trigger screen with audio recording [GVX-P-56]"

# PR Title
[GVX-P-56] ui(passenger): build SOS emergency screen
```

### GVX-P-57
```bash
# Branch
git checkout -b ui/GVX-P-57-schedule-ride-screen

# Commit
git commit -m "ui(passenger): build schedule ride screen with date-time picker [GVX-P-57]"

# PR Title
[GVX-P-57] ui(passenger): build schedule ride screen
```

---

---

# 🟢 MEMBER 2 — Driver Module

## Phase 1: Database

### GVX-D-01
```bash
# Branch
git checkout -b db/GVX-D-01-driver-tables

# Commit
git commit -m "db(driver): create drivers and driver_documents tables [GVX-D-01]"

# PR Title
[GVX-D-01] db(driver): create drivers and documents tables
```

### GVX-D-02
```bash
# Branch
git checkout -b db/GVX-D-02-vehicle-fleet-tables

# Commit
git commit -m "db(driver): create vehicles, fleets, fleet_drivers tables [GVX-D-02]"

# PR Title
[GVX-D-02] db(driver): create vehicle and fleet tables
```

### GVX-D-03
```bash
# Branch
git checkout -b db/GVX-D-03-payout-ratings-tables

# Commit
git commit -m "db(driver): create driver_ratings, payout_requests, payout_batches tables [GVX-D-03]"

# PR Title
[GVX-D-03] db(driver): create payout and ratings tables
```

### GVX-D-04
```bash
# Branch
git checkout -b db/GVX-D-04-devices-table

# Commit
git commit -m "db(driver): create devices table for FCM tokens [GVX-D-04]"

# PR Title
[GVX-D-04] db(driver): create devices FCM table
```

---

## Phase 2: Driver Registration & Verification APIs

### GVX-D-05
```bash
# Branch
git checkout -b api/GVX-D-05-driver-register

# Commit
git commit -m "api(driver): implement POST /driver/register with user row creation [GVX-D-05]"

# PR Title
[GVX-D-05] api(driver): implement driver registration endpoint
```

### GVX-D-06
```bash
# Branch
git checkout -b api/GVX-D-06-document-upload

# Commit
git commit -m "api(driver): implement POST /driver/documents/upload to AWS S3 [GVX-D-06]"

# PR Title
[GVX-D-06] api(driver): implement document upload endpoint
```

### GVX-D-07
```bash
# Branch
git checkout -b api/GVX-D-07-document-status

# Commit
git commit -m "api(driver): implement GET /driver/documents/status verification check [GVX-D-07]"

# PR Title
[GVX-D-07] api(driver): implement document verification status endpoint
```

### GVX-D-08
```bash
# Branch
git checkout -b api/GVX-D-08-register-vehicle

# Commit
git commit -m "api(driver): implement POST /driver/vehicle registration [GVX-D-08]"

# PR Title
[GVX-D-08] api(driver): implement vehicle registration endpoint
```

### GVX-D-09
```bash
# Branch
git checkout -b api/GVX-D-09-get-vehicles

# Commit
git commit -m "api(driver): implement GET /driver/vehicle list [GVX-D-09]"

# PR Title
[GVX-D-09] api(driver): implement get driver vehicles endpoint
```

### GVX-D-10
```bash
# Branch
git checkout -b api/GVX-D-10-update-vehicle

# Commit
git commit -m "api(driver): implement PATCH /driver/vehicle/:id update [GVX-D-10]"

# PR Title
[GVX-D-10] api(driver): implement update vehicle endpoint
```

---

## Phase 3: Driver Profile & Status APIs

### GVX-D-11
```bash
# Branch
git checkout -b api/GVX-D-11-get-driver-profile

# Commit
git commit -m "api(driver): implement GET /driver/profile [GVX-D-11]"

# PR Title
[GVX-D-11] api(driver): implement get driver profile endpoint
```

### GVX-D-12
```bash
# Branch
git checkout -b api/GVX-D-12-update-driver-profile

# Commit
git commit -m "api(driver): implement PUT /driver/profile update [GVX-D-12]"

# PR Title
[GVX-D-12] api(driver): implement update driver profile endpoint
```

### GVX-D-13
```bash
# Branch
git checkout -b api/GVX-D-13-toggle-online-status

# Commit
git commit -m "api(driver): implement PATCH /driver/status online/offline toggle [GVX-D-13]"

# PR Title
[GVX-D-13] api(driver): implement online/offline toggle endpoint
```

### GVX-D-14
```bash
# Branch
git checkout -b feat/GVX-D-14-websocket-gps-emitter

# Commit
git commit -m "feat(driver): implement WebSocket /ws/driver GPS coordinate streaming [GVX-D-14]"

# PR Title
[GVX-D-14] feat(driver): implement real-time GPS WebSocket emitter
```

---

## Phase 4: Ride Management APIs

### GVX-D-15
```bash
# Branch
git checkout -b feat/GVX-D-15-ride-request-listener

# Commit
git commit -m "feat(driver): implement WebSocket listener for incoming ride requests [GVX-D-15]"

# PR Title
[GVX-D-15] feat(driver): implement ride request WebSocket listener
```

### GVX-D-16
```bash
# Branch
git checkout -b api/GVX-D-16-accept-ride

# Commit
git commit -m "api(driver): implement POST /ride/:id/accept [GVX-D-16]"

# PR Title
[GVX-D-16] api(driver): implement accept ride endpoint
```

### GVX-D-17
```bash
# Branch
git checkout -b api/GVX-D-17-reject-ride

# Commit
git commit -m "api(driver): implement POST /ride/:id/reject [GVX-D-17]"

# PR Title
[GVX-D-17] api(driver): implement reject ride endpoint
```

### GVX-D-18
```bash
# Branch
git checkout -b api/GVX-D-18-arrived-at-pickup

# Commit
git commit -m "api(driver): implement PATCH /ride/:id/arrived status update [GVX-D-18]"

# PR Title
[GVX-D-18] api(driver): implement driver arrived at pickup endpoint
```

### GVX-D-19
```bash
# Branch
git checkout -b api/GVX-D-19-start-ride

# Commit
git commit -m "api(driver): implement POST /ride/:id/start with OTP verification [GVX-D-19]"

# PR Title
[GVX-D-19] api(driver): implement start ride with OTP endpoint
```

### GVX-D-20
```bash
# Branch
git checkout -b api/GVX-D-20-end-ride

# Commit
git commit -m "api(driver): implement PATCH /ride/:id/end fare calculation and payment [GVX-D-20]"

# PR Title
[GVX-D-20] api(driver): implement end ride and payment trigger endpoint
```

### GVX-D-21
```bash
# Branch
git checkout -b api/GVX-D-21-driver-ride-history

# Commit
git commit -m "api(driver): implement GET /driver/ride-history with completed trips [GVX-D-21]"

# PR Title
[GVX-D-21] api(driver): implement driver ride history endpoint
```

---

## Phase 5: Earnings & Wallet APIs

### GVX-D-22
```bash
# Branch
git checkout -b api/GVX-D-22-driver-earnings

# Commit
git commit -m "api(driver): implement GET /driver/earnings daily weekly monthly [GVX-D-22]"

# PR Title
[GVX-D-22] api(driver): implement earnings summary endpoint
```

### GVX-D-23
```bash
# Branch
git checkout -b api/GVX-D-23-driver-wallet

# Commit
git commit -m "api(driver): implement GET /driver/wallet balance and transactions [GVX-D-23]"

# PR Title
[GVX-D-23] api(driver): implement driver wallet endpoint
```

### GVX-D-24
```bash
# Branch
git checkout -b api/GVX-D-24-payout-request

# Commit
git commit -m "api(driver): implement POST /driver/payout/request withdrawal [GVX-D-24]"

# PR Title
[GVX-D-24] api(driver): implement payout withdrawal request endpoint
```

### GVX-D-25
```bash
# Branch
git checkout -b api/GVX-D-25-payout-history

# Commit
git commit -m "api(driver): implement GET /driver/payout/history [GVX-D-25]"

# PR Title
[GVX-D-25] api(driver): implement payout history endpoint
```

---

## Phase 6: Notifications

### GVX-D-26
```bash
# Branch
git checkout -b api/GVX-D-26-register-fcm-token

# Commit
git commit -m "api(driver): implement POST /driver/device/register FCM token [GVX-D-26]"

# PR Title
[GVX-D-26] api(driver): implement FCM device token registration
```

### GVX-D-27
```bash
# Branch
git checkout -b api/GVX-D-27-driver-notifications

# Commit
git commit -m "api(driver): implement GET /driver/notifications feed [GVX-D-27]"

# PR Title
[GVX-D-27] api(driver): implement driver notifications endpoint
```

### GVX-D-28
```bash
# Branch
git checkout -b feat/GVX-D-28-fcm-push-integration

# Commit
git commit -m "feat(driver): integrate FCM push notifications for ride request alerts [GVX-D-28]"

# PR Title
[GVX-D-28] feat(driver): integrate Firebase push notifications
```

---

## Flutter UI — Driver App

### GVX-D-29
```bash
# Branch
git checkout -b ui/GVX-D-29-driver-app-setup

# Commit
git commit -m "config(driver): initialize Flutter driver app module [GVX-D-29]"

# PR Title
[GVX-D-29] config(driver): initialize Flutter driver app
```

### GVX-D-30
```bash
# Branch
git checkout -b ui/GVX-D-30-driver-splash

# Commit
git commit -m "ui(driver): build driver splash screen [GVX-D-30]"

# PR Title
[GVX-D-30] ui(driver): build driver splash screen
```

### GVX-D-31
```bash
# Branch
git checkout -b ui/GVX-D-31-driver-login

# Commit
git commit -m "ui(driver): build driver login screen with phone OTP [GVX-D-31]"

# PR Title
[GVX-D-31] ui(driver): build driver login screen
```

### GVX-D-32
```bash
# Branch
git checkout -b ui/GVX-D-32-driver-registration-wizard

# Commit
git commit -m "ui(driver): build multi-step driver registration wizard [GVX-D-32]"

# PR Title
[GVX-D-32] ui(driver): build driver registration wizard
```

### GVX-D-33
```bash
# Branch
git checkout -b ui/GVX-D-33-document-upload-screen

# Commit
git commit -m "ui(driver): build document upload screen with camera and file picker [GVX-D-33]"

# PR Title
[GVX-D-33] ui(driver): build document upload screen
```

### GVX-D-34
```bash
# Branch
git checkout -b ui/GVX-D-34-vehicle-registration-screen

# Commit
git commit -m "ui(driver): build vehicle registration screen [GVX-D-34]"

# PR Title
[GVX-D-34] ui(driver): build vehicle registration screen
```

### GVX-D-35
```bash
# Branch
git checkout -b ui/GVX-D-35-verification-pending

# Commit
git commit -m "ui(driver): build verification pending waiting screen [GVX-D-35]"

# PR Title
[GVX-D-35] ui(driver): build verification pending screen
```

### GVX-D-36
```bash
# Branch
git checkout -b ui/GVX-D-36-driver-home-dashboard

# Commit
git commit -m "ui(driver): build driver home dashboard with toggle and earnings HUD [GVX-D-36]"

# PR Title
[GVX-D-36] ui(driver): build driver home dashboard
```

### GVX-D-37
```bash
# Branch
git checkout -b ui/GVX-D-37-ride-request-popup

# Commit
git commit -m "ui(driver): build incoming ride request popup with countdown timer [GVX-D-37]"

# PR Title
[GVX-D-37] ui(driver): build ride request accept/reject popup
```

### GVX-D-38
```bash
# Branch
git checkout -b ui/GVX-D-38-navigation-screen

# Commit
git commit -m "ui(driver): build navigation screen with turn-by-turn routing [GVX-D-38]"

# PR Title
[GVX-D-38] ui(driver): build navigation screen
```

### GVX-D-39
```bash
# Branch
git checkout -b ui/GVX-D-39-arrived-otp-screen

# Commit
git commit -m "ui(driver): build arrived at pickup screen with OTP input [GVX-D-39]"

# PR Title
[GVX-D-39] ui(driver): build arrived and OTP verification screen
```

### GVX-D-40
```bash
# Branch
git checkout -b ui/GVX-D-40-trip-active-screen

# Commit
git commit -m "ui(driver): build active trip screen with timer and stop button [GVX-D-40]"

# PR Title
[GVX-D-40] ui(driver): build active trip screen
```

### GVX-D-41
```bash
# Branch
git checkout -b ui/GVX-D-41-trip-completed-screen

# Commit
git commit -m "ui(driver): build trip completed screen with fare earned summary [GVX-D-41]"

# PR Title
[GVX-D-41] ui(driver): build trip completed screen
```

### GVX-D-42
```bash
# Branch
git checkout -b ui/GVX-D-42-earnings-screen

# Commit
git commit -m "ui(driver): build earnings screen with daily weekly monthly chart [GVX-D-42]"

# PR Title
[GVX-D-42] ui(driver): build driver earnings screen
```

### GVX-D-43
```bash
# Branch
git checkout -b ui/GVX-D-43-driver-wallet-screen

# Commit
git commit -m "ui(driver): build driver wallet screen with withdrawal request [GVX-D-43]"

# PR Title
[GVX-D-43] ui(driver): build driver wallet screen
```

### GVX-D-44
```bash
# Branch
git checkout -b ui/GVX-D-44-driver-profile-screen

# Commit
git commit -m "ui(driver): build driver profile screen [GVX-D-44]"

# PR Title
[GVX-D-44] ui(driver): build driver profile screen
```

### GVX-D-45
```bash
# Branch
git checkout -b ui/GVX-D-45-driver-notifications

# Commit
git commit -m "ui(driver): build driver notifications screen [GVX-D-45]"

# PR Title
[GVX-D-45] ui(driver): build driver notifications screen
```

### GVX-D-46
```bash
# Branch
git checkout -b ui/GVX-D-46-driver-settings

# Commit
git commit -m "ui(driver): build driver settings screen with dark mode and logout [GVX-D-46]"

# PR Title
[GVX-D-46] ui(driver): build driver settings screen
```

### GVX-D-47
```bash
# Branch
git checkout -b ui/GVX-D-47-driver-ride-history-screen

# Commit
git commit -m "ui(driver): build driver ride history screen [GVX-D-47]"

# PR Title
[GVX-D-47] ui(driver): build driver ride history screen
```

---

---

# 🔴 MEMBER 3 — Admin & System Module

## Phase 1: Database & Infrastructure

### GVX-A-01
```bash
# Branch
git checkout -b db/GVX-A-01-admin-table

# Commit
git commit -m "db(admin): create administrators table [GVX-A-01]"

# PR Title
[GVX-A-01] db(admin): create administrators table
```

### GVX-A-02
```bash
# Branch
git checkout -b db/GVX-A-02-support-tables

# Commit
git commit -m "db(admin): create complaints, complaint_comments, support_tickets tables [GVX-A-02]"

# PR Title
[GVX-A-02] db(admin): create support and complaints tables
```

### GVX-A-03
```bash
# Branch
git checkout -b db/GVX-A-03-tariff-surge-tables

# Commit
git commit -m "db(admin): create tariffs and surge_zones tables [GVX-A-03]"

# PR Title
[GVX-A-03] db(admin): create tariffs and surge pricing tables
```

### GVX-A-04
```bash
# Branch
git checkout -b db/GVX-A-04-audit-config-tables

# Commit
git commit -m "db(admin): create audit_logs and system_configs tables [GVX-A-04]"

# PR Title
[GVX-A-04] db(admin): create audit logs and system config tables
```

### GVX-A-05
```bash
# Branch
git checkout -b config/GVX-A-05-docker-compose

# Commit
git commit -m "config(infra): set up Docker Compose for PostgreSQL, Redis, Node.js [GVX-A-05]"

# PR Title
[GVX-A-05] config(infra): set up Docker Compose environment
```

### GVX-A-06
```bash
# Branch
git checkout -b config/GVX-A-06-nginx-api-gateway

# Commit
git commit -m "config(infra): configure NGINX reverse proxy and API gateway routing [GVX-A-06]"

# PR Title
[GVX-A-06] config(infra): configure NGINX API gateway
```

### GVX-A-07
```bash
# Branch
git checkout -b config/GVX-A-07-github-actions-cicd

# Commit
git commit -m "config(ci): set up GitHub Actions CI/CD pipeline with lint, test, Docker build [GVX-A-07]"

# PR Title
[GVX-A-07] config(ci): set up GitHub Actions CI/CD pipeline
```

### GVX-A-08
```bash
# Branch
git checkout -b feat/GVX-A-08-rbac-middleware

# Commit
git commit -m "feat(admin): implement RBAC role-checking middleware for admin routes [GVX-A-08]"

# PR Title
[GVX-A-08] feat(admin): implement RBAC authorization middleware
```

---

## Phase 2: Admin Auth & User Management APIs

### GVX-A-09
```bash
# Branch
git checkout -b api/GVX-A-09-admin-login-mfa

# Commit
git commit -m "api(admin): implement POST /admin/login with MFA TOTP [GVX-A-09]"

# PR Title
[GVX-A-09] api(admin): implement admin login with MFA
```

### GVX-A-10
```bash
# Branch
git checkout -b api/GVX-A-10-list-users

# Commit
git commit -m "api(admin): implement GET /admin/users with filters [GVX-A-10]"

# PR Title
[GVX-A-10] api(admin): implement list all users endpoint
```

### GVX-A-11
```bash
# Branch
git checkout -b api/GVX-A-11-get-user-profile

# Commit
git commit -m "api(admin): implement GET /admin/users/:id profile view [GVX-A-11]"

# PR Title
[GVX-A-11] api(admin): implement view user profile endpoint
```

### GVX-A-12
```bash
# Branch
git checkout -b api/GVX-A-12-suspend-user

# Commit
git commit -m "api(admin): implement PATCH /admin/users/:id/suspend toggle [GVX-A-12]"

# PR Title
[GVX-A-12] api(admin): implement suspend user endpoint
```

### GVX-A-13
```bash
# Branch
git checkout -b api/GVX-A-13-delete-user

# Commit
git commit -m "api(admin): implement DELETE /admin/users/:id GDPR deletion [GVX-A-13]"

# PR Title
[GVX-A-13] api(admin): implement delete user GDPR endpoint
```

---

## Phase 3: Driver & Vehicle Management APIs

### GVX-A-14
```bash
# Branch
git checkout -b api/GVX-A-14-pending-drivers

# Commit
git commit -m "api(admin): implement GET /admin/drivers/pending verification list [GVX-A-14]"

# PR Title
[GVX-A-14] api(admin): implement pending drivers list endpoint
```

### GVX-A-15
```bash
# Branch
git checkout -b api/GVX-A-15-approve-driver

# Commit
git commit -m "api(admin): implement PATCH /admin/drivers/:id/approve documents [GVX-A-15]"

# PR Title
[GVX-A-15] api(admin): implement driver approval endpoint
```

### GVX-A-16
```bash
# Branch
git checkout -b api/GVX-A-16-reject-driver

# Commit
git commit -m "api(admin): implement PATCH /admin/drivers/:id/reject with notes [GVX-A-16]"

# PR Title
[GVX-A-16] api(admin): implement driver rejection endpoint
```

### GVX-A-17
```bash
# Branch
git checkout -b api/GVX-A-17-list-vehicles

# Commit
git commit -m "api(admin): implement GET /admin/vehicles list [GVX-A-17]"

# PR Title
[GVX-A-17] api(admin): implement list all vehicles endpoint
```

### GVX-A-18
```bash
# Branch
git checkout -b api/GVX-A-18-vehicle-status

# Commit
git commit -m "api(admin): implement PATCH /admin/vehicles/:id/status activate/deactivate [GVX-A-18]"

# PR Title
[GVX-A-18] api(admin): implement vehicle status toggle endpoint
```

---

## Phase 4: Trips & Finance APIs

### GVX-A-19
```bash
# Branch
git checkout -b api/GVX-A-19-list-trips

# Commit
git commit -m "api(admin): implement GET /admin/trips with filters and pagination [GVX-A-19]"

# PR Title
[GVX-A-19] api(admin): implement list trips endpoint
```

### GVX-A-20
```bash
# Branch
git checkout -b api/GVX-A-20-trip-detail

# Commit
git commit -m "api(admin): implement GET /admin/trips/:id full trip detail [GVX-A-20]"

# PR Title
[GVX-A-20] api(admin): implement trip detail endpoint
```

### GVX-A-21
```bash
# Branch
git checkout -b api/GVX-A-21-finance-summary

# Commit
git commit -m "api(admin): implement GET /admin/finance/summary revenue aggregates [GVX-A-21]"

# PR Title
[GVX-A-21] api(admin): implement finance summary endpoint
```

### GVX-A-22
```bash
# Branch
git checkout -b api/GVX-A-22-pending-payouts

# Commit
git commit -m "api(admin): implement GET /admin/finance/payouts pending list [GVX-A-22]"

# PR Title
[GVX-A-22] api(admin): implement pending payouts list endpoint
```

### GVX-A-23
```bash
# Branch
git checkout -b api/GVX-A-23-approve-payout-batch

# Commit
git commit -m "api(admin): implement POST /admin/finance/payouts/batch approval [GVX-A-23]"

# PR Title
[GVX-A-23] api(admin): implement payout batch approval endpoint
```

### GVX-A-24
```bash
# Branch
git checkout -b api/GVX-A-24-export-finance-csv

# Commit
git commit -m "api(admin): implement GET /admin/finance/export CSV generation [GVX-A-24]"

# PR Title
[GVX-A-24] api(admin): implement finance data CSV export endpoint
```

### GVX-A-25
```bash
# Branch
git checkout -b api/GVX-A-25-process-refund

# Commit
git commit -m "api(admin): implement POST /admin/refund payment refund processing [GVX-A-25]"

# PR Title
[GVX-A-25] api(admin): implement refund processing endpoint
```

---

## Phase 5: Complaints & Support APIs

### GVX-A-26
```bash
# Branch
git checkout -b api/GVX-A-26-list-complaints

# Commit
git commit -m "api(admin): implement GET /admin/complaints list by priority [GVX-A-26]"

# PR Title
[GVX-A-26] api(admin): implement list complaints endpoint
```

### GVX-A-27
```bash
# Branch
git checkout -b api/GVX-A-27-complaint-detail

# Commit
git commit -m "api(admin): implement GET /admin/complaints/:id with thread [GVX-A-27]"

# PR Title
[GVX-A-27] api(admin): implement complaint detail endpoint
```

### GVX-A-28
```bash
# Branch
git checkout -b api/GVX-A-28-reply-complaint

# Commit
git commit -m "api(admin): implement POST /admin/complaints/:id/comment reply [GVX-A-28]"

# PR Title
[GVX-A-28] api(admin): implement reply to complaint endpoint
```

### GVX-A-29
```bash
# Branch
git checkout -b api/GVX-A-29-resolve-complaint

# Commit
git commit -m "api(admin): implement PATCH /admin/complaints/:id/resolve [GVX-A-29]"

# PR Title
[GVX-A-29] api(admin): implement resolve complaint endpoint
```

### GVX-A-30
```bash
# Branch
git checkout -b api/GVX-A-30-assign-ticket

# Commit
git commit -m "api(admin): implement PATCH /admin/complaints/:id/assign to agent [GVX-A-30]"

# PR Title
[GVX-A-30] api(admin): implement assign support ticket endpoint
```

---

## Phase 6: Coupons, Promotions & Config APIs

### GVX-A-31
```bash
# Branch
git checkout -b api/GVX-A-31-create-coupon

# Commit
git commit -m "api(admin): implement POST /admin/coupons create promo code [GVX-A-31]"

# PR Title
[GVX-A-31] api(admin): implement create coupon endpoint
```

### GVX-A-32
```bash
# Branch
git checkout -b api/GVX-A-32-list-coupons

# Commit
git commit -m "api(admin): implement GET /admin/coupons list [GVX-A-32]"

# PR Title
[GVX-A-32] api(admin): implement list coupons endpoint
```

### GVX-A-33
```bash
# Branch
git checkout -b api/GVX-A-33-delete-coupon

# Commit
git commit -m "api(admin): implement DELETE /admin/coupons/:id expire coupon [GVX-A-33]"

# PR Title
[GVX-A-33] api(admin): implement delete coupon endpoint
```

### GVX-A-34
```bash
# Branch
git checkout -b api/GVX-A-34-tariff-management

# Commit
git commit -m "api(admin): implement GET/PUT /admin/tariffs ride pricing config [GVX-A-34]"

# PR Title
[GVX-A-34] api(admin): implement tariff management endpoints
```

### GVX-A-35
```bash
# Branch
git checkout -b api/GVX-A-35-surge-zones

# Commit
git commit -m "api(admin): implement POST /admin/surge-zones GeoPolygon creation [GVX-A-35]"

# PR Title
[GVX-A-35] api(admin): implement surge zone creation endpoint
```

### GVX-A-36
```bash
# Branch
git checkout -b api/GVX-A-36-system-config

# Commit
git commit -m "api(admin): implement GET/PUT /admin/config system settings [GVX-A-36]"

# PR Title
[GVX-A-36] api(admin): implement system config management endpoint
```

---

## Phase 7: Analytics, SOS & Security APIs

### GVX-A-37
```bash
# Branch
git checkout -b api/GVX-A-37-analytics-overview

# Commit
git commit -m "api(admin): implement GET /admin/analytics/overview KPI dashboard [GVX-A-37]"

# PR Title
[GVX-A-37] api(admin): implement analytics overview endpoint
```

### GVX-A-38
```bash
# Branch
git checkout -b api/GVX-A-38-trip-analytics

# Commit
git commit -m "api(admin): implement GET /admin/analytics/trips volume charts [GVX-A-38]"

# PR Title
[GVX-A-38] api(admin): implement trip analytics endpoint
```

### GVX-A-39
```bash
# Branch
git checkout -b api/GVX-A-39-driver-heatmap

# Commit
git commit -m "api(admin): implement GET /admin/analytics/drivers heatmap data [GVX-A-39]"

# PR Title
[GVX-A-39] api(admin): implement driver heatmap analytics endpoint
```

### GVX-A-40
```bash
# Branch
git checkout -b api/GVX-A-40-list-sos

# Commit
git commit -m "api(admin): implement GET /admin/sos active and resolved emergencies [GVX-A-40]"

# PR Title
[GVX-A-40] api(admin): implement list SOS emergencies endpoint
```

### GVX-A-41
```bash
# Branch
git checkout -b api/GVX-A-41-resolve-sos

# Commit
git commit -m "api(admin): implement PATCH /admin/sos/:id/resolve incident [GVX-A-41]"

# PR Title
[GVX-A-41] api(admin): implement resolve SOS incident endpoint
```

### GVX-A-42
```bash
# Branch
git checkout -b api/GVX-A-42-audit-logs

# Commit
git commit -m "api(admin): implement GET /admin/audit-logs admin action history [GVX-A-42]"

# PR Title
[GVX-A-42] api(admin): implement audit logs endpoint
```

### GVX-A-43
```bash
# Branch
git checkout -b api/GVX-A-43-rbac-role-assign

# Commit
git commit -m "api(admin): implement POST /admin/users/:id/role RBAC assignment [GVX-A-43]"

# PR Title
[GVX-A-43] api(admin): implement role assignment endpoint
```

---

## React/Next.js UI — Admin Web Portal

### GVX-A-44
```bash
# Branch
git checkout -b ui/GVX-A-44-nextjs-setup

# Commit
git commit -m "config(admin): initialize Next.js admin portal with theme and auth guards [GVX-A-44]"

# PR Title
[GVX-A-44] config(admin): initialize Next.js admin portal
```

### GVX-A-45
```bash
# Branch
git checkout -b ui/GVX-A-45-admin-login-screen

# Commit
git commit -m "ui(admin): build admin login screen with MFA TOTP input [GVX-A-45]"

# PR Title
[GVX-A-45] ui(admin): build admin login screen
```

### GVX-A-46
```bash
# Branch
git checkout -b ui/GVX-A-46-sidebar-layout

# Commit
git commit -m "ui(admin): build sidebar navigation and layout shell [GVX-A-46]"

# PR Title
[GVX-A-46] ui(admin): build sidebar layout and navigation
```

### GVX-A-47
```bash
# Branch
git checkout -b ui/GVX-A-47-dashboard-overview

# Commit
git commit -m "ui(admin): build dashboard overview with KPI cards [GVX-A-47]"

# PR Title
[GVX-A-47] ui(admin): build main dashboard overview
```

### GVX-A-48
```bash
# Branch
git checkout -b ui/GVX-A-48-user-management-table

# Commit
git commit -m "ui(admin): build user management table with search and suspend actions [GVX-A-48]"

# PR Title
[GVX-A-48] ui(admin): build user management screen
```

### GVX-A-49
```bash
# Branch
git checkout -b ui/GVX-A-49-driver-vetting-console

# Commit
git commit -m "ui(admin): build driver vetting console with document preview pane [GVX-A-49]"

# PR Title
[GVX-A-49] ui(admin): build driver vetting console
```

### GVX-A-50
```bash
# Branch
git checkout -b ui/GVX-A-50-trips-management-table

# Commit
git commit -m "ui(admin): build trips management table with status filters [GVX-A-50]"

# PR Title
[GVX-A-50] ui(admin): build trips management screen
```

### GVX-A-51
```bash
# Branch
git checkout -b ui/GVX-A-51-trip-detail-page

# Commit
git commit -m "ui(admin): build trip detail page with route map and payment summary [GVX-A-51]"

# PR Title
[GVX-A-51] ui(admin): build trip detail page
```

### GVX-A-52
```bash
# Branch
git checkout -b ui/GVX-A-52-complaints-inbox

# Commit
git commit -m "ui(admin): build complaints inbox with priority sort and ticket viewer [GVX-A-52]"

# PR Title
[GVX-A-52] ui(admin): build complaints inbox screen
```

### GVX-A-53
```bash
# Branch
git checkout -b ui/GVX-A-53-support-chat-thread

# Commit
git commit -m "ui(admin): build support chat thread view with live reply editor [GVX-A-53]"

# PR Title
[GVX-A-53] ui(admin): build support chat thread view
```

### GVX-A-54
```bash
# Branch
git checkout -b ui/GVX-A-54-finance-reports

# Commit
git commit -m "ui(admin): build finance reports screen with revenue line chart [GVX-A-54]"

# PR Title
[GVX-A-54] ui(admin): build finance reports screen
```

### GVX-A-55
```bash
# Branch
git checkout -b ui/GVX-A-55-payout-approval

# Commit
git commit -m "ui(admin): build payout approval screen with batch approve [GVX-A-55]"

# PR Title
[GVX-A-55] ui(admin): build payout approval screen
```

### GVX-A-56
```bash
# Branch
git checkout -b ui/GVX-A-56-coupons-management

# Commit
git commit -m "ui(admin): build coupons management screen with create and expire actions [GVX-A-56]"

# PR Title
[GVX-A-56] ui(admin): build coupons management screen
```

### GVX-A-57
```bash
# Branch
git checkout -b ui/GVX-A-57-tariff-management

# Commit
git commit -m "ui(admin): build tariff management screen with editable pricing table [GVX-A-57]"

# PR Title
[GVX-A-57] ui(admin): build tariff management screen
```

### GVX-A-58
```bash
# Branch
git checkout -b ui/GVX-A-58-surge-zone-map-editor

# Commit
git commit -m "ui(admin): build surge zone map editor with polygon drawing tool [GVX-A-58]"

# PR Title
[GVX-A-58] ui(admin): build surge zone map editor
```

### GVX-A-59
```bash
# Branch
git checkout -b ui/GVX-A-59-analytics-charts

# Commit
git commit -m "ui(admin): build analytics screen with trip volume chart and driver heatmap [GVX-A-59]"

# PR Title
[GVX-A-59] ui(admin): build analytics charts screen
```

### GVX-A-60
```bash
# Branch
git checkout -b ui/GVX-A-60-sos-emergency-center

# Commit
git commit -m "ui(admin): build SOS emergency center with live map and alerts [GVX-A-60]"

# PR Title
[GVX-A-60] ui(admin): build SOS emergency center
```

### GVX-A-61
```bash
# Branch
git checkout -b ui/GVX-A-61-audit-logs-screen

# Commit
git commit -m "ui(admin): build audit logs screen with filterable table [GVX-A-61]"

# PR Title
[GVX-A-61] ui(admin): build audit logs screen
```

### GVX-A-62
```bash
# Branch
git checkout -b ui/GVX-A-62-system-settings

# Commit
git commit -m "ui(admin): build system settings screen with key-value config editor [GVX-A-62]"

# PR Title
[GVX-A-62] ui(admin): build system settings screen
```

### GVX-A-63
```bash
# Branch
git checkout -b ui/GVX-A-63-dark-light-mode-toggle

# Commit
git commit -m "ui(admin): implement dark and light mode toggle in admin portal [GVX-A-63]"

# PR Title
[GVX-A-63] ui(admin): implement dark/light mode toggle
```

---

---

# 🟡 COMMON TASKS — All 3 Members

### GVX-C-01
```bash
# Branch
git checkout -b docs/GVX-C-01-srs-final-review

# Commit
git commit -m "docs(common): finalize and review SRS document [GVX-C-01]"

# PR Title
[GVX-C-01] docs(common): finalize SRS document
```

### GVX-C-02
```bash
# Branch
git checkout -b docs/GVX-C-02-er-diagram

# Commit
git commit -m "docs(common): finalize full database ER diagram for all 35 tables [GVX-C-02]"

# PR Title
[GVX-C-02] docs(common): finalize ER diagram
```

### GVX-C-03
```bash
# Branch
git checkout -b docs/GVX-C-03-system-architecture

# Commit
git commit -m "docs(common): define system architecture and microservices breakdown [GVX-C-03]"

# PR Title
[GVX-C-03] docs(common): define system architecture
```

### GVX-C-04
```bash
# Branch
git checkout -b docs/GVX-C-04-figma-ui-kit

# Commit
git commit -m "docs(common): complete Figma UI kit with colors, fonts, and components [GVX-C-04]"

# PR Title
[GVX-C-04] docs(common): complete Figma UI design system
```

### GVX-C-05
```bash
# Branch
git checkout -b docs/GVX-C-05-api-standards

# Commit
git commit -m "docs(common): define API naming, versioning, and error format standards [GVX-C-05]"

# PR Title
[GVX-C-05] docs(common): define API standards
```

### GVX-C-06
```bash
# Branch
git checkout -b config/GVX-C-06-github-setup

# Commit
git commit -m "config(ci): set up GitHub repo, branch protection, PR templates, labels [GVX-C-06]"

# PR Title
[GVX-C-06] config(ci): complete GitHub repository setup
```

### GVX-C-07
```bash
# Branch
git checkout -b config/GVX-C-07-coding-standards

# Commit
git commit -m "config(common): add .eslintrc, prettier config, and coding standards docs [GVX-C-07]"

# PR Title
[GVX-C-07] config(common): set up coding standards and linting
```

### GVX-C-08
```bash
# Branch
git checkout -b test/GVX-C-08-integration-test-plan

# Commit
git commit -m "test(common): write integration test plan with 30 key test cases [GVX-C-08]"

# PR Title
[GVX-C-08] test(common): write integration test plan
```

### GVX-C-09
```bash
# Branch
git checkout -b config/GVX-C-09-env-example

# Commit
git commit -m "config(common): create .env.example for all services [GVX-C-09]"

# PR Title
[GVX-C-09] config(common): create environment variables documentation
```

### GVX-C-10
```bash
# Branch
git checkout -b docs/GVX-C-10-final-documentation

# Commit
git commit -m "docs(common): write final README.md for all services [GVX-C-10]"

# PR Title
[GVX-C-10] docs(common): write final project documentation
```

### GVX-C-11
```bash
# Branch
git checkout -b docs/GVX-C-11-presentation-slides

# Commit
git commit -m "docs(common): create project presentation slides [GVX-C-11]"

# PR Title
[GVX-C-11] docs(common): create presentation slides
```

### GVX-C-12
```bash
# Branch
git checkout -b docs/GVX-C-12-demo-video

# Commit
git commit -m "docs(common): record full platform demo video walkthrough [GVX-C-12]"

# PR Title
[GVX-C-12] docs(common): record demo video walkthrough
```

---

## ⚡ Quick Git Cheatsheet (Paste This Somewhere Visible)

```bash
# ✅ Start a new task
git checkout main
git pull origin main
git checkout -b <type>/GVX-X-XX-<short-description>

# ✅ Save your work throughout the day
git add .
git commit -m "<type>(<scope>): <what you did> [GVX-X-XX]"

# ✅ Push your branch to GitHub
git push origin <your-branch-name>

# ✅ Before opening PR, sync with main
git fetch origin
git rebase origin/main

# ✅ Fix conflicts if any, then force push
git push origin <your-branch-name> --force-with-lease

# ✅ After PR is merged, clean up
git checkout main
git pull origin main
git branch -d <your-branch-name>
```

---

## 📋 Team Rules to Follow

1. **Never commit directly to `main`** — always use a branch
2. **One task = One branch = One PR** — keep it focused
3. **PR must be reviewed by at least 1 teammate** before merging
4. **Always include the Task ID** in the branch name, commit message, and PR title
5. **All commits must follow** `<type>(<scope>): <description> [GVX-X-XX]` format
6. **PR description must reference** the task: "Closes #GVX-X-XX" or "Resolves #GVX-X-XX"
