# Security Policy & Release Verification

## Cryptographic Verification of Official Releases
Every official tagged release published by **RFeX One** ships with:
- **`SHA256SUMS.txt`** and detached GPG signature **`SHA256SUMS.txt.asc`** (verify with `security/rfex-release-public.asc`)
- **GitHub SLSA Build Provenance Attestation** (`gh attestation verify <file> --owner rfex-one`)
- **Platform Code Signatures** (when publisher signing secrets are configured on tagged releases):
  - **Windows:** Authenticode / Azure Trusted Signing (`.msi`, `.exe`, `.msix`) with RFC 3161 timestamp
  - **macOS:** Apple Developer ID Application + `notarytool` notarized & stapled `.dmg`
  - **Linux:** GPG-signed `.deb`, `.rpm`, `.AppImage`, `.tar.gz`
  - **Android:** APK Signature Scheme v2/v3/v4 (`apksigner verify --verbose --print-certs`) and Google Play App Signing (`.aab`)

## Reporting a Vulnerability
Email **support@rfex.app** (or **security@rfex.one**). Never open public GitHub issues for unpatched security vulnerabilities or leaked credentials.
