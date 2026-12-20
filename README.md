# Roo Care / expVentures

Roo Care is an Expo and React Native postpartum recovery prototype. It includes a recovery trail, check-ins, trackers, community topics, clinician-demo screens, and optional guarded AI search.

## App preview

| Dashboard                                          | Community forum                             | Clinician demo                                      |
| -------------------------------------------------- | ------------------------------------------- | --------------------------------------------------- |
| ![Roo Care dashboard](assets/readme/dashboard.png) | ![Community forum](assets/readme/forum.png) | ![Clinician demo](assets/readme/clinician_menu.png) |

## Complete feature list

Roo Care is an Expo/React Native prototype that supports postpartum and early-pregnancy journeys across Android, iOS, web and Expo Go. It combines recovery education, guided check-ins, personal trackers, peer support, clinician demos and optional guarded AI search.

### Personalized onboarding and profile setup

- Guided 11-step onboarding with Roo's mascot-led, multi-step experience.
- Capture the user's name, age and region.
- Create custom names for the user's Roo mascot and baby.
- Support one-baby or multiple-baby setup and first-baby versus experienced-mother selection.
- Capture whether the user is pregnant or already postpartum.
- Calculate and store the user's postpartum day and fourth-trimester trail position.
- Support vaginal birth and C-section profiles.
- Track stitches or incision areas, preterm birth and pregnancy or birth complications.
- Capture pregnancy issues, existing health conditions and mental-health history.
- Add common medications or a custom medication and optional medication notes.
- Record feeding choices, approximate sleep, support networks and personal goals.
- Ask the user to describe current worries or confusing topics.
- Record a starting mood and preferred check-in time.
- Show a privacy and consent screen before entering the app.
- Summarize the user's personalized plan at the end of onboarding.
- Award 15 points for completing onboarding.
- Build a reusable saved profile for the prototype login flow.

### Recovery trail and dashboard

- Personal greeting and postpartum day display.
- A visual fourth-trimester trail with recovery stones for every stage.
- Tap every trail stone to preview what may come in that stage, including delivery-specific guidance.
- Delivery-specific recovery information for vaginal birth and C-section users.
- A Roo mascot hero with personalized level, name and equipped accessories.
- Daily "did you know" content with a source and external link.
- Personalized messages based on onboarding, postpartum day and medication tracking.
- Current recovery focus and stage-specific expectations.
- A quick-action tile system for check-ins, trackers, Ask and Community.
- A 7-day mood and check-in history view.
- Streak tracking for consecutive check-in days.
- A 7-day bonus award for completing a full week of check-ins.
- Daily quest cards selected from the user's birth, health and support profile.
- Completion of all daily quests to grow a flower in a garden.
- Personalized weekly challenges for check-ins, quest completion, medication logging and kind community replies.
- Claimable challenge points with visible progress bars.
- A badge shelf showing earned and locked achievements.
- Care-team acknowledgement notices shown on the dashboard.
- Gentle mode that hides streaks, points, challenges and reward pop-ups.
- Fast-forward controls for advancing the demo by one day or one week.

### Daily mood and check-in

- Five-face mood logging directly from the dashboard.
- Changing or updating the mood log for the current day.
- Full guided check-ins for mood, body symptoms, bleeding symptoms, sickness and mental-health signs.
- C-section-only symptom options.
- Grouped symptom selection for body, bleeding, sickness and mind.
- Optional systolic and diastolic blood-pressure entry in the check-in.
- Trend comparisons for symptoms and blood pressure since the previous check-in.
- Rule-based green, yellow and red results.
- Green guidance for common recovery experiences.
- Yellow guidance to contact a health provider and queue the issue for care-team review.
- Red guidance for emergency care and an immediate 911 action.
- A handoff summary that explains what to say when calling emergency or urgent support.
- Extra red-risk handling for headache when the user has a blood-pressure history.
- Check-in streak points and a 20-point weekly streak bonus.
- A saved check-in record with date, symptoms, mood, blood pressure and triage level.
- A care-team queue entry for yellow or red check-ins.
- A "what changed" summary that identifies new, resolved, better, worse or unchanged symptoms.
- A care-team review status and response displayed after submission.

