# Nahid Hasan, Portfolio

My portfolio with its own Admin panel. Every text, picture, project and certificate is changed in the Admin panel, without touching the code.

**Live:** https://nahidhasan00619.vercel.app

## What it does

**For visitors**
- One page with experience, projects, certifications, skills, education and contact, plus full lists
- Dark by default, light with one click
- Smooth scrolling and movement while scrolling, switched off for people who asked their device for less movement
- Opens at once: the pages are ready made, and they stay online when the database does not answer
- Contact form, CV download, share picture for LinkedIn and WhatsApp

**For me (`/admin`)**
- Add, change, sort and delete everything, with a live view of how visitors see it
- Three colour sets for the whole site
- The boxes on the first screen: show, hide, sort, change the text, add own ones
- Undo after deleting, and a trash that keeps things for 30 days
- Backup as one file, plus an automatic copy of the last 7 days with changes
- Inbox for the messages from the contact form

## Built with

Next.js 16, React 19, MongoDB Atlas, Cloudinary, NextAuth. Hosted on Vercel.

## Settings

In Vercel under *Settings → Environment Variables*. On a computer in a file `.env.local`, which never goes to GitHub.

| Name | Needed | What it is |
|---|---|---|
| `MONGODB_URI` | yes | Connection string from MongoDB Atlas |
| `NEXTAUTH_SECRET` | yes | A long random text |
| `NEXTAUTH_URL` | yes | Address of the site |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | yes | Login for `/admin`. Without them nobody can log in |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | yes | For pictures and the CV |
| `RESEND_API_KEY` | no | Sends an email for each new message. Without it, messages are only in the Inbox |
| `CONTACT_EMAIL` | no | Where that email goes. Default: the email in the profile. With the free Resend sender it must be the email of the Resend account |
| `NEXT_PUBLIC_SITE_URL` | no | Only for an own domain |

After changing a setting, press **Redeploy** in Vercel.

## Work on it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # dates and data checks
npm run lint
npm run build
```

> `npm run dev` uses the database in `.env.local`. When that is the live database, changes in the Admin panel are live too.

The database fills itself through the Admin panel. There is no script that writes to it.

## Where things are

| Folder | Inside |
|---|---|
| `app/(site)` | Public pages |
| `app/admin` | Login and Admin panel |
| `app/api` | Server routes. All need the login, except the contact form and the CV |
| `components/site`, `components/admin` | Parts of the pages |
| `app/globals.css` | All styles. The three colour sets are at the top, the movement is at the end |
| `lib/fields.js` | The one list of all fields and their types |
| `lib/items.js`, `lib/backup.js` | Saving, trash, backup |
| `tests` | Automatic tests |

## Good to know

- A change in the Admin panel is on the site at once.
- Pictures and the CV may be up to 10 MB.
- A backup file holds the texts and the addresses of the pictures. The pictures themselves are on Cloudinary.
- If the database is not reachable during a deployment, the deployment fails and the old version stays online. Press **Redeploy** later.
- After 8 wrong logins, wait 15 minutes.
