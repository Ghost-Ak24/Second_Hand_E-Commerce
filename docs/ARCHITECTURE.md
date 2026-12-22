# Architecture

Revora uses a React SPA and a layered Spring Boot monolith backed by MySQL. Gemini and Cloudinary are external services, not independent application microservices.

## Request flow

```mermaid
flowchart TD
  UI[React pages] --> API[Fetch API client]
  API --> JWT[Spring Security / JWT filter]
  JWT --> C[REST controllers]
  C --> S[Services / DTO mapping]
  S --> R[Spring Data repositories]
  R --> DB[(MySQL)]
  S --> AI[SemanticSearchService / Gemini]
  S --> IMG[ImageService / Cloudinary]
```

## Conceptual data model

```mermaid
erDiagram
  USER ||--o{ PRODUCT : sells
  CATEGORY ||--o{ PRODUCT : classifies
  PRODUCT ||--o{ PRODUCT_IMAGE : contains
  USER ||--o{ ORDER : buys
  PRODUCT ||--o{ ORDER : receives
  ORDER ||--o| REVIEW : reviewed_by_buyer
  USER ||--o{ REVIEW : writes
  USER ||--o{ WISHLIST : saves
  PRODUCT ||--o{ WISHLIST : saved_in
```

This is a conceptual entity diagram, not a complete SQL schema.

## Purchase consistency

`OrderService.purchase` starts a transaction and obtains the product through `findByIdForUpdate`. It rejects self-purchases and non-available products, records the price on a pending order and changes the product to RESERVED. Seller decisions are transactional and check ownership, order state and product state. Accept changes the order to ACCEPTED and product to SOLD; reject changes the order to REJECTED and product to AVAILABLE. Concurrency tests should cover competing buyers and simultaneous seller decisions; the latter should be reviewed for stale order state after acquiring the product lock.

## AI-assisted search

```mermaid
flowchart TD
  Q[Search text and optional category] --> G[Gemini model candidates]
  G --> P[Parse JSON SQL]
  P --> V{Pass string validation?}
  V -->|Yes| E[Execute native query with result cap 100]
  E --> N{Nonempty results?}
  N -->|Yes| PG[Map and paginate]
  N -->|No| F[Repository title search]
  V -->|No| F
  G -->|Unavailable| F
```

`SemanticSearchService` uses RestClient, model discovery and fallback candidates. It requests a product-only SELECT, checks SQL text for disallowed patterns, applies an optional category parameter and caps results. `ProductService` falls back on empty results or errors and clamps page size to 1–50. This is LLM-to-SQL, not vector embedding or RAG. String checks are not a complete SQL security boundary; prefer structured filter generation, parameterized queries and least-privilege database access before production.

## Security and deployment

JWTs are attached by the frontend API client from local storage. Spring Security uses stateless sessions and BCrypt; category creation requires ADMIN and service methods check ownership. The Dockerfile builds the backend with Maven and Java 17. The configured CORS origins include the Vercel frontend and local development ports. See [security notes](../SECURITY.md) for open hardening work.
