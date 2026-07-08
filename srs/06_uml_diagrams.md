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
