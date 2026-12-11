# CamaroDiag Knowledge

Public distribution repository for encrypted automotive reference knowledge used by CamaroDiag AI on Android, Windows and Linux.

**Public repository does not mean public plaintext data.** Only encrypted, signed knowledge packages are intended for distribution. No plaintext corpus, user diagnostic exports, VINs, credentials, signing private keys or content decryption keys may be committed, including in history, issues, pull requests, logs or release assets.

## Status

Initial repository setup. No encrypted release, production key or client synchronization is active yet. The initial reference corpus exists separately in the application development repository and is not copied here in plaintext.

## Intended security model

- UTF-8 structured corpus; Zstandard compression before encryption.
- AES-256-GCM authenticated encryption with fresh content key per release and unique nonce.
- Ed25519 signature over the exact manifest bytes; SHA-256 integrity of encrypted assets.
- Trusted signing public key pinned in CamaroDiag clients, never trusted merely because it appears in a downloaded manifest.
- Firebase account/license checks for future authenticated key delivery; no embedded permanent decryption key or GitHub administrator token.
- Encrypted local storage and platform-protected keys, with last-known-good rollback protection and offline operation within defined entitlement policy.

The key service and clients are not yet implemented. Encryption protects against unauthorized readers of the public repository, not against all extraction by an authorized user running a local client.

## Rights and contributions

No open-source license is granted for the proprietary knowledge corpus. Rights of underlying sources, factual information, applicable law and GitHub's terms remain unaffected. A definitive custom license requires legal review. Do not submit confidential material in public issues or PRs. Contributions must use a separate reviewed intake process before encryption and publication.

Application project: https://github.com/Hellorheaven/CamaroDiag
