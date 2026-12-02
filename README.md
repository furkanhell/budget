# Budgie: setup guide

Your own expense app. It has no AI, and your data stays only on your iPhone.

You get **two files**:
- **budgie-app.zip**: the app itself (no personal data inside, safe to put online)
- **money-start.json**: YOUR data (cards, scheduled payments, baby list, Spendee history).
  **Never upload this one to GitHub.** You only open it on your phone.

---

## Step 1: Put the app online (once, ~15 minutes, on a computer)

1. Go to **github.com** and create a free account (or sign in).
2. Top right **+** → **New repository**
   - Name: `budget`
   - Public
   - Click **Create repository**
3. On the new page click **uploading an existing file**.
4. Unzip `budgie-app.zip` on your computer, then drag **everything inside the folder**
   (index.html, app.js, dict.js, sw.js, manifest.webmanifest, the `assets` folder, README.md)
   into the upload box → **Commit changes**.
5. In the repository: **Settings** → **Pages** (left menu)
   - Source: **Deploy from a branch**
   - Branch: **main**, folder **/ (root)** → **Save**
6. Wait 1–2 minutes. Your app address appears at the top of the Pages page, like:
   `https://YOUR-NAME.github.io/budget/`

## Step 2: Install it on your iPhone

1. Open that address in **Safari** (not Chrome).
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. From now on, **always open "Budgie" from the home screen icon.**
   (The home-screen app keeps its own data, separate from Safari tabs.)

## Step 3: Load your data (once)

1. Get `money-start.json` onto your phone: AirDrop it, or save it to **iCloud Drive** (Files app).
2. Open Budgie from the home screen → **Load my start file** → pick the file in Files.
3. On Home, tap **"Check your account balances"** and type today's balance for
   Garanti Bonus, Enpara and Cash (your credit cards already match your bank).
4. Optional: **More → Face ID lock → Turn on**.
5. Delete `money-start.json` from iCloud Drive afterwards if you like. The data is now in the app.

## Step 4: Quick add with Back Tap (optional)

1. Open the **Shortcuts** app → **+** → add action **Open URLs**
   → URL: `https://YOUR-NAME.github.io/budget/#add` → name it "Add expense".
2. **Settings → Accessibility → Touch → Back Tap → Double Tap** → choose "Add expense".
   Double-tap the back of your iPhone and Quick add opens.

## Backups

- **More → Back up now** saves a file. Choose **Save to Files → iCloud Drive**.
- The app reminds you on Home when the last backup is older than a week.
- **More → Restore from backup** brings everything back (for example on a new phone).

## Updating the app later

When I send you a new version, upload the changed files to the same GitHub repository
(**Add file → Upload files**, replacing the old ones). Your data on the phone is not touched.

## What's in version 1

- Home: your cards (debt + available, or balance), latest spendings, upcoming payments (next 30 days)
- Quick add: expense / income / transfer, pick card and currency (₺ $ €, never converted), date,
  category, Turkish → English word suggestions, taksit, trip tag
- Card pages: limit, statement due, next statement, instalments, "Mark statement paid", "Check statement"
- Month: earned / spent / invested / left, spending by card, category limits (alerts at 80% and 100%)
- Baby: fund, shopping list by area or by month, bought / gift / to buy, monthly costs after birth
- More: accounts (add, edit, archive, restore, reorder, card image), scheduled payments and loans
  (auto 1/6, 2/6…), categories and limits, trips, exchange rates, Face ID, backup

**Not yet:** phone notifications when the app is closed. That needs a small free push service,
which is the next update.
