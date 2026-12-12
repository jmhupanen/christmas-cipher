# Christmas Cipher

Run `npm ci` and `npm run dev` with Node 22.12+ or 24+. Use localhost for development. Run `npm run build` to generate a static HTTPS site in `dist/`. No backend or account is required.

## Deployment

[Christmas Cipher](https://jmhupanen.github.io/christmas-cipher/) uses GitHub Pages with GitHub Actions as the publishing source. Pushes to the main branch run the cipher tests, build the app and deploy the dist directory. To redeploy, run the Deploy Christmas Cipher workflow from Actions.

## Writing a card

Choose EN or FI to set the interface and voice, enter a wish and password, and seal the wish. Copy the groups of five onto the card with the app address. Share the password separately. The recipient chooses Open a wish and types the groups and password. Spaces and hyphens between groups are optional. Passwords are case sensitive and surrounding spaces matter.

The app saves only language and animation preferences. The device voice may process speech online. With Azure configured, Read aloud asks before sending the plain wish and language through Cloudflare to Microsoft. Choosing the device voice or pressing Escape uses device speech. The password and card code stay in the browser. The app keeps the latest decoded audio in memory for replay and clears it when the text, card or language changes.

## Optional Azure elf voice

The static site works without this setup. Use [Azure Speech Free F0](https://azure.microsoft.com/en-us/pricing/details/speech/) and [Cloudflare Workers Free](https://developers.cloudflare.com/workers/platform/limits/) only. The code cannot enforce your account's billing tier. Keep both services on their free plans and monitor usage in their dashboards.

1. Create a Speech resource on F0. Copy its region identifier into `AZURE_REGION` in `worker/wrangler.toml` if different from `swedencentral`. Set `ALLOWED_ORIGINS` to a comma-separated list of exact origins including the scheme, without paths or trailing slashes. Redeploy the Worker after changing the list.
2. From the project root, run the following in PowerShell with a Cloudflare account on Workers Free. Enter the Speech key only at the secret prompt. The Worker returns 503 until configured.

   ```powershell
   Push-Location worker
   npx wrangler@4 login
   npx wrangler@4 deploy
   npx wrangler@4 secret put AZURE_SPEECH_KEY
   Pop-Location
   ```

3. In the GitHub repository under Settings → Secrets and variables → Actions → Variables, set `VITE_SPEECH_URL` to the deployed HTTPS Worker URL followed by `/speech`. Only this public URL belongs in Vite. Never put the key in the repository or client build.
4. Deploy the updated main branch. Try short, non-sensitive wishes in both languages and verify that the POST returns audio. Removing the variable and rebuilding restores device-only speech.

The Worker uses [Azure REST speech synthesis](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-text-to-speech) with Finnish Selma and US English Jenny. It accepts up to 500 characters and limits requests per IP to 10 per minute per Cloudflare location. Origin checks and rate limits reduce abuse, but anyone can call a public endpoint and exhaust its free quota. Longer wishes, service errors and quota exhaustion use device speech.

## Keeping old cards readable

Keep v1 decoding and its fixed test vector when adding new versions. The first symbol is the version, followed by two random salt symbols, the transformed message and three keyed check symbols. The code alphabet is Crockford Base32. One lowercase Finnish or English letter, space or exclamation mark costs one symbol. Uppercase costs two, and supported numbers and other punctuation cost three. Input is normalized to NFC.

This is a recreational cipher. The 10-bit salt can repeat, the 15-bit check can accept incorrect input, and code length reveals information. Avoid sensitive data.

## Verification

Run `npm test` for cipher tests. For browser tests, build first and run `npx playwright install chromium` then `npm run e2e`. To use an existing Microsoft Edge installation in PowerShell, set `$env:BROWSER_CHANNEL='msedge'` before running the browser tests. Tests use simulated speech. To check real audio, listen to a short draft in each language and try Stop and replay.
To exercise the cloud flow locally without credentials, set `$env:VITE_SPEECH_URL='https://speech.example.test/speech'` before both `npm run build` and `npm run e2e` in PowerShell. Playwright intercepts that URL. Afterwards run `Remove-Item Env:VITE_SPEECH_URL` and rebuild.
