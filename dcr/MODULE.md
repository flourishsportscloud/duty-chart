# DCR Desk as a Class Desk module

DCR runs as its own page and also as a module inside Class Desk. Same code, same saved data. Nothing is copied.

## How a teacher reaches it
Class Desk > Class N > **DCR** tile. The DCR opens inside Class Desk (`../dcr/?embed=1#class=N`).
- It opens on **My class**, locked to that class (its sections A, B, C…).
- DCR's own header, "Signed in as" bar and Log out are hidden. The teacher uses Class Desk's back arrow.
- Only a small **Menu** button remains (Today · Previous · Class · Week · Subjects live inside My class; Master plan, Rounds, Defaulters, Leave desk are in the menu).
- Marks, submissions, edits, added or removed subjects are saved by DCR to the same shared sheet as the full DCR page.

## One login
Class Desk already seeds other apps at login (`ssoSeed`). DCR is now in that list: when the teacher signs in to Class Desk with name + Diary password, a DCR session is created silently (`dcr_tok`). No second login screen. If that call fails, DCR shows its own sign-in inside the frame.

## Files
- `classdesk/index.html` — `SSO_API.dcr`, DCR seeding in `ssoSeed`, DCR tile opens `../dcr/?embed=1`.
- `dcr/index.html` — the DCR app (embed mode switches on by `?embed=1` or by being inside a frame).
- `dcr/module.js` — optional helper for any other page: `FISDCR.signIn(name, pw)`, `FISDCR.mount(el, {cls: 6})`, `FISDCR.url({cls: 6})`.

## Hiding DCR from teachers' phones
Remove or role-limit the DCR tile in the hub list `APPS` in `fis/index.html`. Management roles (Director, Class Managers, PLs) can keep it.
