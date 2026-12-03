# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.0.x   | Yes       |

## Security & Privacy Model

- **100% Local Execution**: `tokenguard-mcp` runs locally with zero external npm dependencies, zero telemetry, and zero outbound requests during AST compression, secret scanning, and token budgeting.
- **Built-in Secret Guard**: Detects and redacts credentials before context reaches external LLM providers and supports SARIF 2.1.0 output for CI pipelines.

## Reporting a Vulnerability

Please report security vulnerabilities privately via GitHub Security Advisories:

https://github.com/augustfu-droid/tokenguard-mcp/security/advisories/new

Please do not open public GitHub issues for undisclosed vulnerabilities. We aim to acknowledge reports within 48 hours.
