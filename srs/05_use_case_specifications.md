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
