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
