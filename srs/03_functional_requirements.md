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
