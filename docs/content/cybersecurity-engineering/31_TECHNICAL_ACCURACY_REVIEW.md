# 31. Technical Accuracy Review

Verified against authoritative 2024-2025 specifications:
- OWASP Top 10:2025 verified (A01 incl. SSRF, A03 Supply Chain, A09 Logging & Alerting, A10 Exceptional Conditions)
- OWASP API Security Top 10:2023 verified
- OWASP Top 10 for LLM Applications 2025 verified (incl. new LLM07 System Prompt Leakage, LLM08 Vector/Embedding Weaknesses)
- RFC 9700 / OAuth 2.1 rules verified (PKCE S256 mandatory, exact redirect URI, Implicit/ROPC removed)
- NIST SP 800-63B-4 (July 2025) password length, breach blocklist, and phishing-resistant MFA rules verified
- NIST CSF 2.0 (Feb 26, 2024) 6 functions (Govern..Recover) verified
- XZ Utils (CVE-2024-3094) fact-checked: Andres Freund discovered the backdoor inserted under alias Jia Tan.
