# Creative Desk — one-time setup

The page (`creative/`) is ready. It needs a small server so every staff member sees the same data and only the Director (and named editors) can change it.

Staff sign in with the **same name and password as the Diary app**. Everyone who signs in can **view**. Only the **Diary admin (Director)** and the names listed in `EDITORS` in `Code.gs` can **change** anything.

1. Create a Google Sheet **Creative Desk Data** (account flourishcloud1@gmail.com).
2. **Extensions → Apps Script**, replace everything with `creative/Code.gs`.
3. In `EDITORS` at the top, type the names of the graphic designer, social media person and cinematographer exactly as they appear in the Diary, e.g. `["Rahul Yadav"]`. Save.
4. Run **setupCreative** once (allow permissions, including "connect to an external service" for the Diary check).
5. **Deploy → New deployment → Web app**: Execute as **Me**, access **Anyone**. Copy the `/exec` URL.
6. Test first: open `.../creative/?api=<URL>` and sign in as the Director. The first Director sign-in loads the starting data (`seed.json`: 56 events, 79 tasks, daily items, production ticks) into the sheet.
7. Paste the URL into `creative/index.html` where it says `__API_URL__`, then in `fis/index.html` change the Creative Desk tile from `"status": "setup"` to `"status": "live"`.

After changing `Code.gs`: **Manage deployments → ✏️ Edit → New version → Deploy**.
After the first Director sign-in, `seed.json` is no longer used and can be deleted.
