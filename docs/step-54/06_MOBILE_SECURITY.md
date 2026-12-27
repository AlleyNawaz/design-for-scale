# Step 54 Mobile Security

## Coverage

The security module covers threat modeling, sandboxing, Keychain and Keystore, biometrics as local unlock, token storage, TLS, certificate pinning trade-offs, deep-link validation, log and clipboard leaks, screenshots, rooted or jailbroken devices, reverse engineering risk, privacy permissions, dependency review, and authorized testing.

## Defensive boundary

The course never asks a learner to steal credentials or inspect a device they do not own or have permission to test. Biometrics unlock a local key. The server still authorizes a transfer.

## Laboratory

The secure storage explorer marks a secret in preferences or a plain file as unsafe. Keychain and Keystore are the teaching vaults. The laboratory does not read a real device store.
