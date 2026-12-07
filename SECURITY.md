# Security Policy

We take the security and integrity of TipoHiZ very seriously. If you have found a vulnerability, please report it ASAP so we can quickly remediate the issue.

Production is pinned to **`next@16.4.5`** (and `eslint-config-next@16.4.5`) so the app sits outside the November 2026 Next.js GHSA ranges. Do not revert `next` below 16.4.5 without re-checking those advisories.

### Reporting a Vulnerability

For vulnerabilities that impact the confidentiality, integrity, and availability of TipoHiZ, please send your disclosure via [email](jdomeh77@gmail.com). Do **not** use the in-app Feedback form (`POST /api/feedback`); that path emails a product inbox via Resend, is rate-limited, and is fail-closed when mail env is missing. For non-security related platform bugs, follow the bug submission [guidelines](https://github.com/jhohannesk/tipohiz#bug-report-or-feature-request) or that form. Include as much detail as possible to ensure reproducibility. At a minimum, vulnerability disclosures should include:

-  Vulnerability Description
-  Proof of Concept
-  Impact
-  Screenshots or Proof

### Submission Guidelines

Do not engage in activities that might cause a denial of service condition, create significant strains on critical resources, or negatively impact users of the site outside of test accounts.
