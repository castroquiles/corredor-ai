# Architecture

## Now (milestone 1)

Browser -> Next.js (static screens, two API routes) -> optional model provider

- Catalog: typed records in the repository, reviewed through pull requests.
- Profile and saved items: browser storage only. No accounts, no server database.
- Assistant: deterministic retrieval, then optional grounded generation. Falls back to guided mode on any provider failure.
- Safety: input limits, per-instance rate limit, no question text in logs, security headers.
- Low bandwidth: no raster images, self-hosted fonts, simplified vector map.

## Production target (milestones 2 and 3)

- Hosting: a managed container platform with at least two instances, health-check restarts and HTTPS.
- Data: managed PostgreSQL with daily backups, point-in-time recovery and a tested restore.
- Identity: a managed OpenID Connect provider with roles for Beneficiary, editor and admin.
- Editorial: a review queue so no record is published without a person approving it.
- Observability: external uptime monitor, error tracking, latency and error-rate alerts.
- Integration: share the model gateway with Glápagos once its backend has a persistent production deployment.

## Not yet covered

Legal review for regional data protection laws (for example Brazil's LGPD, Canada's PIPEDA, Colombia's Law 1581 and Mexico's federal personal data law). Portuguese and French. Content security policy. Accessibility audit with assistive technology.
