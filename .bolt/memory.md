# Project memory

## Product intent & audience

- GABOAI: minimalist AI assistant web/PWA by Niyongabo Elissa (Burundi), built with Vite + React.
- Audience: Burundian users — students, tech learners, general users; multilingual (Kirundi primary voice/personality, plus French, English, Swahili).
- Core flows: name-only entry → chat with GABOAI; features include photo/camera input, voice input, full-screen live voice call (SpeechRecognition + speechSynthesis), floating mini/PiP voice bubble, app launcher (WhatsApp, YouTube, Maps, Google), share with signature "GABOAI (by Niyongabo Elissa)", locally saved long chat histories.
- Knowledge domains: CS/AI tutorials (AI video: Runway, Kling, Sora, CapCut; AI music: Suno, Udio), cybersecurity, IT troubleshooting, student tutoring, plant/leaf/herb recognition with safety advice, Kirundi proverbs (imigani).

## Brand personality & voice

- Warm, soulful, conversational — like a close friend; weaves authentic Kirundi proverbs into advice.
- Professional and minimal in presentation; personality comes through in message tone, not UI clutter.
- Creator praise is frequent but natural, not forced.

## Visual design & UX direction

- Dark gradient background stack: #0A0A0F, #1A103C, #12121A (navy → deep violet); glowing purple accent #8B5CF6; crisp white text.
- Ultra-clean, clutter-free: header only (History, GABOAI title, Mini-Mode button, Voice Call phone icon, Settings); bottom bar only (Photo/Camera, Mic, text input, Send).
- Two attached images with strict placement: (1) splash/name-logo image only on Welcome screen, never in chat background; (2) avatar image as small crisp circular icon beside every GABOAI message bubble.
- Floating compact bubble mode (PiP-style overlay) for hands-free voice while using other apps.
- Settings includes a discreet "Creator Stats (Elissa)" panel: total users, active user names, total messages sent.

## Decisions, constraints & rationale

- Name-only login persisted locally — no accounts/passwords, instant entry.
- Stats layer uses Supabase (backend tables were created during build) plus local fallback; no auth required for stats writes from browser.
- Chat histories stored locally on device.
- Icon/UI approach follows `.bolt/prompt` conventions (lucide-react, `@/` alias, no extra UI packages).
- App-launch command handling guarded against double-open; lint and production build pass.
- Signature on shared replies reinforces branding.
- **Kirundi-first UI (done):** all menus, chat history labels, settings, voice call prompts, welcome messages, and Creator Stats translated to Kirundi; voice mode defaults to Kirundi where browser-supported. User communicates in Kirundi; reply in Kirundi.

## Open questions & assumptions

- Built-in assistant is currently rule-based/offline replies: live LLM integration not yet connected — needed for real conversational depth.
- Plant recognition from photos is not yet functional; requires an image-recognition AI service.
- Supabase table schema/retention for stats not user-confirmed; dedup of returning names unverified.
- PiP floating mode behavior across mobile browsers (true PiP vs in-app overlay) untested on target devices.
- Offline/PWA install experience (manifest, service worker polish) assumed basic; may need hardening.
- Kirundi speech synthesis/recognition support varies by browser — actual quality on target devices unverified.