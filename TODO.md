# TOpDO - Finish the birthday website

## Scan & understand (done)
- [x] Scanned repo structure and HTML/JS/CSS wiring for each page.
- [x] Identified likely breakpoints: media manifest empty handling, missing photo injections, video/music loaders, counters, placeholders, responsiveness.

## Plan implementation steps
- [ ] 1) Fix unified media loading so it always returns non-empty photo lists, a valid mp4, and a valid music src (manifest empty -> local fallback).
- [ ] 2) Ensure Gallery + Memories pages always populate (remove any empty-state/placeholder-only behavior).
- [ ] 3) Ensure Video page always loads playable mp4 and shows controls reliably.
- [ ] 4) Ensure Music autoplay works best-effort on all pages via user gesture fallback.
- [ ] 5) Restore full birthday letter + ensure typing effect actually runs (message.html structure alignment).
- [ ] 6) Populate Favorite Moments section and remove placeholders across pages.
- [ ] 7) Fix relationship/friendship counter so it never stays at 0.
- [ ] 8) Improve fireworks/hearts visual strength: increase heart size/amount and particle intensity.
- [ ] 9) Improve responsive behavior: sidebar/content grid + modal + polaroids grid + timeline.
- [ ] 10) Remove unused/unrelated pages OR rewire navigation so every page matches an actual feature.
- [ ] 11) Verify every page via verify.js + add extra smoke checks to catch missing assets.

## Output criteria (final)
- [ ] No broken images/video/music.
- [ ] No empty galleries/memories/favorite moments/timeline/letter.
- [ ] Responsive across desktop/tablet/mobile.
- [ ] Ready to upload & deploy without manual fixes.

