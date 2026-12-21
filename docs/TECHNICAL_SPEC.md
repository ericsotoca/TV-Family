# Technical specification — MVP proposal

Status: draft for review. This document proposes a small, testable first milestone; it is not a claim that the system is implemented.

## 1. MVP boundary

The first proof of concept should support:
- One caller using a modern browser.
- One receiver running on a specifically tested Android TV / Google TV device.
- One-to-one audio/video.
- An explicit accept action on the TV.
- D-pad / remote navigation.
- Mute, camera-off, and hang-up.
- No recording, chat, group calls, or unattended answering.

The first milestone is a feasibility prototype, not a public service.

## 2. Logical components

| Component | Responsibility |
|---|---|
| TV application | Display invitation, collect accept/decline, manage call UI and media permissions |
| Caller web application | Authenticate caller, initiate invitation, show call controls |
| Signalling service | Authenticate endpoints and exchange call setup messages |
| STUN/TURN | Help peers establish connectivity when direct paths fail |
| Household identity / pairing | Bind a TV endpoint to an owner and approved callers |

Keep signalling separate from media. Signalling should not carry audio/video payloads.

## 3. Proposed call lifecycle

1. A previously authorized caller authenticates and requests a call.
2. Signalling service checks household membership and call permissions.
3. TV receives a pending invitation containing a verified caller identity.
4. TV displays the invitation; camera and microphone remain inactive.
5. The person accepts or declines using the remote.
6. Only after acceptance does the TV app request camera/microphone permissions and acquire media.
7. Endpoints exchange WebRTC offer/answer and ICE candidates through the signalling service.
8. Media flows peer-to-peer where possible, or through an explicitly configured TURN relay.
9. Either endpoint can end the call; media tracks and peer connection are closed.

A notification, websocket connection, or incoming invitation is never consent to activate sensors.

## 4. Signalling message model (illustrative)

Messages should be versioned, authenticated, validated, and size-limited. Suggested envelope:

```json
{
  "version": 1,
  "type": "call.invite",
  "message_id": "opaque-unique-id",
  "call_id": "opaque-call-id",
  "sent_at": "ISO-8601 timestamp",
  "payload": {}
}
```

Initial message types to define:
- `call.invite`
- `call.accept`
- `call.decline`
- `call.cancel`
- `rtc.offer`
- `rtc.answer`
- `rtc.ice_candidate`
- `call.end`
- `call.error`

Do not treat client-supplied caller names or household IDs as proof of identity. The server must derive authorization from the authenticated session.

## 5. Pairing and authorization

Proposed direction:
- TV displays a short-lived pairing challenge only after a local setup action.
- Owner completes pairing from an authenticated browser or phone.
- Pairing challenge is single-use, expires quickly, and is rate-limited.
- Each device receives a revocable credential stored using platform-appropriate secure storage.
- Household owner explicitly approves callers.
- Revocation invalidates sessions/tokens and prevents new invitations.
- Avoid permanent shared secrets printed on the TV or embedded in the app.

Exact account model and authentication provider remain open.

## 6. Media and network

- Use WebRTC APIs for real-time media.
- Start with one-to-one calls and conservative resolution/bitrate defaults.
- Use STUN for connectivity discovery and TURN when direct connectivity fails.
- Prefer TURN over UDP where supported; document fallback behaviour for restrictive networks.
- Never assume peer-to-peer connectivity will always work.
- Do not run a relay by default without measuring bandwidth and cost.
- Do not record, transcode, or persist media in the MVP.

## 7. TV application state machine

```text
IDLE
  -> INCOMING
  -> DECLINED -> IDLE
  -> ACCEPTED -> PERMISSION_CHECK
  -> CONNECTING
  -> IN_CALL
  -> RECONNECTING -> IN_CALL
  -> ENDED -> IDLE
  -> ERROR -> IDLE
```

Camera/microphone acquisition is permitted only after the explicit ACCEPTED transition. Decline, timeout, cancellation, permission denial, and hang-up must all release resources.

## 8. Reliability and abuse controls

- Invitation expiry and caller-side cancellation.
- Per-account and per-household rate limits.
- Short-lived call identifiers and replay protection.
- Maximum message size and schema validation.
- Reconnect strategy with bounded retries.
- Clear error states for permissions, network, and hardware failures.
- Device revocation and session invalidation.
- No caller enumeration through different error messages.

## 9. Observability without surveillance

Log operational events only where needed: connection outcome, coarse error category, app version, and device compatibility metadata when users opt into diagnostics. Do not log SDP contents, ICE credentials, access tokens, contact lists, or media. Avoid collecting call metadata by default; document any operational retention.

## 10. Test gates

Before calling the MVP usable:
- Test on named physical TV hardware.
- Test accept/decline using only the remote.
- Verify media permission prompts happen after acceptance only.
- Verify camera/mic indicators and mute controls.
- Test permission denied, missing camera, network loss, and app suspension.
- Verify unauthorized callers cannot ring the TV.
- Verify revoked devices cannot reconnect.
- Record browser, OS, firmware, camera, and network details.

## 11. Platform constraints to validate

- Android's camera and microphone access is subject to runtime permissions and foreground-service restrictions. In particular, starting a foreground service while the app is in the background does not grant camera or microphone access on Android 11+; the app must be designed around a user-visible foreground accept flow.
- Android USB host support is a platform capability, not a guarantee that a specific TV, firmware, USB port, or webcam combination will work. Hardware validation is mandatory.
- For a browser caller, media capture uses browser permission APIs and WebRTC peer connections. A secure origin (HTTPS) and explicit user permission are required in normal web deployments.
- STUN/TURN configuration is part of ICE connectivity. TURN may relay all media traffic and therefore has real bandwidth and operating costs.

## 12. Reference material

- [Android foreground services and camera/microphone restrictions](https://developer.android.com/about/versions/11/privacy/foreground-services)
- [Android USB host and accessory overview](https://developer.android.com/develop/connectivity/usb)
- [MDN: WebRTC signalling and video calling](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Signaling_and_video_calling)
- [MDN: WebRTC connectivity, STUN and TURN](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Connectivity)
- [MDN: getUserMedia permissions](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

These references describe platform APIs and general behaviour; they do not prove compatibility for any specific television or set-top box.

## 13. Decisions still open

- Android TV application framework and minimum supported API level.
- Signalling implementation and hosting model.
- Identity provider and account recovery.
- TURN deployment and cost-sharing model.
- Exact licence and dependency compatibility.
- Whether a dedicated HDMI device is the most practical route to broader compatibility.
