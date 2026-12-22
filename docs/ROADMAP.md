# Development roadmap

## Implemented in source
- [x] Authentication and role-based category administration
- [x] Listings, category filtering, pagination and wishlist
- [x] Gemini-assisted search with conventional fallback
- [x] Cloudinary image upload
- [x] Transactional reservation and seller accept/reject workflow
- [x] Buyer reviews for accepted orders
- [x] Docker backend build configuration

## Suggested next milestones (not commitments)
- [ ] Replace generated SQL execution with structured, validated search filters.
- [ ] Require authentication and enforce file size/type and rate limits on uploads.
- [ ] Add integration tests for competing buyers and seller decisions.
- [ ] Add reservation expiry/cancellation and clarify deletion rules for reserved items.
- [ ] Add database migrations and API contract documentation (OpenAPI).
- [ ] Add end-to-end tests, observability and deployment checks.
- [ ] Consider messaging, moderation and payment integration after core flows are stable.

These are proposed improvements, not claims about features already delivered.
