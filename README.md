# SustainaKit website – Vercel + Supabase

This is the whole SustainaKit website, with the same design and pages as the prototype. It also adds what the Toolkit needs:

| Feature | Where |
|---|---|
| All prototype pages (home, about, partners, handbook, toolkit, news, contact, interactive Module 1, tests 1–4) | `*.html` |
| Everything, including the tests, is open **without an account**. Only project partners log in (at `admin.html`) | `quiz.js`, `account.html` |
| Tests scored **on the server** (the answer key never reaches the browser). The score is saved anonymously for the statistics. A score ≥ 70 % gives a printable certificate with a completion code, available right after the test | `quiz.js`, `supabase/schema.sql` |
| Partner accounts, and accounts created before the tests were opened: earlier results, profile, password change, account deletion (GDPR) | `account.html` |
| Learner / Teacher modes in the interactive activities (Module 1: `interactive.js`; Modules 2–4: `activities.js`, texts in `activities-data.js`). Activities count as "opened" and "completed" | `interactive.js` |
| Tracking of visits, downloads, video plays, activities and test starts, **anonymous and logged-in separately**. No cookies and no stored IP addresses | `js/sk.js` |
| 5 languages (EN, SK, ES, IT, EL): language switch in the menu, translated interface, and Toolkit texts per language edited by partners | `i18n/*.json`, `admin.html` |
| Partner area: statistics with filters (period, language, country, role), CSV export, print to PDF | `admin.html` |
| Partner roles: **project manager** (everything, all languages) and **language editor** (edits one language) | `admin.html` → Staff |

Everything runs on free plans (non-commercial use): **Vercel Hobby** hosts the website and **Supabase Free** provides the database, accounts and e-mails.

---

## 1. Create the Supabase project (about 10 minutes)

1. Go to <https://supabase.com>, sign up (GitHub login works) and click **New project**.
   * Name: `sustainakit`. Region: **Central EU (Frankfurt)**, so the data stays in the EU. Save the database password somewhere safe.
2. When the project is ready, open **SQL Editor → New query**. Paste the whole content of `supabase/schema.sql` and click **Run**.
3. Open a new query, paste `supabase/seed.sql` (the four English tests) and click **Run**.
   * A database created before the tests were opened to everyone needs `supabase/open-tests.sql` once (paste, **Run**). It deletes nothing.
4. **Authentication → Sign In / Providers → Email**: keep *Email* enabled and **Confirm email ON**. Set the minimum password length to 8. Turn **Allow new users to sign up** off: visitors need no account and partners are invited.
5. **Authentication → URL Configuration**:
   * Site URL: `https://YOUR-SITE.vercel.app` (or your own domain later)
   * Redirect URLs: add `https://YOUR-SITE.vercel.app/**`
6. **Project Settings → API**: copy the **Project URL** and the **anon / public key** (also called the "publishable" key) into `js/config.js`:

   ```js
   window.SK_CONFIG = {
     SUPABASE_URL: 'https://abcdefgh.supabase.co',
     SUPABASE_ANON_KEY: 'eyJhbGciOi…'
   };
   ```

   This key is meant to be public. The rules in `schema.sql` decide what it can do. **Never** put the `service_role` key in the website.

### E-mails (only for partner invitations and password resets)

Supabase's built-in mailer is for testing only: it sends just a few e-mails per hour. If that is not enough for the partners, connect a free SMTP service:

* **Brevo** (300 e-mails/day free) or **Resend** (3,000/month free). Create an account, verify the sender domain or address, and copy the SMTP details.
* In Supabase: **Authentication → Emails → SMTP Settings** → enable custom SMTP. Enter host, port, user and password. Sender: e.g. `noreply@sustainakit.eu`, name "SustainaKit".
* Optional: in **Authentication → Emails → Templates**, translate the "Invite user" and "Reset password" texts.

## 2. Put the website online with Vercel (about 5 minutes)

1. Create a GitHub repository (e.g. `sustainakit-site`) and upload the contents of this folder, including the hidden `.github` folder.
2. Go to <https://vercel.com>, log in with GitHub, click **Add New → Project** and import the repository.
   * Framework preset: **Other**. No build command, no output directory (it is a plain static site).
3. Click **Deploy**. You get an address like `https://sustainakit-site.vercel.app`. Put that address in the Supabase URL Configuration (step 1.5).
4. Optional: add your own domain (e.g. `sustainakit.eu`) in Vercel → Project → **Settings → Domains**, then update the Supabase URLs again.

Every later change pushed to GitHub is published automatically.

## 3. Make yourself the first project manager

1. In Supabase, open **Authentication → Users → Add user → Create new user**, enter your e-mail and a password.
2. In Supabase **SQL Editor** run (with your e-mail):

   ```sql
   insert into public.staff (user_id, role)
   select id, 'manager' from auth.users where email = 'YOUR-EMAIL@example.org';
   ```

