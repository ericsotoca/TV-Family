# Threat model — early draft

Status: initial checklist; must be reviewed before any public beta.

## Assets to protect

- Household identity and approved contact list.
- Device pairing credentials and user sessions.
- Incoming-call availability and call metadata.
- Camera and microphone access.
- Network signalling and WebRTC session setup.

## Trust boundaries

- TV device and its operating system.
- Caller browser and caller device.
- Signalling service and identity provider.
- STUN/TURN infrastructure.
- Home network and public internet.

## Threats and mitigations

| Threat | Initial mitigation |
|---|---|
| Unknown person rings the TV | Server-side allowlist enforcement |
| Caller spoofs a familiar display name | Show identity bound to authenticated account, not arbitrary supplied text |
| Pairing code is intercepted or reused | Short expiry, one-time use, rate limiting, local initiation |
| Lost phone remains authorized | Owner can revoke device/session |
| Replayed invitation or signalling message | Unique IDs, expiry, authenticated session, replay checks |
| Camera/microphone activated without consent | Acquire media only after explicit local acceptance |
| Malicious or oversized signalling payload | Schema validation, message size limits, rate limits |
| TURN relay abused for bandwidth | Authenticated short-lived TURN credentials and quotas |
| Secrets leak through logs | Redact tokens, ICE credentials, SDP, and personal data |
| Denial of service / repeated ringing | Rate limits, cooldowns, quiet hours as an optional user-controlled feature |

## Non-negotiable safety properties

1. No automatic answer.
2. No remote or background camera/microphone activation.
3. No incoming call from an unapproved identity.
4. The person at the TV can end a call immediately.
5. Revocation must stop future access.
6. No recording by default.

## Privacy questions before beta

- What minimum account information is necessary?
- What call metadata is retained, and for how long?
- Can users self-host without exposing household devices directly?
- How are abuse reports handled without recording calls?
- How are updates signed and distributed?
- What happens when the signalling service is unavailable?

## Review status

This is not a formal security audit. A security review and abuse-case testing are required before inviting non-technical families.
