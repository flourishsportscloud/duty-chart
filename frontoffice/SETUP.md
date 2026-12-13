# FIS Front Office Desk — setup (one time, ~10 minutes)

Page: `frontoffice/` (Staff Hub → Admin → Front Office Desk).
Until the server below is connected, the page opens in **Preview** with sample records (nothing is saved).

Staff sign in with the **same name and password as the Diary app**. Only people on the desk's user list can open it,
and each role sees only its modules (the server checks this on every call):

| Role | Modules |
| --- | --- |
| admin (Director, Principal, Management) | Everything + Settings |
| fo (Front Office) | Admission Enquiries, Careers, Office Meetings, Desk Information, Celebrations, Students, TC |
| counsellor | Enquiries |
| hr (HR / Admin manager) | Staff, Joining & Exit, Careers |

Rahul Yadav and Harsh Yadav are always admin. Change everyone else in the app: **Settings → Users**.

## Steps

1. script.google.com (school account) → **New project** → name it "FIS Front Office API". Replace everything with `frontoffice/Code.gs`, save.
2. Left side **Services (+)** → **Drive API** → Add. (Needed for the form/resume scan.)
3. Run **setupFrontOffice** once and allow the permissions. It creates the private Google Sheet **FIS Front Office Data**
   and the private Drive folder **FIS Front Office Files** (links are in the log).
4. **Deploy → New deployment → Web app**: Execute as **Me**, Who has access **Anyone**. Copy the `/exec` URL.
5. Paste the URL in `frontoffice/index.html` where it says `const API=` (between the last two quotes), or send it to Claude.

After any change to `Code.gs`: **Manage deployments → ✏️ Edit → New version → Deploy**.

## Data

- Student, parent and staff personal details live only in the private Sheet and Drive folder, never in this public repository.
- Excel files are read inside the browser and only the rows are sent to the Sheet.

## Parent Connect link

The desk signs in to Parent Connect with the same Diary name and password (nothing to set up):

- **From Parent Connect:** admission enquiry calls → Admission Enquiries (source "Phone call"); HR calls → Careers (enquiry calls).
- **To Parent Connect:** every Desk Information note, and every Office Meeting marked "Post to Parent Connect", is added there as feedback with source **Front office desk**.
