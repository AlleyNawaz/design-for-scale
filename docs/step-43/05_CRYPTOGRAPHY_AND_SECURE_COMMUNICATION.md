# 05 Cryptography and Secure Communication

Date: 2026-12-27

## Existing coverage reused

`CYB-03` and `CYB-04` teach symmetric and asymmetric encryption, hashing, password KDFs, signatures, PKI, and TLS 1.3. `LES-115` remains the structured cryptography lesson. Step 14 project 07 checks Ed25519 signatures. Project 08 checks certificate metadata. `sec-0006`, `sec-0007`, and `sec-0003` remain.

## Step 43 additions

The cryptography lab explains when to hash, encrypt, store a password hash, or sign. It states that these notes are not production cryptography and that learners must use established libraries.

The same lab reuses the certificate checker for hostname, expiry, trust, and revocation.

TLS handshake detail and key rotation stay in `LES-115` and the Step 14 crypto labs. The Security route points to those materials rather than implementing a second TLS simulator.

`sec-0030` covers hashing, encryption, and password storage.

## Limits

The lab does not compute real hashes, encrypt learner data, or perform a live TLS handshake. That is intentional. The page labels the limit and sets `productionCrypto` to false. No custom production cryptographic mechanism was added.
