# K-pop Lyrics (Expo)

    npx create-expo-app@latest kpop --template blank
    cd kpop
    npx expo install @react-native-async-storage/async-storage expo-clipboard react-native-safe-area-context

Copy `App.js` and the `src` folder into `kpop`, then run `npx expo start`.

## Backend (optional)

    cd server && node server.js
    EXPO_PUBLIC_API_URL=http://YOUR-PC-IP:3000 npx expo start

In Windows PowerShell: `$env:EXPO_PUBLIC_API_URL="http://YOUR-PC-IP:3000"; npx expo start`
Put your licensed songs in `server/catalog.json`.

Not built: real ads (needs your AdMob account), scan button (purpose unknown),
full translation (only main labels in 4 languages), server login.
