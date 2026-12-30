# Annual Day 2027: server setup

Staff sign in with the same name and password as the Diary app. Only Management posts (as on the Staff Hub), the Director and names in `EXTRA` can enter.
Children's names are kept in the Google Sheet "Annual Day 2027 Data", never in this public repo.

1. script.google.com, **New project**, name it "FIS Annual Day". Replace the sample code with `Code.gs`, save.
2. Choose **setup**, **Run**, allow permissions. It makes the sheet and loads the plan from the two private Drive files `annual-day-2027-import-1.json` and `-2.json`.
3. **Deploy > New deployment > Web app**: Execute as **Me**, access **Anyone**. Copy the `/exec` address.
4. In `server.js`, put the address between the quotes of the `var API =` line and raise `server.js?v=` in `index.html`. In `fis/index.html`, change the Annual Day tile from `"status": "setup"` to `"status": "live"`.
5. After it works, delete the two Drive import files.

After changing `Code.gs`: **Manage deployments > Edit > New version > Deploy**.

Server connected 31 Dec 2026 (project "FIS Annual Day API" and sheet "Annual Day 2027 Data", account flourishcloud1@gmail.com).
