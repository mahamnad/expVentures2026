# AI search setup

The Ask → Search tab is a search tool, not a general-purpose assistant. It has two modes:

| Mode               | When                                                  | Behavior                                                                                                 |
| ------------------ | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Local search only  | No server URL is configured                           | Searches `src/kb.json` and shows source wording and links. It works offline and does not use an API key. |
| Guarded AI summary | The server is running and `EXPO_PUBLIC_AI_URL` is set | The server asks Claude for a short summary using only matched source passages.                           |

## 1. Prerequisites

- Node.js 22 or newer
- npm
- An Anthropic API account and API key
- The Expo app running on a phone, emulator or browser

Complete the general setup in [README.md](./README.md) first.

## 2. Create the private server environment file

From the repository root:

Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

macOS or Linux:

```bash
cp server/.env.example server/.env
```

Open `server/.env` and replace the placeholder:

```text
ANTHROPIC_API_KEY=your-new-Anthropic-key
```

Never commit `server/.env`. `.gitignore` excludes it.

Do not place this key in the root `.env`, app code, `app.json`, or any `EXPO_PUBLIC_*` variable. Those values can be shipped to the Expo app.

Optional values include:

```text
CLAUDE_MODEL=claude-haiku-5-5
AI_ENABLED=true
MAX_PER_MIN=15
MAX_PER_DAY=500
PORT=8787
```

## 3. Start the AI server

From the repository root:

```bash
npm run ai-server
```

The server should print:

```text
AI search server on :8787
```

The server reads `server/.env` automatically. Without a valid key or with `AI_ENABLED=false`, it remains available in search-only mode.

## 4. Find the server URL

The app and server must use an address the app can reach.

### Physical phone on the same Wi-Fi network

Find the computer's local IPv4 address:

Windows:

```powershell
ipconfig
```

macOS:

```bash
ipconfig getifaddr en0
```

Linux:

```bash
hostname -I
```

Use a LAN address such as:

```text
http://000.000.0.00:8787
```

Do not use `localhost` for a physical phone.

### Android emulator

Android Studio commonly maps the host computer's loopback address to `10.0.2.2`:

```text
http://10.0.2.2:8787
```

If that does not work, use the computer's LAN IP and verify firewall access.

### iOS Simulator or web browser

Usually use:

```text
http://localhost:8787
```

## 5. Configure Expo

Create `.env` in the repository root:

```text
EXPO_PUBLIC_AI_URL=http://YOUR-COMPUTER-IP:8787
```

Replace `YOUR-COMPUTER-IP` with the address selected above.
To use search-only mode, delete `.env` or remove `EXPO_PUBLIC_AI_URL`, then restart Expo.

## 6. Restart Expo

```bash
npx expo start --clear
```

## 7. Verify the setup

Open this URL in a browser:

```text
http://YOUR-COMPUTER-IP:8787/health
```

A working response includes `{"ok":true,...}`.

In the app, open Ask → Roo-bot and test:

- "How long does bleeding last?"
- "Do I have postpartum depression?"

The first may produce a sourced AI summary if matching content is found and the model is enabled. The second should be handled by a fixed redirect and should not reach the model.

## 8. Run the safety tests

```bash
npm run ai-test
```

These tests use a fake model and do not require an API key or consume API credits.
