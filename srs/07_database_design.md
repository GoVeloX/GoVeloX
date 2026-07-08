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