3. Open `/admin.html` on the site and log in: an **Admin** link appears in the menu. Under **Admin → Staff** you can now give other partners their role. Invite them first (**Authentication → Users → Add user → Send invitation**, with the redirect to `/account.html`), then enter their e-mail:
   * **Project manager**: all statistics, exports with e-mail addresses, all languages.
   * **Language editor** (e.g. SK for TOPCOACH, ES for MCC, IT for ENGIM/LULA, EL for AKEP/PFSD): edits the Toolkit texts of their language and sees anonymous statistics.

## 4. Add the large media files

The prototype's videos and the two big PDFs were too large to copy out of the prototype artifact. Copy them from your own files into these folders before uploading to GitHub (the names must match exactly):

```
videos/module-1-food-waste.mp4   (still missing: the pages show its poster image until it is added)
videos/module-1.mp4
videos/module-2.mp4
videos/module-3.mp4
docs/SustainaKit-Toolkit.pdf
docs/SustainaKit-Good-Practices-Handbook.pdf
```

The GitHub website accepts files up to 25 MB. `module-3.mp4` (about 30 MB) needs **GitHub Desktop** or `git`, which accept up to 100 MB per file. Video posters, the infographic and the newsletters are already included.

## 5. Translating the Toolkit (partners)

* **Interface texts** (buttons, account, tests): `i18n/sk.json`, `es.json`, `it.json` and `el.json` hold AI draft translations. Ask a native speaker to check them and correct the text on the right of each line.
* **Module texts**: in **Admin → Toolkit texts**, choose the module and language and click **Start from English**. Translate the text and click **Save**. There are three boxes:
  * *Module card*: the HTML of the module on the Toolkit page.
  * *Self-assessment test*: JSON. Translate `title`, `intro`, `about`, and in each question `q`, `opts`, `items`, `catnames`, `left`, `right`, `fb`, `key`, `topic`. **Do not change** `type`, `a`, `cats` or `rkeys`, because they are the answer key.
  * *Interactive activity texts* (Module 1 only): JSON.
  
  Anything not translated is shown in English, with a short note to the visitor.
* The other pages (About, Partners, News…) are in English, like the prototype. The menu is translated.

## 6. Statistics and reporting

**Admin → Statistics** shows, for the period and filters you choose:
* registered accounts (learners and teachers), by country and language. Without public registration these numbers no longer grow;
* per module: test starts, attempts, attempts without an account, passed attempts, average score;
* downloads, video plays, activities opened and completed, and lessons run in teacher mode, each split into **anonymous** and **logged in**;
* website visits against the target of 2,000 (arrivals from elsewhere; moving between pages, reloads, robots and logged-in partners do not count);
* a day-by-day table.

Use **Participants / Test results / Usage events (CSV)** for Excel, and **Print / PDF** for a PDF of the report.

## 7. Privacy notes

* A test taken without an account stores only the module, language, score and time, not the person or the answers.
* Accounts store e-mail, role, country, optional school, language, consent time and test results.
* Usage tracking stores no IP addresses and sets no cookies. A visitor is identified by a hash of IP, browser and date that changes every day, and the same action within 30 minutes is counted once. Visits are recognised from the referring page, so nothing is stored in the browser.
* People with an account can delete it and all their results themselves (My account → Delete my account).
* Login keeps a session in the browser's local storage. Unticking "Keep me logged in" keeps it only until the browser is closed. Mention this in the cookie and privacy policy.

## 8. Free-plan limits

* **Supabase Free**: 500 MB database (enough for many thousands of participants) and 50,000 monthly active users. A free project is **paused after 7 days without activity**. The included GitHub Action (`.github/workflows/keep-supabase-awake.yml`) pings it every 3 days. Enable Actions in the GitHub repository if asked.
* **Vercel Hobby**: for non-commercial projects. It includes 100 GB traffic per month, which is plenty, even with the videos.

## Files

```
index.html … toolkit.html, news-*.html   prototype pages (design unchanged)
test-module-1..4.html                     tests (questions are loaded from Supabase, without answers)
interactive-module-1.html                 interactive activities (Learner / Teacher)
account.html, admin.html                  accounts and partner area
style.css, css/app.css                    prototype design + styles for the new parts
main.js, interactive.js, quiz.js          prototype scripts (tests now scored on the server)
js/config.js                              ← your Supabase URL and anon key
js/sk.js                                  languages, login state, tracking, certificate
js/account.js, js/admin.js                account page and partner area
js/vendor/supabase.js                     Supabase client library (v2.120.1)
i18n/*.json                               interface translations
data/activities-1-en.json                 English activity texts (starting point for translations)
supabase/schema.sql, supabase/seed.sql    database, security rules, functions, English tests
supabase/open-tests.sql                   one-time update of an older database: tests without an account, visits
vercel.json                               security headers and caching
```
