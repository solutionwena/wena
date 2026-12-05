# WENA — Content platform: setup & deployment

Site: https://solutionwena.github.io/wena (GitHub Pages) · Firebase project: `wena-5946c` (Realtime Database + Auth only)

## What was added (existing pages and design are unchanged, apart from a "Content" nav link)
| Area | Files |
|---|---|
| Public content hub | `content.html`, `js/content.js`, `css/content.css` |
| Publication page (own URL `publication.html?id=<id>`, also reachable at `/content/<anything>-<id>`) | `publication.html`, `js/publication.js` |
| Admin dashboard (`/admin`) | `admin.html` (single self-contained file: CSS + JS inline; also `js/admin.js` and `css/admin.css` kept as readable sources) |
| Firebase helpers / config | `js/fb.js`, `js/firebase-config.js` |
| Contact form → email | `js/main.js` (updated), `functions/index.js` (`contact`) |
| View + share tracking, SEO page | `functions/index.js` (`track`, `publicationPage`) |
| Rules and hosting | `database.rules.json`, `firebase.json`, `.firebaserc` |

## 1. Insert the administrator UID and email (REQUIRED)
1. Firebase Console → Authentication → enable **Google** and **Email/Password** sign-in. Under *Users* create your admin user (or sign in once with Google), then copy its **User UID**.
2. In `database.rules.json`, replace every `REPLACE_WITH_ADMIN_FIREBASE_UID` with that UID and every `REPLACE_WITH_ADMIN_EMAIL` with your admin email.
3. Authentication → Settings → **Authorized domains**: make sure `solutionwena.github.io` is listed.
There is no public admin registration page. Enable only the sign-in methods you need and do not let others register.

## 2. Paste the rules
- **Realtime Database**: Console → Build → Realtime Database → **Rules** tab → paste the whole of `database.rules.json` → **Publish**. (Create the database first if needed.)
Firebase Storage is **not used**: images are hosted on imgbb and only their URLs are stored in the Realtime Database, so there is no Storage rule to set. (Do not enable Storage.)
Or deploy the rules from the CLI: `firebase deploy --only database`.

## 3. Deploy functions and hosting (needs the Blaze plan for Cloud Functions)
```
npm i -g firebase-tools && firebase login
cd functions && npm install && cd ..
firebase functions:secrets:set GMAIL_USER            # the Gmail address that sends mail, e.g. solutionwena@gmail.com
firebase functions:secrets:set GMAIL_APP_PASSWORD    # Google Account > Security > 2-Step Verification > App passwords
firebase deploy
```
Contact messages are emailed to `solutionwena@gmail.com` and also saved in `/contactMessages` (admin-only).
If your Realtime Database is not the default us-central1 instance, uncomment `databaseURL` in `js/firebase-config.js`.

## 4. imgbb key
Your key is in `js/firebase-config.js`. **Anything in frontend code is visible to anyone who opens the page source**, so someone could use your imgbb quota. Recommended: regenerate the key at imgbb.com once the site is live, and move uploads to a Cloud Function if you see abuse. imgbb cannot delete images through the dashboard, so deleting a publication does not delete its image on imgbb.

## 5. Database structure (adapted for security)
```
/admins/{uid}                      optional, read-only to its owner
/categories/{categoryId}           {name, order}                        public read, admin write
/publications/{id}                 full record incl. drafts             ADMIN ONLY
/publicPosts/{id}                  public copy, only when published     public read, admin write
/comments/{commentId}              {publicationId, visitorName, message, createdAt, status, visitorId}
                                   visitors may create (status "pending" only); admin reads/moderates
/publicComments/{pubId}/{id}       approved comments only               public read, admin write
/statistics/{pubId}                {views, shares, comments, shareBreakdown}  public read, written ONLY by Cloud Functions/admin
/viewSessions, /shareSessions, /rateLimits   server-only (Admin SDK)
/contactMessages/{id}              server-only write, admin read
```
Drafts never reach `/publicPosts`, so they are not publicly readable. Counters are written only by the `track` function (de-duplicated per visitor: 1 view / 24 h, 1 share action per channel / hour), never directly by visitors.

## 6. First run
Open `https://solutionwena.github.io/wena/admin.html`, sign in. The categories Insights, News, Blog and Updates are created automatically on the first admin login; manage them under **Categories**.

## 7. Still requires configuration
Authentication providers · admin UID/email in `database.rules.json` · Blaze plan · Gmail app password secrets · imgbb key rotation · real contact details and legal text placeholders · sitemap lists static pages only (publications are discoverable via the content hub).

## 8. Test status
Tested here only with an in-memory mock of Firebase (UI logic: listing, publication page, XSS-safe rendering, comment validation and moderation, view/share calls, admin publish/edit/delete, statistics, contact payload). **Not tested against live Firebase**: Security Rules, Authentication, Cloud Functions, email delivery and imgbb uploads. Test those after deployment (a checklist is in the chat reply).

## 9. Notes after the first live review (Dec 4)
- **Publication pages**: cards now link to `publication.html?id=<id>`, which works on any static host without extra configuration. `/content/**` is rewritten to `publication.html` in `firebase.json` (no Cloud Function needed). The `publicationPage` function (rich link previews for WhatsApp/Facebook) is optional: to use it, change that rewrite to `{"source":"/content/**","function":"publicationPage"}`, and make sure `SITE` in `functions/index.js` is your real live domain.
- **Views, shares and the contact form need the Cloud Functions** (`track`, `contact`). Until they are deployed (Blaze plan, step 3), counters stay at 0 and the contact form shows an error. Nothing else depends on them.
- **404 page** now works at any URL depth (`<base href="/">`).
- **Google Analytics** (`G-RH7VZ3258M`) is loaded on every public page, not on `/admin`. Update the Privacy Policy cookie paragraph and add a consent banner if your audience requires it.
- **Domain**: `SITE` in `build.py` is `https://solutionwena.web.app` (canonical/OG URLs and `sitemap.xml`). If your live domain is `wena-5946c.web.app`, change it and run `python3 build.py`.
- Website and email are now shown in the footer and on the Contact page; location and social links are hidden until you provide them.


## 8. GitHub Pages notes (current hosting)
- No backend: Cloud Functions / Hosting rewrites (`/api/track`, `/api/contact`, `/content/**`, `/admin`) do not exist. Views, shares and comments are written straight to the Realtime Database (rules allow +1 steps only). The admin is at `/wena/admin.html`.
- **Republish `database.rules.json`** (with the admin UID/email) after every update of this file.
- Authentication > Settings > Authorized domains: add `solutionwena.github.io`.
- Contact form: saved in `/contactMessages` and e-mailed through FormSubmit. The first submission sends an activation e-mail to solutionwena@gmail.com: click its link once.
- Comments are published immediately; the admin can delete them under Comments.
- PWA: `manifest.webmanifest`, `sw.js`, `offline.html`, `assets/icons/`. Bump `VERSION` in `sw.js` after each deployment so visitors get the new files.
- `build.py` regenerates most pages. `index.html`, `service-ai-automation.html` and `publication.html` are hand-maintained: do not let a rebuild overwrite them without merging.
