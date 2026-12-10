# E00 — Owner Setup Guide (step by step)

> Everything the product owner must do to close **E00**. Work top to bottom. Each step says **where to click**, **what to enter**, and **what to send back** to the assistant.
> 🔒 **Never paste secrets** (tokens, secret keys, passwords, `SESSION_SECRET`) into chat, issues or commits. Only send the values marked **Share**.
> Created 2026-12-10 · Status of each task: [LIFECYCLE-SUMMARY → E00](LIFECYCLE-SUMMARY.md)

## Order and time

| # | Task | Time | Depends on |
|---|---|---|---|
| 0 | GitHub token clean-up + first push (ISS-005) | 10 min | — |
| 1 | Cloudflare account + 2FA (E00-S02-T01) | 10 min | — |
| 2 | R2 + bucket (T02) | 10 min | 1 |
| 3 | R2 API tokens (T03) | 10 min | 2 |
| 4 | D1 databases (T04) | 5 min | 1 |
| 5 | Pages project from GitHub (T05) | 10 min | 1, 0 |
| 6 | Google OAuth client (T07) | 15 min | 5 (needs the Pages URL) |
| 7 | GA4 property (T08) | 10 min | 5 |
| 8 | `SESSION_SECRET` + R2 secrets in Pages (T09, T03) | 10 min | 3, 5 |
| 9 | Data source and licence (E00-S03) | 30 min + waiting for reply | — |

---

## 0. GitHub: revoke the exposed token, push with a new fine-grained token

The `brightselva` login on this Mac uses a **classic token with very broad scopes** (admin:org, admin:enterprise, delete:packages…). If it is the same token that was pasted in chat on 2026-12-09, treat it as exposed.

1. github.com (signed in as **brightselva**) → profile picture → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)** → **Delete** the token you used.
2. **Fine-grained tokens** → **Generate new token**:
   - Name `vooruit-dev`. Expiration **90 days**. Resource owner **brightselva**.
   - Repository access: **Only select repositories** → `vooruit`.
   - Repository permissions: **Contents: Read and write**, **Pull requests: Read and write**, **Workflows: Read and write** (needed for CI in E01). Metadata is read-only automatically.
   - **Generate**, then copy the token into your password manager.
