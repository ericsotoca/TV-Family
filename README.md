# TV Family

**Free and open-source family video calling on a television.**

TV Family aims to make video calls simple and accessible for older adults and anyone who finds smartphones or computers difficult to use. A relative calls from a phone or web browser; the person at home answers using the TV remote.

> Project status: early feasibility. A browser-to-browser WebRTC prototype is available for local testing; no Android TV application or production-ready service exists yet.

## The idea

1. A trusted relative starts a call from a phone or browser.
2. The television displays a clear incoming-call alert.
3. The person at home accepts with the remote control.
4. Audio and video start only after acceptance.
5. The person can mute, disable video, or hang up using simple controls.

## Principles

- Free and open source; no mandatory subscription.
- No advertising and no sale of personal data.
- Privacy by design: camera and microphone remain off until the call is explicitly accepted.
- Calls restricted to contacts approved by the household.
- Accessible interface: large text, clear prompts, few actions.
- Honest compatibility claims, based on real device testing.
- No recording by default.

## Compatibility strategy

A universal TV app is not realistic as a first step. The initial feasibility target is Android TV / Google TV, followed by evaluation of a dedicated HDMI device and other TV platforms and operator set-top boxes.

## Technical direction to validate

- WebRTC for real-time audio/video.
- A minimal signalling service.
- Peer-to-peer media where possible; a self-hostable TURN relay may be needed for difficult networks.
- USB UVC cameras and microphones only where the target hardware and operating system support them.

These are investigation directions, not final architecture decisions.

## First browser proof of concept

A local browser-to-browser WebRTC prototype is available in [prototype/browser-webrtc](prototype/browser-webrtc/README.md). It exercises the call invitation and explicit TV acceptance flow before media capture. It is a development-only experiment, not a secure or production-ready service; see its test plan and limitations before running it.

## Documentation

- [Vision](docs/VISION.md)
- [Roadmap](docs/ROADMAP.md)
- [Architecture investigation](docs/ARCHITECTURE.md)
- [Technical specification — MVP proposal](docs/TECHNICAL_SPEC.md)
- [Threat model](docs/THREAT_MODEL.md)
- [Device compatibility](docs/COMPATIBILITY.md)
- [Privacy and security principles](docs/PRIVACY.md)
- [Contributing](CONTRIBUTING.md)
- [Security reporting](SECURITY.md)

## Help wanted

We welcome feedback from families, accessibility specialists, developers, testers, and contributors. Please open an issue before starting substantial implementation work so proposals can be discussed openly.

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The project license has not yet been selected. Do not assume that the repository is licensed for redistribution or reuse until a license is added.
