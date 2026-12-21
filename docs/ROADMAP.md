# Roadmap

This roadmap is provisional and will change as feasibility tests produce evidence.

## Phase 0 — Discovery and feasibility

- Identify candidate Android TV / Google TV devices.
- Verify USB camera and microphone support on real hardware.
- Test whether incoming-call notifications can be presented reliably.
- Test remote-control navigation and accessibility.
- Compare WebRTC signalling and relay options.
- Define a threat model and data-minimisation plan.

## Phase 1 — Proof of concept

- Display an incoming-call screen on a supported TV device.
- Accept and decline using a remote.
- Establish a basic WebRTC call with a browser client.
- Ensure media permissions are requested only after acceptance.
- Provide mute, camera-off, and hang-up controls.

## Phase 2 — Private family beta

- Pair TV devices with household accounts.
- Manage an allowlist of trusted callers.
- Test network conditions, reconnects, and usability with families.
- Publish supported-device results and known limitations.

## Phase 3 — Broader compatibility

- Evaluate a dedicated HDMI device.
- Assess Fire TV, Samsung Tizen, LG webOS, and operator set-top boxes.
- Document hardware requirements and installation options.

## Release gates

Do not describe a platform as supported until the complete call flow has been tested on physical hardware, including permissions, remote control, audio, video, and recovery from failure.