3. In Terminal, give the GitHub CLI the new token (it's used for opening PRs):
   ```bash
   gh auth login --hostname github.com
   ```
   Choose **HTTPS** → **Y** → **Paste an authentication token** → paste the new token.
4. **First push for this repo.** The repo is already set to use *only its own* keychain entry and to commit as `brightselva`. Run:
   ```bash
   cd ~/Documents/openreplay && git push
   ```
   When asked `Password for 'https://brightselva@github.com'`, paste the **new token**. macOS Keychain stores it **for this repository only**. After this, the assistant can commit and push without any token in chat.
5. (Optional) For your other projects that use the `BrightSelvaKumaran` account: `gh auth switch --user BrightSelvaKumaran`. Switch back with `gh auth switch --user brightselva` before asking the assistant to open Vooruit PRs.

**Share:** "done". Nothing else.

---

## 1. Cloudflare account + 2FA (E00-S02-T01)

1. Go to **dash.cloudflare.com/sign-up** and sign up with the email you want to own Vooruit's infrastructure.
2. Verify the email.
3. **Profile icon → My Profile → Authentication → Two-Factor Authentication** → set up an authenticator app → **save the backup codes** in your password manager.
4. Find your **Account ID**: **Workers & Pages → Overview**, right sidebar "Account ID" (or the 32-character id in the dashboard URL).

**Share:** Account ID.

## 2. R2 and the private bucket (E00-S02-T02)

1. Sidebar → **R2 Object Storage** → **Purchase R2 / Add R2 subscription** → add a card. The free tier covers 10 GB and 10M reads a month, so you pay nothing.
2. **Create bucket**:
   - Name: `vooruit-market-data`
   - Location: **Provide a location hint → Asia-Pacific (APAC)**
   - Default storage class: **Standard**
3. Open the bucket → **Settings**:
   - **Public access → R2.dev subdomain: Disabled** (leave it)
   - **Custom domains: none** (don't add one; it would make the data public)

**Share:** bucket name (if different).

## 3. R2 API tokens (E00-S02-T03)

R2 → **Manage R2 API tokens** (or **API → Manage API tokens**) → **Create API token**. Make **two**:

| Token name | Permission | Bucket | Used by |
|---|---|---|---|
| `vooruit-app-read` | **Object Read only** | `vooruit-market-data` only | The app (signs download links) |
| `vooruit-pipeline-rw` | **Object Read & Write** | `vooruit-market-data` only | The data upload tool on your Mac (only after E00-S03 allows publishing) |

Each shows an **Access Key ID** and **Secret Access Key** once. Save both pairs in your password manager. You enter `vooruit-app-read` into Pages in step 8.

**Share:** nothing (these are secrets).

## 4. D1 databases (E00-S02-T04)

1. **Workers & Pages → D1 SQL Database → Create database**.
2. Name `vooruit-db`, location hint **Asia-Pacific** → Create.
3. Repeat for `vooruit-db-preview`.
4. Open each one and copy its **Database ID**.

**Share:** both Database IDs.

## 5. Pages project connected to GitHub (E00-S02-T05)

1. **Workers & Pages → Create → Pages → Connect to Git**.
2. Install the **Cloudflare Workers and Pages** GitHub app on the **brightselva** account with **Only select repositories → vooruit**.
3. Pick `brightselva/vooruit` and set:
   - Project name: `vooruit` (if it's taken, use what Cloudflare suggests and tell the assistant)
   - Production branch: `main`
   - Framework preset: **React (Vite)** · Build command `npm run build` · Output directory `dist`
4. **Save and Deploy.** ⚠️ The first build will **fail**, because there is no app code yet (it arrives in E01). That's expected and harmless.
5. Note your URL: `https://<project>.pages.dev`.

**Share:** project name + `*.pages.dev` URL.

## 6. Google sign-in client (E00-S02-T07)

1. **console.cloud.google.com** → project picker → **New project** → name `vooruit` → Create, then select it.
2. **Google Auth Platform** (APIs & Services → OAuth consent screen) → **Get started**:
   - App name **Vooruit**, support email = yours → Audience **External** → contact email → agree → **Create**.
3. **Data access → Add or remove scopes**: tick only `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile` → Save. These are basic scopes, so Google needs no security review.
4. **Audience**: while testing, keep **Testing** and add your own Gmail addresses as **Test users**. Before launch (E12) press **Publish app → In production**.
5. **Clients → Create client** → Application type **Web application** → name `Vooruit Web` → **Authorized JavaScript origins**:
   ```
   http://localhost:5173
   http://localhost:8788
   https://<project>.pages.dev
   https://develop.<project>.pages.dev
   ```
   (No redirect URIs are needed.) → **Create**.
6. Copy the **Client ID** (`…apps.googleusercontent.com`). The app doesn't use the client secret, so ignore it and never share it.

**Share:** Client ID.

✅ **Done 2026-12-10** (client ID recorded in `wrangler.toml` and `.env.example`). Before launch, check the authorised JavaScript origins include the final `*.pages.dev` URL.

## 7. Google Analytics 4 (E00-S02-T08)

1. **analytics.google.com → Admin → Create → Account** "Vooruit" → **Property** "Vooruit", time zone India, currency USD → business details → **Create**.
2. **Data stream → Web** → URL `https://<project>.pages.dev`, name `Vooruit Web` → Create.
3. Copy the **Measurement ID** (`G-XXXXXXXXXX`).
4. Privacy settings:
   - **Admin → Data collection → Google signals: Off**
   - **Data retention: 14 months**
   - Consent Mode is handled in the app's code.

**Share:** Measurement ID.

## 8. Secrets in Cloudflare Pages (E00-S02-T09, and the app half of T03)

1. Make two different random secrets in Terminal (run it twice):
   ```bash
   openssl rand -base64 48
   ```
2. **Workers & Pages → vooruit → Settings → Variables and Secrets → Add**. For **Production**, add:

   | Type | Name | Value |
   |---|---|---|
   | Secret | `SESSION_SECRET` | first random value |
   | Secret | `R2_ACCESS_KEY_ID` | from `vooruit-app-read` |
   | Secret | `R2_SECRET_ACCESS_KEY` | from `vooruit-app-read` |

3. Repeat for **Preview**, with the **second** random value as `SESSION_SECRET` and the same R2 values.
4. Don't save the random values anywhere else. They can always be regenerated.

**Share:** "secrets set". Never the values.

---

## 9. E00-S03 — Data source and licence

### Why this matters
The data in `~/Desktop/CHARTDATA` came from an **MT5 demo account**. Demo terms from brokers (for example Pepperstone, FOREX.com/StoneX, TMS) typically grant **personal, non-commercial use only** and **forbid redistributing or publishing the data**. MetaQuotes publishes no data licence for its own demo server. Serving this data to the public, even for free, counts as redistribution. **Until you have written permission, the data stays on your Mac for development only.** The pipeline will never commit or upload it.

### Step 9.1: identify the server (E00-S03-T03)
In MT5: **Navigator → Accounts** (or **File → Login to Trade Account**). The server name looks like `MetaQuotes-Demo` or `<Broker>-Demo` / `<Broker>-Server`. Also note the company name in **Help → About** or the account's welcome email.

**Share:** server name + company.

### Step 9.2: read the terms and ask (E00-S03-T04)
1. Find that company's **demo account terms** or **platform terms** and look for "redistribute", "publish", "commercial" and "personal use".
2. Email their support or legal team (for MetaQuotes: the Service Desk on mql5.com). Template:

> **Subject:** Permission to display historical M1 prices from your MT5 demo server in a free educational app
>
> Hello, I'm building **Vooruit**, a free browser-based tool for practising trading on historical data. Users must sign in, and nothing is sold. I'd like to display historical **M1 OHLC prices (Jan 2023 onward) for EURUSD, GBPUSD, USDJPY, USDCAD, USDCHF, AUDUSD, NZDUSD, XAUUSD and XAGUSD**, exported from your MT5 demo server **[server name]**, inside the app, with attribution to [company]. Users could view and replay the data but not download raw files in bulk.
> Could you confirm whether this is permitted, and under which terms or attribution? If it isn't, do you offer a licence for this use?
> Thank you, [name]

3. Save every reply in your records (not in the public repo).

### Step 9.3: decide the launch route (E00-S03-T02, together with the assistant)

| Route | What users get | Legal | Cost | Effort |
|---|---|---|---|---|
| **A. Permission granted** | Built-in data, zero setup (the original plan) | ✅ with written permission | $0 | As planned |
| **B. Bring your own data at launch** | Users export M1 CSV from **their own** MT5 (any broker) and import it. A guided tutorial helps. The data stays in their browser. | ✅ Vooruit distributes nothing | $0 (R2 not even needed for data) | Moves the MT5-CSV part of E14 into Phase 1 (+3–4 days). The parser and validation already exist in E02. |
| **C. Licensed data vendor** | Built-in data | ✅ with a contract | Usually a paid licence, which conflicts with the $0 budget | Vendor search + contract |

**Recommended:** start **B** now, so the launch never depends on a reply, and keep pursuing **A**. If permission arrives, built-in data is added without changing the app's data model.

**Share:** your choice of route, plus any reply you receive.

---

## When you're done

Send the assistant:
- **Values to share:** Account ID, bucket name, D1 IDs, Pages project and URL, Google Client ID, GA4 Measurement ID.
- **Confirmations:** "secrets set", "token revoked + first push done".
- **Data:** the MT5 server name and company, and your data route.

The assistant records these in [PROJECT-SUMMARY §Configuration register](PROJECT-SUMMARY.md#configuration-register-non-secret-values-only), marks the tasks DONE in LIFECYCLE-SUMMARY, and E00 closes. Then E01 and E02 begin.
