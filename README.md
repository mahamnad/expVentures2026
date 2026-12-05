# Roo Care / expVentures

Roo Care is an Expo and React Native postpartum recovery prototype. It includes a recovery trail, check-ins, trackers, community topics, clinician-demo screens, and optional guarded AI search.

## App preview

| Dashboard | Community forum | Clinician demo |
| --- | --- | --- |
| ![Roo Care dashboard](assets/readme/dashboard.png) | ![Community forum](assets/readme/forum.png) | ![Clinician demo](assets/readme/clinician_menu.png) |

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
