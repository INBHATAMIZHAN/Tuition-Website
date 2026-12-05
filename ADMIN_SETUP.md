# Admin panel — setup & notes

## Opening it
Go to **`https://<your-site>/admin`** (type it in the address bar — there is no link to it anywhere on the public site, it is not in the menu, the sitemap or robots.txt, and the page is marked `noindex`).

| | |
|---|---|
| Username | Set `ADMIN_USERNAME` in the server environment |
| Password | Set `ADMIN_PASSWORD` in the server environment |

The check happens **on the server** (`src/lib/admin-auth.functions.ts`); the password is not in the browser code. A successful login sets a signed, HttpOnly cookie that lasts 8 hours.

> **Configure credentials before opening `/admin`.** There are no committed default credentials. Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` as server environment variables (and optionally `ADMIN_SESSION_SECRET`, using a long random value). For local development, set them in the shell before starting the dev server; on a host, add them as deployment secrets.

## What the admin can do
* **New Joinings** – every request from the “New Joining” form with the child's photo, parent phone, payment screenshot. Search them, **Edit details** (name, standard, school, phone, student photo, payment screenshot, advance paid, transaction, status), check the payment, then **Add to tree**: the details and photo are pre-filled; fix anything, confirm, and the child appears on the Tree of Knowledge (desktop and phone) on the first free branch.
* **New Joining Page** – the public New Joining page itself: top picture, heading, teacher picture/name/role/welcome bubble, form heading and text, advance amount (also the UPI amount), payment/submit button text, and the thank-you page (heading, message, picture). Uses the same *Save & publish* bar.
* **Students** – each profile opens with three tabs:
  * **Profile** – photo, name, standard, school, attendance, strengths, teacher's note, monthly fee amount and status, hide/show.
  * **Performance table** – a form (no JSON): school/year/STD header, then add, edit or delete each exam (I Mid Term … Annual) with dates, marks per subject, grades, total (auto-calculated from the first five subjects, still editable), rank and signatures. This is what parents see under “Overall Performance”.
  * **Fee records** – the payment history for that child. Monthly UPI submissions appear as pending; compare the optional UPI reference against your bank records, then use **Verify & mark paid** to confirm the payment and update the public profile together. Monthly fee payments do not ask for a screenshot. Add cash/bank payments, edit or delete records, or use “Mark this month paid / not paid” for manual adjustments.
  Records save immediately; **Save profile** saves the Profile and Performance tabs. You can also add a student by hand, reorder, hide/show or delete.
* **Tree Layout** – drag portraits to new spots for **desktop/tablet** and **phone** separately, or pick “Branch 1…N” from the list. Dropping on an occupied branch swaps the two children. Press **Save layout**.
* **Homepage** – hero text/buttons/picture, “Our Focus” cards (icons, text, add/remove/reorder), “Our Learners” text and round pictures, footer.
* **Quotes** – add, edit, reorder, delete the rotating quotes (Tamil works too).
* **Style & Images** – accent / background / text colours, heading & body fonts, corner roundness, the Tree page heading and the desktop + phone tree pictures.

Content tabs have a **Save & publish** bar; changes go live for all visitors immediately.

## Firebase rules — please read
The website talks to Firebase straight from the browser (that is how the project was built). The admin login protects the *admin screen*, but **what Firebase itself accepts is decided by your Firestore/Storage rules**, which are not part of this code. Two ways to run:

1. **Quick start (works with open/test rules).** Nothing to configure. This is for testing only: open rules let clients bypass admin payment verification and may expose or allow changes to student/admission data.
2. **Locked down (recommended, especially before accepting payments).**
   1. Firebase console → Project settings → Service accounts → *Generate new private key*.
   2. Put the **entire JSON** into a server secret named `FIREBASE_SERVICE_ACCOUNT_JSON` (same place you keep `GOOGLE_API_KEY`).
   3. Paste `firestore.rules.example` into Firestore → Rules, and `storage.rules.example` into Storage → Rules, and publish. The Firestore example allows public payment submissions as pending only; only an admin can mark one paid.
   
   After this, logging in at `/admin` also signs the browser in to Firebase as the admin (custom token with an `admin` claim). Visitors can still submit the admission form, upload screenshots and pay fees, but only the admin can edit students/site content or read admissions.

If you see *“Permission denied by Firestore/Storage rules”* in the panel, your current rules block the new `site` collection or the `students/` and `site/` upload folders — use option 2.

Monthly UPI links and QR codes cannot report transfer completion to the website. Fee submissions therefore remain pending until an administrator checks the payment and verifies it in the Fee records panel.

Notes
* Parents' phone numbers stay in the admission record; they are **not** copied into the public student profile.
* On phones, the painted tree has 8 painted “hooks”. Swapping students between hooks is clean; dragging a portrait off a hook leaves the painted ring behind (new students use extra hooks 9–14 that have no painted ring).
* The desktop editor is shown at the same shape as the live page on a wide screen; on narrower laptop/tablet widths the live page crops the tree picture slightly differently, so check the result on the real page after saving.
* This was written without being able to install packages or run the app (no network in my environment), so please run `bun install && bun run dev` (or `npm install && npm run dev`) once and try `/admin` before deploying.
