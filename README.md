# CA DMV Practice Test

A simple, mobile-friendly web app for practicing the California DMV written driver's knowledge test.

- 200-question bank based on the California Driver's Handbook (Section 5 "An Introduction to Driving" onward)
- Choose a 20- or 45-question practice test; questions are drawn at random
- Each question has 1 correct answer and 2 incorrect answers, shuffled every time
- Tap an answer to select it, then **Submit answer**. You'll see whether you were right, with the correct answer highlighted, then tap **Next question**
- Score at the end (for example, 38/45), plus a review of missed questions
- No logins, no database, no time limit

## Project structure

```
server.js             Tiny static file server (no dependencies)
package.json          Start script for Railway
public/
  index.html          App markup
  styles.css          Styles (mobile-first)
  app.js              Test logic
  questions.json      The 200-question bank
  favicon.svg
```

## Run locally

Requires Node.js 18 or newer.

```bash
npm start
```

Then open http://localhost:3000

## Deploy to Railway

1. Push this folder to a GitHub repository (the files above should be at the repo root).
2. In Railway, choose **New Project → Deploy from GitHub repo** and pick the repo.
3. Railway detects Node.js and runs `npm start`. It sets the `PORT` variable automatically; the server listens on it.
4. In the service's **Settings → Networking**, click **Generate Domain** to get a public URL.

Optional: set the health check path to `/health` in Railway's service settings.

## Editing questions

All questions live in `public/questions.json`. Each entry looks like this:

```json
{
  "id": 1,
  "section": "An Introduction to Driving",
  "question": "How far before a turn should you start signaling?",
  "correct": "At least 100 feet",
  "incorrect": ["At least 25 feet", "At least 500 feet"]
}
```

Keep exactly two items in `incorrect`. The app shuffles answer order automatically, so the correct answer can always go in `correct`.

## Disclaimer

This is an unofficial study aid and is not affiliated with the California DMV. Rules change, so check the current handbook at https://www.dmv.ca.gov/portal/file/california-driver-handbook-pdf.
