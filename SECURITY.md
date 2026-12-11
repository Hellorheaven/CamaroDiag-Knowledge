# Security and privacy

Only public operational documentation, reviewed publication tooling and encrypted release assets belong here. No plaintext automotive corpus or secrets, even in a draft release or public PR. Git history, caches, forks and downloaded copies cannot be reliably recalled.

The publication key (Ed25519) and per-release 256-bit content keys are distinct. Generate/store them outside every public Git checkout. Never put them into GitHub Actions logs, artifacts or client binaries. Do not send content keys through GitHub. The future authenticated entitlement service will deliver the permitted content key over TLS to authorized clients and must recheck account/license state. Platform key storage protects cached keys, not against an authorized user's full control over a device.

Before accepting a release: independently review rights and content; validate the original corpus outside the public repository; verify manifest signature with a pinned trust key before parsing; check encrypted artifact size, SHA-256, monotonic release sequence and AEAD tag; bound decompression; validate schema before transactional import. Keep last verified base on failure. A revoked or expired account must not receive new keys. Previously delivered keys and extracted copies cannot be retroactively revoked.

No production key service, trust root or encrypted release is active yet. Report suspected security issues privately to the maintainer; never paste credentials, plaintext data or exploit traces containing private vehicle data into a public issue.