### Health trackers

#### Bleeding and lochia

- Daily flow logging for none, spotting, light, medium, heavy and soaking a pad per hour.
- Clot logging for no clots, small clots or golf-ball-sized or larger clots.
- Bleeding-colour logging for red, pink/brown and pale/yellow/white.
- Stage-based recovery explanations for the first 4 days, days 5–14, weeks 3–6 and after 6 weeks.
- A 14-day visual history calendar.
- Flow-severity assessments and provider or emergency guidance.
- Heavy-bleeding streak detection.
- Automatic care-team queue creation for concerning bleeding.
- An emergency handoff modal for soaking a pad in an hour or less.

#### Blood pressure

- Systolic, diastolic and optional pulse entry.
- Input-range and top-versus-bottom-number validation.
- Severe, high and low blood-pressure assessment.
- A re-checking and provider-guidance flow.
- A 10-reading visual bar chart.
- Reverse-chronological reading history with time and day.
- Reading-level indicators and the ability to delete a reading.
- Automatic care-team queue creation for concerning readings.
- Emergency guidance for readings in the severe range.

#### Medication and dose tracking

- Add common catalog medications or custom pills, injections or other medication types.
- Optional medication names and notes.
- Preset reminder times at 8 AM, noon, 6 PM and 9 PM.
- Custom reminder-time entry with 12-hour or 24-hour parsing.
- Local Expo notification scheduling for medications.
- In-app saved medication reminder times when notifications are unavailable or denied.
- Android notification-channel setup.
- Daily "mark as taken" and "undo" controls.
- Medication last-taken and last-taken-time calculations.
- Missed-dose warnings after multiple days without a log.
- Seven-day medication adherence percentages.
- Medication edit, reminder update and removal flows.
- General medication-adherence reasoning and warnings.

#### Mood and sickness history

- Recent quick mood-tap history.
- Recent full check-in history.
- Mood, symptom, check-in level and optional blood-pressure summaries.
- A shortcut directly back to today's full check-in.
- A combined view of mood and sickness logs for pattern review.

### Look-back insights and visit summaries

- Combined overview of check-in count, flagged results, streak and garden progress.
- Rule-based interpretation cards for reported trends.
- Mood history chart across recent check-ins.
- Bleeding flow history chart across recent logged days.
- Heavy-bleeding streak detection.
- Medication adherence and last-taken summaries for the past seven days.
- A ranked list of most-reported symptoms.
- A generated provider-facing summary with delivery details and health history.
- Native share sheet support to send a postpartum summary to a provider.
- Separate plain-language and provider-oriented insights.

### Roo-bot search and AI assistance

- Guarded, source-only health search in local search-only mode.
- Offline search fallback when no AI server is configured.
- Rule-based on-device classification for emergencies and redirects.
- Fixed crisis, urgent, community and clinician actions.
- Trusted-source passage search with source titles and external links.
- AI summary labels that clearly identify model-generated content.
- Clear disclosure that Roo-bot can make mistakes and is not a clinician.
- Fast links to 911, 988 and 811.
- Shortcuts to Community or anonymous clinician questions.
- Suggested prompts for warning signs, bleeding, postpartum depression and recovery topics.
- Shared Roo-bot conversation state between the dashboard and Ask tab.
- Safety tests for the guarded AI and search behavior.

### Plain-language explanations

- Paste-and-simplify medical text using a rule-based plain-language dictionary.
- Demo medical-text sample for immediate testing.
- Original and simplified presentation in the app flow.
- Expo text-to-speech playback.
- Speech stop and replay controls.
- English, French and Spanish emergency-warning-sign summaries.
- Language-specific speech settings for reading warning signs aloud.
- Explicit demo translation and clinician-review caveats.

### Community support

