# Section 9: Non-Functional Requirements

This section details the **85 Non-Functional Requirements (NFRs)** governing the quality constraints, regulatory alignments, and engineering criteria of the RideLink platform.

---

## 1. Performance Requirements
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-001** | API Response Latency | 95% of API requests must return response payloads in under 200ms under nominal loads. | High |
| **NFR-002** | Geospatial Search Latency | Radius queries for nearby drivers must complete in under 150ms for search areas up to 5km. | High |
| **NFR-003** | WebSocket Connection Latency | Real-time WebSocket connection handshakes must establish in less than 500ms over 4G networks. | High |
| **NFR-004** | Route Calculation Speed | Route rendering calculations from pickup to drop-off must take under 1.2 seconds. | High |
| **NFR-005** | UI Frame Rate | Mobile apps must render at a minimum of 60 frames per second (FPS) to ensure smooth scrolls. | Medium |
| **NFR-006** | Cold Boot App Speed | The mobile application must launch and display the home map view in under 3.0 seconds on standard devices. | Medium |
| **NFR-007** | Database Transaction Speed | Database write/read locks on wallets must execute in less than 50ms. | High |
| **NFR-008** | Image Compression Speed | Profile photo compression and upload must take under 2 seconds on a standard 3G connection. | Low |
| **NFR-009** | SMS OTP Delivery Speed | Twilio gateway dispatch must deliver OTPs to the carrier network in under 5 seconds. | High |
| **NFR-010** | Token Verification Latency | JWT validation checks for each inbound request must complete in under 5ms. | High |

---

## 2. Security & Privacy Requirements
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-011** | TLS Transport Security | All communications in transit must enforce TLS 1.3 encryption protocols. | High |
| **NFR-012** | Database Cryptography | User credentials, passwords, and sensitive keys must be hashed using bcrypt (cost factor 12) or Argon2id. | High |
| **NFR-013** | Payment Vault Security | Credit card data must not be stored in cleartext locally; tokenized Stripe elements must be used. | High |
| **NFR-014** | Role-Based Access Control | Platform web dashboards must enforce strict RBAC permissions to segregate finance/support access. | High |
| **NFR-015** | Token Expiration Rules | Session JWT access tokens must expire in 15 minutes, requiring refresh token rotation (RTR) checks. | High |
| **NFR-016** | Account Lockout Policy | Accounts must block login attempts for 30 minutes after 5 consecutive failed login entries. | Medium |
| **NFR-017** | Data Encryption at Rest | Database storage disks must encrypt all data partitions using AES-256 standard. | High |
| **NFR-018** | MFA Enforcement | All administrative web logins must enforce mandatory SMS/App TOTP multi-factor verification. | High |
| **NFR-019** | OWASP Compliance | Codebases must undergo weekly static analysis scans verifying clean status against the OWASP Top 10 list. | High |
| **NFR-020** | SQL Injection Mitigation | All database operations must enforce parameterized queries through standard TypeORM/Sequelize. | High |

---

## 3. Reliability & Availability Requirements
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-021** | System Core Availability | The core matching and booking system must guarantee 99.99% monthly service uptime. | High |
| **NFR-022** | MTTR (Mean Time to Repair) | The system operations team must achieve a mean recovery time of under 15 minutes during outages. | High |
| **NFR-023** | Network Partition Grace | Client apps must queue tracking packets locally and retry uploads when connections are restored. | High |
| **NFR-024** | Payment Gateway Fallback | System must support hot-failovers to secondary gateways if the primary payment API goes offline. | Medium |
| **NFR-025** | DB Replication Lag | Read-replica database sync lag must not exceed 2 seconds from the primary write database. | High |
| **NFR-026** | Error Rate Limits | API endpoints must maintain an error response rate (HTTP 5xx) of under 0.05% of all calls. | High |
| **NFR-027** | Notification Resiliency | Send notifications via fallback SMS channels if APNS/FCM pushes timeout after 10s. | Medium |
| **NFR-028** | Memory Leak Mitigations | Node.js processes must auto-restart via PM2 if heap memory allocation exceeds 1.5GB. | Medium |
| **NFR-029** | Graceful Degradation | Disable non-essential UI features (e.g. driver avatar graphics) if connection speed is <100kbps. | Medium |
| **NFR-030** | Geolocation Error Tolerance| The system matching engine must tolerate GPS inaccuracy drifts up to 15 meters without path breakages. | High |

