# Contributing

This repository is an actively developed portfolio project. Suggestions and focused bug reports are welcome, subject to maintainer review.

1. Read the [README](README.md) and [architecture notes](docs/ARCHITECTURE.md).
2. Create a focused branch and keep changes scoped.
3. Run `mvn verify` in `Backend` and `npm ci && npm run build` in `Frontend`.
4. Describe behavior changes, manual verification and any configuration requirements in the pull request.
5. Never commit secrets, generated build outputs or real user data.

For security-sensitive reports, follow [SECURITY.md](SECURITY.md).
