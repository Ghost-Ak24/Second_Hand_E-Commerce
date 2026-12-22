<div align="center">
  <img src="docs/banner.svg" alt="Revora — Give good things a second life" width="100%" />

  [![Live demo](https://img.shields.io/badge/Live%20demo-Revora-087F5B?style=for-the-badge)](https://revora-alpha-five.vercel.app)
  ![Status](https://img.shields.io/badge/Status-Active%20development-F59E0B?style=for-the-badge)

  ![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
  ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.5-6DB33F?logo=springboot&logoColor=white)
  ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
  ![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white)
  ![Gemini](https://img.shields.io/badge/Gemini-AI%20Search-4285F4?logo=googlegemini&logoColor=white)
  ![Docker](https://img.shields.io/badge/Docker-Backend-2496ED?logo=docker&logoColor=white)

  [Explore the app](https://revora-alpha-five.vercel.app) · [Architecture](docs/ARCHITECTURE.md) · [API reference](docs/API.md) · [Roadmap](docs/ROADMAP.md)
</div>

## Overview

Revora is a full-stack marketplace for discovering, buying and selling pre-owned products. It combines natural-language product discovery with a buyer–seller reservation workflow, addressing the challenge of selling unique inventory without accepting multiple competing purchases.

The project is under active development. The purchase workflow records requests and seller decisions; it does not process online payments.

## Engineering highlights

| Capability | Implementation |
|---|---|
| AI-assisted discovery | Gemini translates natural-language queries into MySQL SELECT statements; backend validation, model fallback and conventional title search provide guardrails and resilience. |
| Concurrent purchase handling | Transactional reservation with pessimistic product-row locking prevents competing purchase requests from both reserving the same available item. |
| Order lifecycle | Seller acceptance marks a reserved item sold; rejection releases it back to the marketplace. |
| Authentication | Stateless JWT authentication, BCrypt password hashing, USER/ADMIN roles and seller ownership checks. |
| Media | Cloudinary uploads; image URLs persisted in MySQL, up to five per listing. |
| API design | REST controllers, DTO validation, service/repository separation, pagination and centralized exception handling. |

## Features

- Browse listings by category, search and view product details.
- Register, log in, publish listings and manage owned products through the API.
- Save products to a wishlist and submit purchase requests.
- View buying and selling orders; accept or reject incoming requests.
- Review accepted orders as the buyer, with duplicate-review checks.
- Create categories with administrator authorization.

## Architecture

```mermaid
flowchart LR
    U[Browser] --> F[React / Vite]
    F -->|REST / JWT| B[Spring Boot]
    B --> S[Service layer]
    S --> R[JPA repositories]
    R --> D[(MySQL)]
    S --> G[Gemini API]
    S --> C[Cloudinary]
```

### Purchase lifecycle

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE
    AVAILABLE --> RESERVED: Buyer requests purchase
    RESERVED --> SOLD: Seller accepts
    RESERVED --> AVAILABLE: Seller rejects
```

The order starts as `PENDING` and becomes `ACCEPTED` or `REJECTED`. See [architecture notes](docs/ARCHITECTURE.md) for implementation details and limitations.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, React Router 7, Vite 7, Tailwind CSS 4, Lucide |
| Backend | Java 17, Spring Boot 3.5.5, Maven, Spring Security, JJWT |
| Persistence | MySQL, Spring Data JPA, Hibernate |
| AI | Google Gemini REST API via Spring RestClient |
| Media / deployment | Cloudinary, Docker, Vercel frontend |

## Run locally

Prerequisites: Java 17+, Maven, MySQL, Node.js 22.12+ (or a supported newer LTS), npm and Cloudinary credentials. Gemini credentials enable AI search.

```bash
git clone https://github.com/Ghost-Ak24/Second_Hand_E-Commerce.git
cd Second_Hand_E-Commerce
```

Create the database in MySQL:

```sql
CREATE DATABASE second_hand_marketplace;
```

Set the environment variables listed in [Backend/.env.example](Backend/.env.example) in your shell or IDE run configuration. Spring Boot does not automatically load this example file. Use your own credentials and a strong random JWT secret.

```bash
cd Backend
mvn spring-boot:run
```

After tables exist, import `Backend/database/seed.sql` using your MySQL client.

In a separate terminal from the repository root:

```bash
cd Frontend
npm ci
npm run dev
```

Open http://localhost:5173. The frontend defaults to `http://localhost:8080/api`; copy `Frontend/.env.example` to `Frontend/.env` to override it.

## Repository layout

```text
Backend/                 Spring Boot application
  database/              Category seed SQL
  src/main/java/com/marketplace/
    controller/          REST endpoints
    service/             Business logic and AI search
    repository/          Data access
    entity/              Persistence models
    dto/                 Request/response contracts
    security/            JWT and access control
    exception/           Error handling
Frontend/                React application
  src/pages/             Marketplace screens
  src/components/        Shared UI
  src/context/           Authentication state
  src/lib/               API client
docs/                    Architecture, API and roadmap
```

## Project status

Core marketplace flows are implemented in source. Automated integration tests, AI query hardening and production security improvements are recommended next steps. See the [roadmap](docs/ROADMAP.md) and [security notes](SECURITY.md).

## Author

**Aditya Kapoor** · [GitHub @Ghost-Ak24](https://github.com/Ghost-Ak24)

Built as an evolving full-stack engineering project focused on marketplace workflows, backend consistency and AI-assisted discovery.
