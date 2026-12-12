# Christmas Cipher

Run `npm ci` and `npm run dev` with Node 22.12+ or 24+. Use localhost for development. Run `npm run build` to generate a static HTTPS site in `dist/`. No backend or account is required.

## Deployment

[Christmas Cipher](https://jmhupanen.github.io/christmas-cipher/) uses GitHub Pages with GitHub Actions as the publishing source. Pushes to the main branch run the cipher tests, build the app and deploy the dist directory. To redeploy, run the Deploy Christmas Cipher workflow from Actions.

## Writing a card

Choose EN or FI to set the interface and voice, enter a wish and password, and seal the wish. Copy the groups of five onto the card with the app address. Share the password separately. The recipient chooses Open a wish and types the groups and password. Spaces and hyphens between groups are optional. Passwords are case sensitive and surrounding spaces matter.

The app saves only language and animation preferences. The optional speech feature prefers a matching local voice. A device may process speech online. Availability and pronunciation depend on the browser and installed voices.

## Keeping old cards readable

Keep v1 decoding and its fixed test vector when adding new versions. The first symbol is the version, followed by two random salt symbols, the transformed message and three keyed check symbols. The code alphabet is Crockford Base32. One lowercase Finnish or English letter, space or exclamation mark costs one symbol. Uppercase costs two, and supported numbers and other punctuation cost three. Input is normalized to NFC.

This is a recreational cipher. The 10-bit salt can repeat, the 15-bit check can accept incorrect input, and code length reveals information. Avoid sensitive data.

## Verification

Run `npm test` for cipher tests. For browser tests, build first and run `npx playwright install chromium` then `npm run e2e`. To use an existing Microsoft Edge installation in PowerShell, set `$env:BROWSER_CHANNEL='msedge'` before running the browser tests. Tests use simulated speech. To check real audio, listen to a short draft in each language and try Stop and replay.