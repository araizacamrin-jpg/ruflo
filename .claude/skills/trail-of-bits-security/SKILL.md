---
name: trail-of-bits-security
description: Perform rigorous, Trail of Bits-style security audits on code. Use for comprehensive vulnerability assessments, threat modeling, smart contract audits, cryptographic review, and finding subtle logic bugs that automated scanners miss. Triggers on: "security audit", "pentest", "find vulnerabilities", "audit this code", "is this secure", "threat model".
---

# Trail of Bits Security Audit

A systematic, adversarial security review methodology modeled after professional security research.

## Audit Phases

### Phase 1: Threat Modeling

Before reading code, establish the threat model:

1. **Assets** — What is being protected? (user credentials, funds, PII, admin access)
2. **Adversaries** — Who attacks? (external users, malicious insiders, compromised dependencies)
3. **Attack surfaces** — All inputs the system accepts (HTTP, CLI args, files, env vars, IPC)
4. **Trust boundaries** — Where does trust change? (auth boundaries, privilege escalation points)

### Phase 2: Manual Code Review

Read the code with attacker eyes. Focus areas:

#### Input Validation (OWASP A03)
```
- All user-controlled inputs reach validation before use
- Reject unexpected characters at the boundary (allowlist > denylist)
- Check for path traversal: ../../../etc/passwd
- Check for SSRF: URLs that could reach internal services
- Check for XXE in XML parsers
```

#### Authentication & Authorization (OWASP A01, A07)
```
- Are session tokens cryptographically random (≥128 bits)?
- Are JWTs validated (signature, expiry, audience)?
- Is there a default-deny authorization model?
- Are authorization checks on EVERY protected route, not just the entry point?
- Can users access other users' resources by changing an ID?
```

#### Cryptography
```
- No custom crypto (use well-audited libraries)
- No MD5/SHA1 for security-sensitive hashing
- Passwords hashed with bcrypt/argon2/scrypt (not SHA256)
- IVs/nonces are random per-operation (never reused)
- Constant-time comparison for secrets (no timing oracles)
```

#### Injection (OWASP A03)
```
- SQL: parameterized queries, no string interpolation
- Command: no shell=True / exec() with user input
- Template injection: no user-controlled template strings
- LDAP/XPath injection at directory query points
```

#### Logic Bugs
```
- Integer overflow/underflow (especially in financial math)
- TOCTOU races (check-then-act on shared state)
- Off-by-one errors in bounds checks
- Incorrect error handling that leaks sensitive state
- Missing rate limiting on sensitive endpoints
```

#### Dependency Risk
```bash
# Check for known CVEs
npm audit --audit-level=high
# or
pip-audit
```

### Phase 3: Finding Documentation

For each finding, document:

```yaml
finding:
  id: TOB-<PROJ>-<NNN>
  title: "<Short descriptive title>"
  severity: critical | high | medium | low | informational
  category: "Authentication / Authorization / Injection / Crypto / Logic / DoS"
  
  description: |
    Precise description of the vulnerability. What is the flaw?
    
  impact: |
    What can an attacker do? Be concrete (e.g., "extract all user passwords",
    "drain the contract balance", "escalate to admin").
    
  location:
    file: "src/auth/login.ts"
    lines: "42-67"
    
  reproduction: |
    Step-by-step proof of concept.
    
  recommendation: |
    Specific, actionable fix. Include code snippet if helpful.
    
  references:
    - "CWE-89: SQL Injection"
    - "OWASP A03:2021"
```

### Phase 4: Verification

After finding issues, verify each one:
- Trace the data flow from source to sink
- Confirm the attack path is reachable in normal execution
- Test the PoC if safe to do so
- Mark findings as `confirmed` or `needs-verification`

## Severity Rubric

| Severity | Criteria |
|----------|----------|
| **Critical** | Direct loss of funds, full auth bypass, remote code execution |
| **High** | Privilege escalation, mass data exposure, significant business impact |
| **Medium** | Limited data exposure, requires user interaction, partial bypass |
| **Low** | Defense-in-depth improvement, informational leak, best practice gap |
| **Informational** | Code quality, documentation gap, no exploitable impact |

## Quick Audit Checklist

```
[ ] All user inputs validated at system boundary
[ ] Passwords hashed with bcrypt/argon2 (not SHA256)
[ ] No SQL string interpolation (parameterized queries)
[ ] No exec/spawn with user-controlled arguments
[ ] JWT validation: signature + expiry + audience
[ ] Authorization on every protected endpoint
[ ] No hardcoded secrets in source code
[ ] Dependencies free of known high/critical CVEs
[ ] Rate limiting on auth endpoints
[ ] Sensitive data not logged
[ ] CORS policy not set to wildcard *
[ ] HTTPS enforced (no HTTP fallback for credentials)
[ ] Error messages don't leak stack traces to users
```

## Automated Scanning

Run alongside manual review:

```bash
# Node.js / npm projects
npm audit --audit-level=high
npx semgrep --config=auto src/

# Python
pip-audit
bandit -r src/

# Project's built-in security scanner
npx claude-flow@v3alpha security scan --depth full
```

## Reporting

Structure the final report:
1. **Executive Summary** — Severity distribution, most critical findings
2. **Findings** — One section per finding (Phase 3 format)
3. **Recommendations** — Prioritized remediation roadmap
4. **Appendix** — Scope, methodology, tool versions
