# Security

Revora is an actively developed portfolio project, not a security-audited production service.

## Reporting

Please contact the maintainer privately through a contact method listed on the [GitHub profile](https://github.com/Ghost-Ak24). Do not post credentials, personal data or exploit details in public issues. No response-time commitment is made.

## Configuration

Keep database credentials, JWT secrets, Gemini keys and Cloudinary credentials outside version control. Use a strong random JWT secret, HTTPS in deployment and least-privilege database accounts. Rotate any exposed credentials.

## Hardening priorities

- Replace LLM-generated SQL execution with structured filters and parameterized queries; current string validation is not sufficient for a production security boundary.
- Protect image uploads with authentication, content validation and quotas/rate limits.
- Review token storage and XSS exposure, error-message disclosure and reservation concurrency.
- Add security regression tests and dependency scanning.
