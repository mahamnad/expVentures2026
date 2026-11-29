V3 SETUP (Roo the kangaroo edition)
1. Stop Expo (Ctrl+C).
2. Unzip over expVentures2026 (same level as package.json). Say YES to replace files.
3. npx expo install react-native-svg expo-speech
   (react-native-svg draws the kangaroo. It is already bundled in Expo Go.)
4. App icon: copy assets/icon.png, assets/adaptive-icon.png and assets/splash-icon.png over the
   files with the same names in your project's assets folder (some templates use assets/images/).
   Check that app.json points at them under "icon", "android.adaptiveIcon.foregroundImage"
   and the splash plugin. If you use adaptive icons, set backgroundColor to "#BFD9BD".
5. npx expo start -c

WHAT CHANGED
- Kangaroo + joey logo (src/components/Roo.tsx), eucalyptus green theme.
- Demo patients and fictional flagged patients removed. Everything is built from onboarding answers.
- Onboarding is 11 steps (adds Roo/baby names, feeding, sleep, support, check-in time) and ends with
  "here is what I set up for you".
- Gamification: Roo levels, personalized daily quests, weekly challenges with claim buttons,
  12-badge shelf, toasts, Roo gifts (scarf, flower) in the rewards shop.
- Community: threaded replies, like and reply on any reply, "For you" topic filter, auto-replies to new posts.
