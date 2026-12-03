# Director's Task Desk — setup (admins only)

Page: `taskdesk/` (Staff Hub → Admin → Director's Task Desk). Only **Harsh Yadav** and **Rahul Yadav** can open it.
Staff sign in with the **same name and password as the Diary app**. The server (`Code.gs`) refuses any other name,
on sign-in and on every later call, so the tasks are never sent to anyone else. Data lives in the Google Sheet
**FIS Task Desk Data** (created by `setupTaskDesk`) — keep that sheet private.

1. Go to script.google.com (school account) → **New project**, name it "FIS Task Desk API". Replace everything with `taskdesk/Code.gs`, save.
2. Run **setupTaskDesk** once (allow permissions: Google Sheets and "connect to an external service" for the Diary check). It creates the sheet and the signing secret.
3. **Deploy → New deployment → Web app**: Execute as **Me**, access **Anyone**. Copy the `/exec` URL.
4. Paste the URL into `taskdesk/index.html` where it says `get('api'))||""` (between the last two quotes).
5. First data load: the tasks are loaded into the sheet once by a one-off function that is **not** kept in this public repository (the repo is public, the tasks are private).

After changing `Code.gs`: **Manage deployments → ✏️ Edit → New version → Deploy**.
To add an admin, add the exact Diary name to `ADMINS` in `Code.gs` and redeploy.
