# Dead Pixel AI

Dead Pixel AI is the branded chat assistant for Dead Pixel International. This repository contains a responsive chat website and a server-side API function. The OpenAI API key stays on the server and is never sent to the browser.

## Run locally

Requirements: Node.js 20+ and a Vercel account/CLI.

1. Install the Vercel CLI: `npm install --global vercel`
2. In the project folder, run `vercel dev`.
3. Set `OPENAI_API_KEY` in the Vercel project environment (or a local `.env.local` file) before testing. Never commit `.env.local` or share your key.

## Publish on Vercel

1. Create a Vercel account and choose **Add New → Project**.
2. Import `kenrixter808/deadpixel-ai` from GitHub.
3. In the project settings, add the environment variable `OPENAI_API_KEY` with your own OpenAI API key. Optionally add `OPENAI_MODEL` (defaults to `gpt-4o-mini`). Add it for the Production environment.
4. Deploy. Vercel will build the static site and deploy `api/chat.js` as a serverless function. Your live URL will appear in the Vercel project dashboard.
5. Test a chat message on the live site. Add a custom domain from Vercel's project settings if desired.

The GitHub repository alone does not provide the AI model or API usage. You need an OpenAI API account with billing enabled; API charges may apply. Keep your key private and set usage limits in your provider account. Do not put the key in `index.html`, `app.js`, or any public GitHub file.

## Customize

- Edit the assistant identity and rules in `api/chat.js` (`SYSTEM_PROMPT`).
- Change the appearance in `styles.css`.
- Edit the page content in `index.html`.

## Security note

The API function validates requests and keeps the provider key server-side. Before sharing widely, configure provider usage limits and consider adding rate limiting/abuse protection to the endpoint.

## License

MIT. See [LICENSE](LICENSE).
