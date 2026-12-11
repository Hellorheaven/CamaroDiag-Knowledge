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

## Operation CHARM source integration

[Operation CHARM](https://charm.li/) is an external workshop-manual reference provider. Its [about page](https://charm.li/about.html) describes coverage from 1982 through 2013 and an archive exceeding 700 GB. Public access and archive availability do not by themselves establish rights to redistribute the original manuals, illustrations or database.

The first development-only resolver, `tools/charm-reference.mjs`, returns 15 public references for the exact 2012 Chevrolet Camaro V6-3.6L (LFX) variant: manual/diagnostic indexes, bulletins, engine, instrument cluster, network and selected DTC pages. Source status distinguishes an index from search-index evidence; neither is physical qualification. No page content, repair procedure, diagram or proprietary ECU command is copied. A missing match returns no link, not a fabricated page or another model's procedure. References may be opened explicitly by the user; no VIN, private diagnostic context or credentials are transmitted by this module.

For future private knowledge preparation, review precise variant, source revision, applicability and rights before writing independent summaries; use OEM or other authorized sources for confirmation. Full source ingestion requires established rights. Do not copy the archive or scrape in bulk. All nonpublic derived knowledge remains in the controlled private preparation environment and is distributed only in signed encrypted releases. The local resolver is not yet integrated in Android, Windows or Linux runtime; it is a reference implementation for #126/#127/#128. Run its synthetic tests with `node --test tools/charm-reference.test.mjs`.

## Rights and contributions

No open-source license is granted for the proprietary knowledge corpus. Rights of underlying sources, factual information, applicable law and GitHub's terms remain unaffected. A definitive custom license requires legal review. Do not submit confidential material in public issues or PRs. Contributions must use a separate reviewed intake process before encryption and publication.

Application project: https://github.com/Hellorheaven/CamaroDiag
