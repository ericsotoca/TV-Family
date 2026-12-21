# Architecture investigation

No final architecture has been selected.

## Candidate components

- **TV client:** initially investigate Android TV / Google TV.
- **Caller client:** responsive web application usable from a phone or computer.
- **Media:** WebRTC for real-time audio and video.
- **Signalling:** a small service to exchange call setup messages and manage presence.
- **NAT traversal:** STUN and, where required, TURN. A self-hostable relay is a candidate for deployments that need one.

## Questions to resolve

- Which Android TV versions and devices expose USB UVC cameras and microphones reliably?
- Can the app receive incoming-call alerts without running camera or microphone in the background?
- What is the simplest secure pairing and trusted-contact model?
- Can calls work peer-to-peer in common home networks?
- What are the bandwidth and hosting costs when TURN is required?
- Which components can be self-hosted and maintained by a community?

## Candidate technologies to compare

LiveKit and Jitsi may be evaluated alongside a minimal WebRTC implementation. No choice is final.

## Constraints

Free and open-source software does not make internet hosting, bandwidth, domains, or TURN relays inherently free. The project must publish realistic operating costs and avoid hidden mandatory fees.