---

## 4. Scalability & Elasticity
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-031** | Max Concurrent Users | System backend must scale to support 100,000 active concurrent WebSocket connection points. | High |
| **NFR-032** | Autoscaling Rules | Compute instances (ECS/Kubernetes pods) must scale up within 2 minutes of average CPU load exceeding 70%.| High |
| **NFR-033** | Concurrent Match Handlings | The matching engine service must manage up to 5,000 driver match operations per minute. | High |
| **NFR-034** | Database Write Scalability | The database cluster must handle 10,000 write operations per second under peak surge loads. | High |
| **NFR-035** | CDN Asset Delivery | Static UI media assets must be served through AWS CloudFront to reduce geographic latency. | Low |
| **NFR-036** | Redis Throughput | Redis caching nodes must sustain up to 100,000 operations per second for live coordinate lookups. | High |
| **NFR-037** | Message Queue Buffers | RabbitMQ/Kafka brokers must sustain spikes of 20,000 notification events/sec without drop loss. | Medium |
| **NFR-038** | Microservice Separation | Real-time tracking services must deploy as distinct Docker containers from billing routines. | Medium |
| **NFR-039** | Connection Pooling | Backend DB connection pools must dynamically adjust from 50 to 500 connections based on traffic. | High |
| **NFR-040** | Geohash Sharding | Spatial database queries must be sharded across regional boundaries to split read loads. | Medium |

---

## 5. Maintainability & Portability
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-041** | API Versioning Controls | Outbound APIs must use standard version paths (e.g. `/v1/`, `/v2/`) to avoid breaking client apps. | High |
| **NFR-042** | Dockerized Environments | Complete environment stacks must be bootable locally via `docker-compose` commands. | High |
| **NFR-043** | Code Test Coverage | Unit test runs must assert a minimum of 80% code coverage across all backend services. | Medium |
| **NFR-044** | Continuous Integration | CI code pipelines must build and run testing procedures in under 10 minutes on git push events. | Medium |
| **NFR-045** | Zero-Downtime Deployments| System deployments must leverage Blue-Green/Canary strategies via Kubernetes rollouts. | High |
| **NFR-046** | Documentation Updates | Swagger/OpenAPI documentation must be generated directly from backend code structures. | Medium |
| **NFR-047** | Static Lint Checking | ESLint and Prettier rules must be enforced as pre-commit hooks to maintain standard styles. | Low |
| **NFR-048** | Database Migration Scripts| All database schema changes must be driven by versioned, reversible migration code files. | High |
| **NFR-049** | Independent UI Layer | Business logic and presentation layers must be separated using Flutter BLoC or Provider pattern. | Medium |
| **NFR-050** | Microservice Autonomy | System microservices must share zero database tables directly; communication via gRPC or Kafka. | High |

---

## 6. Usability & Accessibility
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-051** | Single-Tap SOS Access | The SOS emergency button must remain accessible on active screens within 1 tap. | High |
| **NFR-052** | Screen Contrast Standards | Applications must comply with WCAG 2.1 AA screen contrast guidelines for readability in daylight. | High |
| **NFR-053** | Text Scaling Compatibility| Client UI layouts must support OS text-size scaling up to 150% without clipping labels. | Medium |
| **NFR-054** | Screen Reader Support | Implement semantic alt-labels for image UI nodes to support VoiceOver and TalkBack tools. | Medium |
| **NFR-055** | Left/Right-Hand Toggle | Driver app must support reversing navigation HUD items to accommodate left/right-hand dashboard mounts. | Low |
| **NFR-056** | Clear Cancellation Flow | Ride cancellation must require no more than 3 screen interactions from the user. | Medium |
| **NFR-057** | Error Explanation Dialogs| System validations must return helpful error messages (e.g. "Expired Card", not "Error 4002"). | High |
| **NFR-058** | Keyboard Entry Layouts | Number entry prompts (for phone/card inputs) must automatically trigger the numeric keypad. | Medium |
| **NFR-059** | Colorblind Accessibility| Avoid using only red/green colors to indicate active states (e.g. online vs offline modes). | Medium |
| **NFR-060** | Multilingual Toggle | Language updates must occur instantly across all app screens without needing app restarts. | Medium |