- Anonymous everyday posting board.
- Anonymous "Hard to say" topic board.
- Topic categories for leaking, intimacy, scary thoughts, bonding, body image, feeding, anger, pain and difficult births.
- Category descriptions and clinician-style educational notes.
- Anonymous randomized display names for users.
- Personalized "For you" filters based on onboarding profile tags.
- Filters for feelings, feeding, recovery, sleep, bleeding and mood.
- Emoji reactions on posts.
- Toggleable one-level and nested reply threads.
- Reply-to-post and reply-to-comment flows.
- Reply likes and like counts.
- Recent-reply previews on collapsed posts.
- Automatic sample peer responses for demo posts.
- Rule-based safety screening for crisis, urgent symptom and medication-advice text.
- Blocked-post and blocked-reply handling with suggested safety actions.
- Community warning content directing emergencies outside the peer forum.

### Anonymous clinician questions

- Anonymous questions in categories such as healing, bleeding, feeding, mood, intimacy, medications and other topics.
- Optional sharing of postpartum timing and birth context without the user's name.
- Choice to keep an answer private or publish it in a public anonymous Q&A library.
- User question history with waiting and answered states.
- Category-filterable common-question library.
- Expandable answers with a sample clinician attribution.
- Clinician demo tools to receive and answer anonymous questions.
- Answer starter templates and custom-answer entry.
- Trust-ledger entries for received and answered questions.

### Clinician care-team demo

- Separate clinician-mode view with a patient overview.
- Patient roster sorted by urgent, needs-review and doing-well severity.
- Count cards for urgent, needs-review and doing-well patients.
- Live patient data for the person using the app.
- Fictional demo patients for testing a care-team workflow.
- Patient detail views for mood, blood pressure, medications, bleeding and recent history.
- Unchecked or infrequent check-in indicators.
- Severity-coded flagged-check-in queue.
- Review and acknowledgement actions.
- Prewritten response templates and custom care-team messages.
- Visual acknowledgement of viewed reports and nurse responses.
- Anonymous-question answering queue.
- Trust ledger logging for patient and care-team actions.
- A patient-facing record of care-team acknowledgements.

### Gamification and reward system

- A points economy based on check-ins, streaks, quests, challenges and badges.
- Level progression with names and a next-level progress bar.
- Badge awards for onboarding, recovery stones, kind replies, streaks and quest completion.
- A flower garden for completed daily quests.
- A weekly challenge system.
- Redeemable mascot gifts and accessories.
- Persistent in-app ownership of unlocked rewards.
- Reward toast notifications.
- Gentle mode to disable progress pressure.

### Accessibility and personalization

- Three readable text sizes.
- Cozy, high-contrast and low-brightness visual theme options.
- Nunito typography for consistent mobile readability.
- Android, iOS and web navigation support.
- Expo Router tab navigation with hidden utility routes.
- In-app overlays for check-ins, summaries and plain-language explanations.
- Language-choice options for English and multiple other languages.
- Demo warning-sign translations in English, French and Spanish.
- Text-to-speech controls.
- Clear no-diagnosis and seek-care caveats.

### Safety and privacy behavior

- On-device rule screening for community posts, replies and Q&A text.
- Rule-based crisis and urgent triage rather than an unrestricted chatbot.
- Separate 988, 911 and 811 pathways.
- Fictional and sample-only community and clinician content.
- Prototype login with no real authentication or account security.
- Local prototype state with no real clinical account backend.
- AI API keys kept outside app-shipped environment variables.
- Explicit disqualification of Roo-bot from diagnosis, medication advice and personal counseling.
- Readable privacy, consent and sample-data notices.
- Warnings that the app does not replace professional medical care.

### Technical and cross-platform features

- Expo SDK 58 and React Native 0.88.
- Expo Router with typed routes and file-based navigation.
- React 19 and React Compiler support.
- Android, iOS and responsive web layouts.
- Expo Notifications for medication reminders.
- Expo Speech for read-aloud support.
- Expo Fonts and Ionicons.
- Animated Roo and UI components using SVG and React Native Animated primitives.
- Local TypeScript and Expo ESLint tooling.
- Node.js local AI server with health, chat and safety-test endpoints.
- Provider-facing native sharing.

