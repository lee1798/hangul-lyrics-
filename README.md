# K-pop Lyrics

## 1. Put it in your repo (run in the Codespace, in the repo's top folder)
    unzip -o kpop-lyrics-complete.zip
    rm kpop-lyrics-complete.zip

## 2. Run the app
    cd kpop-web
    npm install
    npm run dev
Open the forwarded port (5173).

## 3. Save it and build the APK
    cd ..
    git add .
    git commit -m "Add K-pop Lyrics app"
    git push
On GitHub: Actions > Build APK > download kpop-debug-apk.

## 4. Optional server (accounts, shared comments)
    cd server && npm install && npm start
Set port 3001 to Public. Put `VITE_API_URL=<that address, no final slash>` in kpop-web/.env, then rebuild.
To use it in the APK, commit kpop-web/.env too.

## Not included
Ads and consent, launcher icon, signed Play Store build, full menu translation, real lyrics (you need permission).