---

## 7. Data Privacy (GDPR Compliance)
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-061** | Consent Management | Passengers must explicitly accept terms and location sharing before usage starts. | High |
| **NFR-062** | Right to Be Forgotten | Admin portals must provide a tool to delete/anonymize user accounts and PII within 30 days of request. | High |
| **NFR-063** | Data Portability | Passengers must be able to export a CSV of their trip histories and profile details. | Medium |
| **NFR-064** | Coordinate Anonymization| Historical trip coordinate logs must be snapped to nearest main streets to protect user homes. | Medium |
| **NFR-065** | Data Minimization | Keep chat logs and VoIP records for a maximum of 30 days unless flagged for active legal disputes. | High |

---

## 8. Backup & Disaster Recovery
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-066** | Database Backup Schedule | Run automated incremental database backups hourly, and full encrypted snapshots daily. | High |
| **NFR-067** | Offsite Backup Archival | Push daily database snapshots to AWS S3 Glacier with multi-region replication enabled. | High |
| **NFR-068** | RPO (Recovery Point Obj) | Disaster event scenarios must restrict data loss thresholds to less than 1 hour of writes. | High |
| **NFR-069** | RTO (Recovery Time Obj) | Complete platform system restore to a fallback AWS region must take less than 2 hours. | High |
| **NFR-070** | DR Dry Run Audits | Test database recovery and infrastructure restoration routines every 6 months. | Medium |

---

## 9. Logging & Monitoring Controls
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-071** | Centralized Log Storage | Route all container and server logs to elastic search pipelines (ELK stack / AWS OpenSearch). | High |
| **NFR-072** | Real-time Error Alerts | Trigger Slack/PagerDuty messages for critical exceptions (e.g., payment gateway failure). | High |
| **NFR-073** | User Session Auditing | Log all administrative actions with IP, timestamp, user ID, and resource affected parameters. | High |
| **NFR-074** | Telemetry Metrics | Monitor service health (CPU, memory, disk I/O, network) using Prometheus scrape points. | Medium |
| **NFR-075** | API Load Visualizers | Plot API performance graphs and database connection counts on Grafana dashboards. | Medium |

---

## 10. Regulatory Compliance & Environmental Standards
| ID | Requirement Name | Metric / Target | Priority |
| :--- | :--- | :--- | :--- |
| **NFR-076** | PCI-DSS Compliance | Integrate tokenized card entries directly with Stripe; do not process card data on app servers. | High |
| **NFR-077** | Local Transport Audits | Export vehicle licensing tables in Excel format monthly to comply with local transport authority rules. | High |
| **NFR-078** | App Store Size Limits | Limit client-side application download payloads (over cellular data) to less than 60 megabytes. | Medium |
| **NFR-079** | Low Carbon Footprint | Program cloud server autoscaling routines to shut down unused dev/staging instances overnight. | Low |
| **NFR-080** | Accessibility Audits | Audit mobile application builds using Google Lighthouse and Android Accessibility tools. | Medium |
| **NFR-081** | Phone Screen Lock Prev | Keep device screens awake automatically during active trips to assist navigation. | High |
| **NFR-082** | Local Timezone Handling | Format dates/times using the client device's local timezone (e.g. Asia/Colombo). | High |
| **NFR-083** | Safe Mode Battery Save | Automatically decrease GPS frequency to once every 15s if the device battery falls under 15%. | Medium |
| **NFR-084** | CSRF Vulnerability Prev | Web admin dashboards must set double-submit cookies to block Cross-Site Request Forgery. | High |
| **NFR-085** | Secure Storage APIs | Save app tokens locally using Flutter Secure Storage (Keychain on iOS, Keystore on Android). | High |
