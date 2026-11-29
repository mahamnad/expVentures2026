# Merge notes: `frontend` + `jayathi`

Base is Jayathi's app (`src/`, trail, trackers, care bot, gamification, themes, Explain, care-team view). Ko's features are ported into it.

## Brought over from `frontend`
- **Hard to say** community: 9 anonymous topic forums with a pinned (sample) care-team note on each, random anonymous names, in `src/forum.ts` and `src/app/community.tsx`. Jayathi's threaded replies, likes and reactions are used everywhere. Her board is now "Everyday".
- **Anonymous Ask-a-clinician** (Ask tab → Anonymous) with a library of answered questions (`src/components/AskAnon.tsx`). Her two clinician-board Q&As were folded into the library.
- **Care team view** gets an Anonymous tab with answer starters, and check-in replies are now chosen from canned replies and shown to the mom.
- **Safety screening** on posts, replies and questions (`screenText` + `SafetyCard`): crisis and urgent messages are not posted and show 9-8-8 / 911; medicine/dose advice is blocked in peer posts.
- **Risk-aware triage**: headache plus a blood-pressure history is an emergency.
- **Gentle mode** (More): hides streaks, points, challenges and pop-ups.
- **Purple & green** default theme ("Lavender & sage") plus "Plum & mint". Text/background pairs checked for WCAG AA.

## Changed from either prototype
- Quizzes ("boss checks") removed. Reaching a stone now awards its badge, so nothing can be failed.
- Tab "Chat" renamed "Ask". Clinician board removed from Community (moved to Ask).
- Removed superseded frontend files: `src/app/(tabs)`, `onboarding.tsx`, `src/lib`, `components/kit.tsx`.

## Not ported
- Frontend's persona demo profiles and its 12-step onboarding (Jayathi's 11-step onboarding is used).

## Needs review before real use
All posts, notes and answers are fictional samples. A clinician must review the care-team notes, answers and triage rules.

## Visual assets (stickers and faces)
- `assets/faces/*.png`: the 5 mood faces (Sad, Tired, Okay, Happy, Proud), cropped from the supplied round-face sheet.
- `assets/stickers/*.png`: frog and other stickers cropped from the supplied sticker sheet.
- `src/components/Emo.tsx` swaps every emoji in the app's text for a sticker, a mood face or a line icon (Ionicons). Add or change a mapping in the `add([...])` list there. Unmapped emoji are removed.
- Both sheets were supplied as low-resolution images and need confirmed licensing/permission before any public release.
