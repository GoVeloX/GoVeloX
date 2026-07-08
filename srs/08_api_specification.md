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
