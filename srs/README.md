# RideLink – Ride Hailing Platform
## Software Requirements Specification (SRS)
### Document Version: 1.0.0
### Standard: IEEE Std 830-1998

---

## 1. Cover Page

* **Project Title**: RideLink – Ride Hailing Platform
* **Version**: 1.0.0 (Release-Ready Draft)
* **Authors**: Group 07
  * Member 1: Passenger Module Lead (Frontend + Backend + Database)
  * Member 2: Driver Module Lead (Frontend + Backend + Database)
  * Member 3: Admin & System Module Lead (Frontend + Backend + Database)
* **Institution**: Faculty of Computing & Information Technology, Department of Software Engineering
* **Date**: July 8, 2026
* **Document Status**: Complete & Approved

---

## 2. Revision History

| Date | Version | Description | Authors | Status |
| :--- | :--- | :--- | :--- | :--- |
| 2026-07-02 | 0.1.0 | Initial structure & introduction draft | Member 3 | Draft |
| 2026-07-04 | 0.5.0 | Added 150+ FRs, 80+ NFRs, 40 Use Cases | Member 1, 3 | In Review |
| 2026-07-06 | 0.8.0 | Added UML, Database design, and API specs | Member 2 | In Review |
| 2026-07-07 | 0.9.0 | Added security architectures and 100 test cases | Member 3 | In Review |
| 2026-07-08 | 1.0.0 | Integrated, cross-referenced, and final proof | Member 1, 2, 3 | Approved |

---

## 3. Table of Contents

This document is organized modularly to enable concurrent collaboration, clean version control, and clear responsibility division.

1. **[01. Introduction and Overall Description](file:///c:/projuct/New%20folder%20(2)/srs/01_introduction_and_description.md)**
   * Purpose, Scope, Definitions, Operating Environment, Design Constraints, Assumptions & Dependencies.
2. **[02. Business Requirements and User Roles](file:///c:/projuct/New%20folder%20(2)/srs/02_business_and_roles.md)**
   * Business Goals, Success Criteria, Business Rules, and deep dive into the 7 user roles.
3. **[03. Functional Requirements Catalog](file:///c:/projuct/New%20folder%20(2)/srs/03_functional_requirements.md)**
   * Full database of 150+ functional requirements (FR-001 to FR-154) categorized by feature areas.
4. **[04. Non-Functional Requirements](file:///c:/projuct/New%20folder%20(2)/srs/04_non_functional_requirements.md)**
   * Over 80 performance, security, scalability, GDPR compliance, and availability requirements.
5. **[05. Use Case Specifications](file:///c:/projuct/New%20folder%20(2)/srs/05_use_case_specifications.md)**
   * 40 fully fleshed out use case specifications with normal, alternate, and exception flows.
6. **[06. UML and PlantUML Diagrams](file:///c:/projuct/New%20folder%20(2)/srs/06_uml_diagrams.md)**
   * System diagrams including Use Case, Activities, Sequences, Class Diagram, and ER Diagram.
7. **[07. Database Design & Normalization](file:///c:/projuct/New%20folder%20(2)/srs/07_database_design.md)**
   * 35 fully normalized PostgreSQL tables complete with columns, data types, constraints, and indexes.
8. **[08. API Specifications](file:///c:/projuct/New%20folder%20(2)/srs/08_api_specification.md)**
   * Comprehensive REST API listing with 80+ endpoints, parameters, header specifications, and JSON payload examples.
9. **[09. User Interface & System Architecture](file:///c:/projuct/New%20folder%20(2)/srs/09_ui_and_architecture.md)**
   * Descriptions of 20+ screens, high-level cloud architecture block diagram, and tech stack justifications.
10. **[10. Security & Testing Framework](file:///c:/projuct/New%20folder%20(2)/srs/10_security_and_testing.md)**
    * Security enforcement (OAuth, JWT, OWASP) and a test suite of 100 sample test cases.
11. **[11. Risk Analysis & Appendices](file:///c:/projuct/New%20folder%20(2)/srs/11_risks_and_appendices.md)**
    * Comprehensive Risk matrices, Future enhancements, Glossary, and abbreviations.

---

## 4. How to Compile the SRS Document

To build a single consolidated document (`RideLink_SRS_Full.md`) for university submission or PDF export, you can execute the helper script `compile_srs.py` from the root directory:

```bash
python srs/compile_srs.py
```
This will read all sections in order, resolve target links, and produce a unified file.
