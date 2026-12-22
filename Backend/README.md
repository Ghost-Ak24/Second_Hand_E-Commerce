# Revora backend

Java 17 / Spring Boot 3.5.5 REST API with MySQL, JWT authentication, Cloudinary uploads and Gemini-assisted product search. See the [root README](../README.md) for setup, [API reference](../docs/API.md) for routes and [architecture](../docs/ARCHITECTURE.md) for purchase consistency and AI search.

Set the environment variables in [.env.example](.env.example) in your shell or IDE, create the MySQL database, run `mvn spring-boot:run`, then import `database/seed.sql` after tables exist. Run `mvn verify` for build verification.

Orders use PENDING, ACCEPTED and REJECTED states. Products use AVAILABLE, RESERVED and SOLD. Seller decisions replace the older order-completion flow.