## Prerequisites

- Git
- Node.js 22 or newer
- npm
- One of:
  - Expo Go on a physical Android or iOS device
  - Android Studio or an Android emulator
  - Xcode and the iOS Simulator on macOS
  - A modern web browser

This project uses Expo SDK 58 and the Expo Router.

## Clone and install

```bash
git clone https://github.com/mahamnad/expVentures2026.git
cd expVentures2026
npm ci
```

If the repository directory is named differently on your machine, use that directory name instead.

## Run the app

Start the Expo development server:

```bash
npx expo start
```

Then choose one of the options shown in the terminal:

- Press `a` for Android.
- Press `i` for iOS, if using macOS.
- Press `w` for web.
- Scan the QR code with Expo Go on a physical device.

To clear cached Expo development state:

```bash
npx expo start --clear
```

### Start from a specific platform

```bash
npm run android
npm run ios
npm run web
```

## Optional local AI server

The app works without AI because it falls back to local search. To enable the guarded AI summary feature:

1. Copy `server/.env.example` to `server/.env`.
2. Add your Anthropic API key to `server/.env`.
3. Start the server:

   ```bash
   npm run ai-server
   ```

4. Create a root `.env` file containing the server URL:

   ```text
   EXPO_PUBLIC_AI_URL=http://YOUR-COMPUTER-IP:8787
   ```

5. Restart Expo:

   ```bash
   npx expo start --clear
   ```

Do not put the Anthropic API key in a root `.env` file or any variable beginning with `EXPO_PUBLIC_`. See [AI_SETUP.md](./AI_SETUP.md) for the complete setup and troubleshooting steps.

## Available npm scripts

```bash
npm run start       # Start Expo
npm run android     # Start on Android
npm run ios         # Start on iOS
npm run web         # Start in a browser
npm run lint        # Run Expo ESLint
npm run ai-server   # Start the local AI API
npm run ai-test     # Run the AI safety tests
```

## Validation

Run the AI safety tests:

```bash
npm run ai-test
```

Run the linter:

```bash
npm run lint
```

Run the TypeScript checker:

```bash
npx tsc --noEmit
```

## Project structure

- `src/app/` - Expo Router screens
- `src/components/` - shared UI and feature components
- `src/data.ts` - symptom, mood, flow and blood-pressure data
- `src/content.ts` - trail, forum, clinician and reward content
- `src/store.tsx` - local app state and prototype data
- `src/ai.ts` - Expo app's AI/local-search client
- `src/aiCore.mjs` - shared rule, search and answer checks
- `src/kb.json` - approved source passages used by search
- `server/` - local Node.js API for Claude summaries
- `assets/` - app icons, splash assets and stickers

## Environment files

Never commit real environment values or credentials.

- `.env` - optional Expo client URL
- `server/.env` - private Anthropic API key and server limits
- `.env.example` - safe template for Expo values
- `server/.env.example` - safe template for server values

Both real environment files are ignored by Git.

## Safety and privacy

This repository is a prototype. It does not provide a diagnosis and must not be treated as a substitute for a clinician.

- Demo patient records are fictional.
- The prototype's login flow is not a real authentication system.
- Do not enter real patient or health information while testing or sharing the app.
- Keep all secrets in `server/.env`.
- Review all health content with clinicians before real use.

## Troubleshooting

### Expo cannot resolve a package

Run:

```bash
npm ci
npx expo start --clear
```

### The app cannot reach the AI server

- Confirm `npm run ai-server` is running.
- Confirm the phone or emulator and server computer are on the same network.
- Use the computer's LAN IP, not `localhost`, for a physical phone.
- Update `EXPO_PUBLIC_AI_URL` in `.env`.
- Restart Expo with `npx expo start --clear`.
- Allow Node.js through the computer firewall if needed.

### Expo Go says a package needs a native build

Use a development build for libraries that need native code. This project currently uses Expo SDK 58. Native folders should be generated through Expo configuration and prebuild, not edited manually.
