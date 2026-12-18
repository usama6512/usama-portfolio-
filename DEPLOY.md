# Deploy your portfolio to Vercel

This version is connected to your Supabase project. Your Admin panel saves content online, so visitors on other devices can see saved changes. Keep your Supabase project active.

## Important: keep your old browser changes

The new online store starts with the bundled defaults; it cannot automatically see changes saved in your old browser or on your old website address. Before replacing the old deployment, on the SAME browser and device where your changes appear:

1. Open the OLD website's Admin panel and sign in as before.
2. Open **Backup & Publish** and choose **Export backup JSON**. Keep the downloaded file safe.
3. After deploying this new version, sign in to its Admin panel, open **Backup**, choose **Restore backup**, and select your file. Confirm the replacement and wait for the success message.
4. Check the live website on another device. If you cannot export, re-enter your real links and other details in the new Admin and save them.

Do not use an old `site-config.js` export as a JSON backup. Old local edits do not automatically transfer between GitHub Pages and Vercel domains.

## Upload to GitHub

1. Unzip the project ZIP on your computer.
2. Create a new GitHub repository. Add the CONTENTS of the unzipped folder to the repository root, so `index.html`, `admin.html`, and `assets/` are directly visible in the repository. Commit the files.
3. Do not commit database passwords or secret/service-role keys. `assets/js/cloud.js` contains only a public key; database access is restricted by Supabase policies.

## Deploy from GitHub to Vercel

1. Sign in to Vercel and connect your GitHub account.
2. Choose **Add New → Project**, import your portfolio repository, and choose the repository root.
3. Use **Other** / no framework if prompted. No build command is needed. Click **Deploy**.
4. Open the resulting Vercel address and check the public pages and `/admin.html`. Vercel redeploys code when you push changes to GitHub; Admin content updates do not require a new GitHub commit.

## Manage your content

1. Open `https://YOUR-VERCEL-ADDRESS/admin.html` and sign in using the email and password you created in Supabase Authentication, not the old test credentials.
2. Edit a section and press its **Save** button. Wait for the success message. If you see an error, it has NOT been saved; check your connection and try again.
3. Visit the site on another device or in a private window and refresh to verify the update. Existing open pages need to be refreshed.
4. For safety, download backups from Admin → Backup. Restore replaces the current online content for everyone.

Photo uploads are stored as part of the content and have a 2 MB per-file limit in the panel; large numbers of images may exceed service request or storage limits, so use optimised small images and watch for save errors. The site depends on Supabase and internet access; if loading fails, it displays a warning and bundled defaults may be shown. It is not an offline editor. If the Supabase free project is paused, restore it in Supabase.

Only the authorised Supabase user can change content. Do not share your password, service-role key, or database password. The project URL and publishable key are public by design. Public website content must not contain private data. Admin credentials are managed in Supabase Authentication, not through a website setting.

Before announcing the site, replace sample photos and demo contact links with your real details. The contact form opens the visitor's email app; it does not directly send messages itself.
