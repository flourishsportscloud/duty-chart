# Activity Planner — one-time setup

The planner page (`planner/`) is ready. It needs a small server so every staff member sees the same plan and only the Director can change it.
Server connected 2 Dec 2026 (sheet "Activity Planner Data", Apps Script web app, school account).

Staff sign in with the **same name and password as the Diary app** (checked against the Diary API, no new passwords).
**Everyone** who signs in can view the plan. Only the **Diary admin (Director)** and names listed in `EDITORS` in `Code.gs` can change it.

1. Create a Google Sheet **Activity Planner Data** (account flourishcloud1@gmail.com).
2. **Extensions → Apps Script**, replace everything with `planner/Code.gs`, save.
3. Run **setupPlanner** once (allow permissions, including "connect to an external service" for the Diary check).
4. **Deploy → New deployment → Web app**: Execute as **Me**, access **Anyone**. Copy the `/exec` URL.
5. Test first: open `.../planner/?api=<URL>`, sign in as the Director. The first Director sign-in loads the current plan (`seed.json`) into the sheet.
6. Paste the URL into `planner/index.html` where it says `get('api'))||""` (between the last two quotes), then in `fis/index.html` point the Activity Planner tile to `../planner/`.

After changing `Code.gs`: **Manage deployments → ✏️ Edit → New version → Deploy**.
After the first Director sign-in, `seed.json` is no longer used and can be deleted.
