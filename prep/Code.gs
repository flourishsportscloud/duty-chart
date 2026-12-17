/* FIS Academic Preparation Tracker · Google Apps Script backend
 * Bound to the "Academic Preparation Data" Google Sheet (Extensions → Apps Script):
 *   Docs – one row per record: plan/<month> (lesson starts for the month) and status/<lesson id> (marks)
 *   Log  – who saved what, and when
 * No password: each phone sends the name the person typed once; every mark records that name and the server time.
 * PREP_ADMINS (Script Property, comma-separated first names; default shubhangi) = who may load planners and set lesson dates.
 * Mark times and names are stamped here by the server, not by the phone.
 */
const TZ = 'Asia/Kolkata';
const CHUNK = 45000, DOC_CHUNKS = 3;
const HEAD = ['key','coll','day','rev','deleted','updated'];
const FIELDS = ['lp','viva','video','epl','ppt','key','test','book','obs'];
const TEXT_FIELDS = ['obsNote','note'];
const SEED = {"plan/2026-11":{"dates":[{"d":"2026-11-02","full":"Monday, 2 November 2026","label":"Mon 2","rows":[{"c":"1","id":"u11-1-evs-l-13","l":"L-13","s":"EVS","t":""},{"c":"1","id":"u11-1-hindi-i-l-16","l":"L-16","s":"Hindi I","t":"पाठ 16"},{"c":"2","id":"u11-2-evs-l-12","l":"L-12","s":"EVS","t":""},{"c":"2","id":"u11-2-hindi-ii-31-50","l":"गिनती 31–50","s":"Hindi II","t":""},{"c":"3","id":"u11-3-hindi-ii-l-9","l":"L-9","s":"Hindi II","t":"पाठ 9"},{"c":"3","id":"p1102-3-maths-l-7","l":"L-7","s":"Maths","t":"Explanation of pages 119, 120 & Exercise 7.1"},{"c":"4","id":"u11-4-computer-l-6","l":"L-6","s":"Computer","t":""},{"c":"5","id":"u11-5-maths-l-10","l":"L-10","s":"Maths","t":""},{"c":"6ABC","id":"u11-6abc-hindi-1-l-14","l":"L-14","s":"Hindi-1","t":"पाठ 14"},{"c":"6ABC","id":"u11-6abc-maths-l-6","l":"L-6","s":"Maths","t":""},{"c":"7ABC","id":"u11-7abc-sanskrit-l-12","l":"L-12","s":"Sanskrit","t":"पाठ 12"},{"c":"8ABC","id":"u11-8abc-english-1-poem-4","l":"Poem-4","s":"English-1","t":""},{"c":"8ABC","id":"u11-8abc-s-st-part-2-l-3","l":"L-3","s":"S.St. Part-2","t":"2nd half"},{"c":"9A","id":"u11-9a-hindi-l-11","l":"L-11","s":"Hindi","t":""},{"c":"9A","id":"u11-9a-maths-l-10","l":"L-10","s":"Maths","t":""},{"c":"9B","id":"u11-9b-maths-l-10","l":"L-10","s":"Maths","t":""},{"c":"9B","id":"u11-9b-science-l-11","l":"L-11","s":"Science","t":""},{"c":"10A","id":"u11-10a-maths-l-14","l":"L-14","s":"Maths","t":""},{"c":"10A","id":"u11-10a-s-st-civics-l-5","l":"L-5","s":"S.St Civics","t":""},{"c":"10B","id":"u11-10b-maths-l-14","l":"L-14","s":"Maths","t":""},{"c":"10B","id":"u11-10b-s-st-civics-l-5","l":"L-5","s":"S.St Civics","t":""}]},{"d":"2026-11-03","full":"Tuesday, 3 November 2026","label":"Tue 3","rows":[{"c":"2","id":"u11-2-maths-l-8","l":"L-8","s":"Maths","t":""},{"c":"6ABC","id":"u11-6abc-s-st-l-8","l":"L-8","s":"S.St.","t":""},{"c":"7ABC","id":"u11-7abc-english-1-poem-4","l":"Poem-4","s":"English-1","t":""},{"c":"8ABC","id":"u11-8abc-science-l-10","l":"L-10","s":"Science","t":""}]},{"d":"2026-11-04","full":"Wednesday, 4 November 2026","label":"Wed 4","rows":[{"c":"1","id":"u11-1-maths-l-12","l":"L-12","s":"Maths","t":""},{"c":"4","id":"u11-4-hindi-ii-1-12","l":"मुहावरे 1–12","s":"Hindi II","t":""},{"c":"4","id":"p1104-4-sst-l-12","l":"L-12","s":"S.St.","t":"Reading (1.25 Hr)"},{"c":"5","id":"p1104-5-computer-l-6","l":"L-6","s":"Computer","t":"Reading & Explanation of pages 80 – 85"},{"c":"7ABC","id":"u11-7abc-hindi-1-l-12","l":"L-12","s":"Hindi-1","t":"पाठ 12"},{"c":"10A","id":"u11-10a-s-st-geo-l-6","l":"L-6","s":"S.St Geo","t":"with map work"},{"c":"10B","id":"u11-10b-english-footprints-l-9","l":"L-9","s":"English (Footprints)","t":""}]},{"d":"2026-11-12","full":"Thursday, 12 November 2026","label":"Thu 12","rows":[{"c":"1","id":"u11-1-english-l-8","l":"L-8","s":"English","t":""},{"c":"1","id":"u11-1-gk-pg-27-28","l":"Pg 27–28","s":"GK","t":""},{"c":"2","id":"u11-2-gk-pg-28-31","l":"Pg 28–31","s":"GK","t":""},{"c":"3","id":"p1112-3-english-poem-4","l":"Poem-4","s":"English","t":"Reading & Explanation (1 Hr)"},{"c":"3","id":"u11-3-english-grammar-l-7","l":"L-7","s":"English Grammar","t":""},{"c":"3","id":"u11-3-gk-pg-30-32-44-49","l":"Pg 30–32, 44, 49","s":"GK","t":""},{"c":"5","id":"u11-5-gk-pg-33-38-50-56","l":"Pg 33–38, 50, 56","s":"GK","t":""},{"c":"5","id":"u11-5-hindi-ii-l-9","l":"L-9","s":"Hindi II","t":"पाठ 9"},{"c":"6ABC","id":"u11-6abc-english-2-l-8","l":"L-8","s":"English-2","t":""},{"c":"6ABC","id":"u11-6abc-gk-pg-37-40-49-50-55-56","l":"Pg 37–40, 49, 50, 55, 56","s":"GK","t":""},{"c":"7ABC","id":"u11-7abc-hindi-1-l-13","l":"L-13","s":"Hindi-1","t":"पाठ 13"},{"c":"8ABC","id":"u11-8abc-gk-pg-34-45-55-57-62-63","l":"Pg 34–45, 55, 57, 62, 63","s":"GK","t":""},{"c":"8ABC","id":"u11-8abc-maths-part-2-l-1","l":"L-1","s":"Maths Part-2","t":""},{"c":"8ABC","id":"u11-8abc-sanskrit-l-12","l":"L-12","s":"Sanskrit","t":"पाठ 12"},{"c":"9A","id":"u11-9a-science-l-12","l":"L-12","s":"Science","t":""},{"c":"9B","id":"u11-9b-s-st-part-ii-l-1","l":"L-1","s":"S.St. Part-II","t":""},{"c":"10B","id":"u11-10b-science-l-13","l":"L-13","s":"Science","t":"10B only"}]},{"d":"2026-11-13","full":"Friday, 13 November 2026","label":"Fri 13","rows":[{"c":"1","id":"u11-1-english-grammar-story","l":"Story","s":"English Grammar","t":"The Fox and the Grapes"},{"c":"2","id":"u11-2-computer-l-6","l":"L-6","s":"Computer","t":""},{"c":"2","id":"u11-2-english-l-8","l":"L-8","s":"English","t":""},{"c":"2","id":"u11-2-english-grammar-letter","l":"Letter","s":"English Grammar","t":"Birthday Invitation"},{"c":"3","id":"u11-3-hindi-ii-21-40","l":"विलोम शब्द 21–40","s":"Hindi II","t":""},{"c":"4","id":"u11-4-hindi-ii-l-9","l":"L-9","s":"Hindi II","t":"पाठ 9"},{"c":"5","id":"p1113-5-sst-l-11","l":"L-11","s":"S.St.","t":"Reading & Assignment L-11 (A, D) (2 Hr)"},{"c":"6ABC","id":"u11-6abc-hindi-2-l-15","l":"L-15","s":"Hindi-2","t":"पाठ 15"},{"c":"7ABC","id":"u11-7abc-english-1-poem-5","l":"Poem-5","s":"English-1","t":""},{"c":"7ABC","id":"u11-7abc-gk-pg-37-40-49-50-55-56","l":"Pg 37–40, 49, 50, 55, 56","s":"GK","t":""},{"c":"8ABC","id":"u11-8abc-hindi-2","l":"लघुकथा लेखन","s":"Hindi-2","t":""},{"c":"8ABC","id":"u11-8abc-hindi-2-21-30","l":"मुहावरे 21–30","s":"Hindi-2","t":""},{"c":"10A","id":"u11-10a-english-first-flight-l-8","l":"L-8","s":"English (First Flight)","t":""},{"c":"10B","id":"u11-10b-s-st-geo-l-6","l":"L-6","s":"S.St Geo","t":"with map work"}]},{"d":"2026-11-16","full":"Monday, 16 November 2026","label":"Mon 16","rows":[{"c":"1","id":"u11-1-english-grammar-comprehension","l":"Comprehension","s":"English Grammar","t":""},{"c":"2","id":"u11-2-english-grammar-l-8","l":"L-8","s":"English Grammar","t":""},{"c":"3","id":"u11-3-hindi-ii-l-17","l":"L-17","s":"Hindi II","t":"पाठ 17"},{"c":"4","id":"u11-4-english-grammar-l-7","l":"L-7","s":"English Grammar","t":""},{"c":"4","id":"u11-4-gk-pg-28-31-44-49","l":"Pg 28–31, 44, 49","s":"GK","t":""},{"c":"6ABC","id":"u11-6abc-s-st-l-3","l":"L-3","s":"S.St.","t":""},{"c":"8ABC","id":"u11-8abc-english-1-poem-5","l":"Poem-5","s":"English-1","t":""},{"c":"10A","id":"u11-10a-hindi-sparsh-l-7","l":"L-7","s":"Hindi Sparsh","t":"स्पर्श 7"}]},{"d":"2026-11-17","full":"Tuesday, 17 November 2026","label":"Tue 17","rows":[{"c":"2","id":"u11-2-hindi-ii-l-8","l":"L-8","s":"Hindi II","t":"पाठ 8"},{"c":"2","id":"u11-2-maths-l-13","l":"L-13","s":"Maths","t":""},{"c":"3","id":"u11-3-hindi-i-l-12","l":"L-12","s":"Hindi I","t":"पाठ 12"},{"c":"3","id":"p1117-3-sst-l-12","l":"L-12","s":"S.St.","t":"Reading & Assignment L-12 (A, D) (2 Hr)"},{"c":"5","id":"u11-5-hindi-i-l-12","l":"L-12","s":"Hindi I","t":"पाठ 12"},{"c":"7ABC","id":"u11-7abc-hindi-2-l-14","l":"L-14","s":"Hindi-2","t":"पाठ 14"},{"c":"8ABC","id":"u11-8abc-english-1-l-8","l":"L-8","s":"English-1","t":""},{"c":"9B","id":"u11-9b-hindi-l-7","l":"L-7","s":"Hindi","t":""},{"c":"10A","id":"u11-10a-s-st-geo-l-7","l":"L-7","s":"S.St Geo","t":"with map work"},{"c":"10B","id":"u11-10b-hindi-sparsh-l-14","l":"L-14","s":"Hindi Sparsh","t":"स्पर्श पद्य 14"}]},{"d":"2026-11-18","full":"Wednesday, 18 November 2026","label":"Wed 18","rows":[{"c":"1","id":"u11-1-evs-l-14","l":"L-14","s":"EVS","t":""},{"c":"4","id":"u11-4-english-l-8","l":"L-8","s":"English","t":""},{"c":"5","id":"u11-5-english-grammar-l-7","l":"L-7","s":"English Grammar","t":""},{"c":"7ABC","id":"u11-7abc-english-1-l-8","l":"L-8","s":"English-1","t":""},{"c":"8ABC","id":"u11-8abc-sanskrit-l-13","l":"L-13","s":"Sanskrit","t":"पाठ 13"},{"c":"9A","id":"u11-9a-sanskrit-l-1","l":"L-1","s":"Sanskrit","t":""},{"c":"9B","id":"u11-9b-science-l-12","l":"L-12","s":"Science","t":""},{"c":"10A","id":"u11-10a-english-first-flight-poem-8","l":"Poem-8","s":"English (First Flight)","t":""},{"c":"10A","id":"u11-10a-hindi-sparsh-l-13","l":"L-13","s":"Hindi Sparsh","t":"स्पर्श 13"},{"c":"10B","id":"u11-10b-english-first-flight-l-8","l":"L-8","s":"English (First Flight)","t":""}]},{"d":"2026-11-19","full":"Thursday, 19 November 2026","label":"Thu 19","rows":[{"c":"1","id":"u11-1-hindi-ii","l":"अनुच्छेद","s":"Hindi II","t":"मेरा परिचय"},{"c":"4","id":"u11-4-hindi-ii","l":"चित्र वर्णन","s":"Hindi II","t":""},{"c":"5","id":"u11-5-english-l-8","l":"L-8","s":"English","t":""},{"c":"5","id":"u11-5-hindi-ii-31-45","l":"विलोम शब्द 31–45","s":"Hindi II","t":""},{"c":"6ABC","id":"u11-6abc-english-1-l-8","l":"L-8","s":"English-1","t":""},{"c":"7ABC","id":"u11-7abc-s-st-part-2-l-1","l":"L-1","s":"S.St. Part-2","t":""},{"c":"8ABC","id":"u11-8abc-hindi-1-l-11","l":"L-11","s":"Hindi-1","t":"पाठ 11"},{"c":"9A","id":"p1119-9a-maths-l-13","l":"L-13","s":"Maths","t":"Ex 13.1 (replanned: L-11, L-12 not in planner)"},{"c":"9A","id":"u11-9a-s-st-part-ii-l-1","l":"L-1","s":"S.St. Part-II","t":""},{"c":"9B","id":"p1119-9b-maths-l-13","l":"L-13","s":"Maths","t":"Ex 13.1 (replanned: L-11, L-12 not in planner)"},{"c":"10B","id":"u11-10b-s-st-geo-l-7","l":"L-7","s":"S.St Geo","t":"with map work"}]},{"d":"2026-11-20","full":"Friday, 20 November 2026","label":"Fri 20","rows":[{"c":"1","id":"u11-1-computer-l-6","l":"L-6","s":"Computer","t":""},{"c":"2","id":"u11-2-evs-l-13","l":"L-13","s":"EVS","t":""},{"c":"3","id":"u11-3-computer-l-6","l":"L-6","s":"Computer","t":""},{"c":"3","id":"u11-3-english-l-8","l":"L-8","s":"English","t":""},{"c":"3","id":"u11-3-maths-l-5","l":"L-5","s":"Maths","t":""},{"c":"4","id":"u11-4-hindi-i-l-12","l":"L-12","s":"Hindi I","t":"पाठ 12"},{"c":"5","id":"u11-5-maths-l-11","l":"L-11","s":"Maths","t":""},{"c":"6ABC","id":"u11-6abc-hindi-2","l":"विज्ञापन लेखन","s":"Hindi-2","t":""},{"c":"6ABC","id":"u11-6abc-hindi-2-21-40","l":"पर्यायवाची 21–40","s":"Hindi-2","t":""},{"c":"7ABC","id":"u11-7abc-maths-part-2-l-1","l":"L-1","s":"Maths Part-2","t":""},{"c":"8ABC","id":"u11-8abc-hindi-2-l-17","l":"L-17","s":"Hindi-2","t":"पाठ 17"},{"c":"10A","id":"u11-10a-english-footprints-l-9","l":"L-9","s":"English (Footprints)","t":""},{"c":"10B","id":"u11-10b-english-first-flight-poem-8","l":"Poem-8","s":"English (First Flight)","t":""}]},{"d":"2026-11-21","full":"Saturday, 21 November 2026","label":"Sat 21","rows":[{"c":"4","id":"u11-4-science-l-9","l":"L-9","s":"Science","t":""},{"c":"6ABC","id":"u11-6abc-english-1-poem-5","l":"Poem-5","s":"English-1","t":""},{"c":"7ABC","id":"u11-7abc-english-2-notice-writing","l":"Notice Writing","s":"English-2","t":""},{"c":"7ABC","id":"u11-7abc-hindi-2-l-15","l":"L-15","s":"Hindi-2","t":"पाठ 15"},{"c":"8ABC","id":"u11-8abc-hindi-2-l-19","l":"L-19","s":"Hindi-2","t":"पाठ 19"},{"c":"10B","id":"u11-10b-english-first-flight-l-9","l":"L-9","s":"English (First Flight)","t":""}]},{"d":"2026-11-23","full":"Monday, 23 November 2026","label":"Mon 23","rows":[{"c":"1","id":"u11-1-english-l-9","l":"L-9","s":"English","t":""},{"c":"2","id":"u11-2-hindi-i-l-11","l":"L-11","s":"Hindi I","t":"पाठ 11"},{"c":"3","id":"u11-3-hindi-ii-1-11","l":"अनेकार्थी शब्द 1–11","s":"Hindi II","t":""},{"c":"4","id":"u11-4-maths-l-6","l":"L-6","s":"Maths","t":""},{"c":"5","id":"u11-5-science-l-10","l":"L-10","s":"Science","t":""},{"c":"6ABC","id":"u11-6abc-maths-l-7","l":"L-7","s":"Maths","t":""},{"c":"6ABC","id":"u11-6abc-sanskrit-l-12","l":"L-12","s":"Sanskrit","t":"पाठ 12"},{"c":"7ABC","id":"u11-7abc-english-2-l-8","l":"L-8","s":"English-2","t":"2nd half"},{"c":"8ABC","id":"u11-8abc-hindi-1-l-12","l":"L-12","s":"Hindi-1","t":"पाठ 12"},{"c":"9A","id":"u11-9a-english-l-7","l":"L-7","s":"English","t":""},{"c":"9B","id":"u11-9b-s-st-part-ii-l-2","l":"L-2","s":"S.St. Part-II","t":""},{"c":"10A","id":"u11-10a-science-l-12","l":"L-12","s":"Science","t":""}]},{"d":"2026-11-25","full":"Wednesday, 25 November 2026","label":"Wed 25","rows":[{"c":"2","id":"u11-2-english-poem-5","l":"Poem-5","s":"English","t":""},{"c":"3","id":"u11-3-science-l-9","l":"L-9","s":"Science","t":""},{"c":"4","id":"u11-4-s-st-l-13","l":"L-13","s":"S.St.","t":""},{"c":"6ABC","id":"u11-6abc-hindi-2-l-16","l":"L-16","s":"Hindi-2","t":"पाठ 16"},{"c":"7ABC","id":"u11-7abc-english-2-l-9","l":"L-9","s":"English-2","t":"Newspaper Report Writing"},{"c":"8ABC","id":"u11-8abc-sanskrit","l":"बालिका शब्द रूप","s":"Sanskrit","t":""},{"c":"8ABC","id":"u11-8abc-sanskrit-2","l":"गम्/भू धातु","s":"Sanskrit","t":"लृट् लकार (भविष्यत् काल)"},{"c":"9A","id":"u11-9a-s-st-part-ii-l-2","l":"L-2","s":"S.St. Part-II","t":""},{"c":"10B","id":"u11-10b-science-l-12","l":"L-12","s":"Science","t":""}]},{"d":"2026-11-26","full":"Thursday, 26 November 2026","label":"Thu 26","rows":[{"c":"1","id":"u11-1-english-poem-5","l":"Poem-5","s":"English","t":""},{"c":"2","id":"u11-2-english-l-9","l":"L-9","s":"English","t":""},{"c":"3","id":"u11-3-hindi-ii","l":"चित्र वर्णन","s":"Hindi II","t":""},{"c":"5","id":"u11-5-hindi-ii","l":"अनौपचारिक पत्र","s":"Hindi II","t":""},{"c":"6ABC","id":"u11-6abc-english-2-l-9","l":"L-9","s":"English-2","t":"E-mail Writing"},{"c":"7ABC","id":"u11-7abc-hindi-1-l-14","l":"L-14","s":"Hindi-1","t":"पाठ 14"},{"c":"8ABC","id":"u11-8abc-s-st-part-2-l-4","l":"L-4","s":"S.St. Part-2","t":""},{"c":"10A","id":"u11-10a-hindi-sparsh-l-14","l":"L-14","s":"Hindi Sparsh","t":"स्पर्श पद्य 14"}]},{"d":"2026-11-27","full":"Friday, 27 November 2026","label":"Fri 27","rows":[{"c":"3","id":"u11-3-hindi-i-l-13","l":"L-13","s":"Hindi I","t":"पाठ 13"},{"c":"4","id":"u11-4-hindi-i-l-13","l":"L-13","s":"Hindi I","t":"पाठ 13"},{"c":"5","id":"u11-5-hindi-ii-l-10","l":"L-10","s":"Hindi II","t":"पाठ 10"},{"c":"6ABC","id":"u11-6abc-sanskrit-l-13","l":"L-13","s":"Sanskrit","t":"पाठ 13"},{"c":"7ABC","id":"u11-7abc-science-l-10","l":"L-10","s":"Science","t":""},{"c":"9A","id":"u11-9a-sanskrit-l-2","l":"L-2","s":"Sanskrit","t":""},{"c":"9B","id":"u11-9b-english-l-7","l":"L-7","s":"English","t":""}]},{"d":"2026-11-28","full":"Saturday, 28 November 2026","label":"Sat 28","rows":[{"c":"3","id":"u11-3-s-st-l-13","l":"L-13","s":"S.St.","t":""},{"c":"4","id":"u11-4-english-l-9","l":"L-9","s":"English","t":""},{"c":"4","id":"u11-4-english-grammar-application","l":"Application","s":"English Grammar","t":"Sick leave"},{"c":"5","id":"u11-5-s-st-l-12","l":"L-12","s":"S.St.","t":""},{"c":"6ABC","id":"u11-6abc-hindi-1-l-15","l":"L-15","s":"Hindi-1","t":"पाठ 15"},{"c":"9A","id":"u11-9a-sanskrit-l-3","l":"L-3","s":"Sanskrit","t":""},{"c":"9B","id":"u11-9b-science-l-13","l":"L-13","s":"Science","t":"9B only (9A in January)"},{"c":"10A","id":"u11-10a-english-first-flight-l-9","l":"L-9","s":"English (First Flight)","t":""}]},{"d":"2026-11-30","full":"Monday, 30 November 2026","label":"Mon 30","rows":[{"c":"5","id":"u11-5-english-grammar-process-writing","l":"Process Writing","s":"English Grammar","t":""},{"c":"6ABC","id":"u11-6abc-science-l-10","l":"L-10","s":"Science","t":""},{"c":"7ABC","id":"u11-7abc-hindi-2","l":"डायरी लेखन","s":"Hindi-2","t":""},{"c":"7ABC","id":"u11-7abc-hindi-2-21-40","l":"पर्यायवाची 21–40","s":"Hindi-2","t":""},{"c":"9A","id":"u11-9a-english-poem-7","l":"Poem-7","s":"English","t":""},{"c":"9A","id":"u11-9a-hindi-l-7","l":"L-7","s":"Hindi","t":""},{"c":"9B","id":"u11-9b-sanskrit-l-2","l":"L-2","s":"Sanskrit","t":""}]}],"month":"2026-11","off":[{"d":"2026-11-05","label":"Thu 5","note":"Diwali"},{"d":"2026-11-06","label":"Fri 6","note":"Diwali"},{"d":"2026-11-07","label":"Sat 7","note":"Diwali"},{"d":"2026-11-09","label":"Mon 9","note":"Diwali"},{"d":"2026-11-10","label":"Tue 10","note":"Diwali"},{"d":"2026-11-11","label":"Wed 11","note":"Diwali"},{"d":"2026-11-14","label":"Sat 14","note":"Children's Day"},{"d":"2026-11-24","label":"Tue 24","note":"Guru Nanak Jayanti"}],"title":"Nov 2026 – syllabus + 6–10 planner (2 Nov–5 Dec)","undated":[{"c":"3","id":"u11-3-hindi-ii-11-20","l":"मुहावरे 11–20","m":"2026-11","s":"Hindi II","t":""},{"c":"3","id":"u11-3-s-st-l-14","l":"L-14","m":"2026-11","s":"S.St.","t":""},{"c":"3","id":"u11-3-computer-l-7","l":"L-7","m":"2026-11","s":"Computer","t":""},{"c":"4","id":"u11-4-maths-l-12","l":"L-12","m":"2026-11","s":"Maths","t":""},{"c":"4","id":"u11-4-s-st-l-14","l":"L-14","m":"2026-11","s":"S.St.","t":""},{"c":"4","id":"u11-4-s-st-l-15","l":"L-15","m":"2026-11","s":"S.St.","t":""},{"c":"4","id":"u11-4-computer-l-7","l":"L-7","m":"2026-11","s":"Computer","t":""},{"c":"5","id":"u11-5-english-poem-5","l":"Poem-5","m":"2026-11","s":"English","t":""},{"c":"5","id":"u11-5-hindi-i-l-13","l":"L-13","m":"2026-11","s":"Hindi I","t":"पाठ 13"},{"c":"5","id":"u11-5-s-st-l-13","l":"L-13","m":"2026-11","s":"S.St.","t":""},{"c":"6ABC","id":"u11-6abc-computer-l-6","l":"L-6","m":"2026-11","s":"Computer","t":""},{"c":"6ABC","id":"u11-6abc-computer-l-7","l":"L-7","m":"2026-11","s":"Computer","t":""},{"c":"7ABC","id":"u11-7abc-maths-part-2-l-2","l":"L-2","m":"2026-11","s":"Maths Part-2","t":""},{"c":"7ABC","id":"u11-7abc-maths-part-2-l-3","l":"L-3","m":"2026-11","s":"Maths Part-2","t":""},{"c":"7ABC","id":"u11-7abc-computer-l-6","l":"L-6","m":"2026-11","s":"Computer","t":""},{"c":"7ABC","id":"u11-7abc-computer-l-7","l":"L-7","m":"2026-11","s":"Computer","t":""},{"c":"7ABC","id":"u11-7abc-sanskrit-2","l":"बालिका शब्द रूप","m":"2026-11","s":"Sanskrit","t":""},{"c":"8ABC","id":"u11-8abc-maths-part-2-l-2","l":"L-2","m":"2026-11","s":"Maths Part-2","t":""},{"c":"8ABC","id":"u11-8abc-computer-l-7","l":"L-7","m":"2026-11","s":"Computer","t":"Ch-7"},{"c":"8ABC","id":"u11-8abc-computer-l-8","l":"L-8","m":"2026-11","s":"Computer","t":""},{"c":"9A","id":"u11-9a-maths-l-11","l":"L-11","m":"2026-11","s":"Maths","t":""},{"c":"9A","id":"u11-9a-maths-l-12","l":"L-12","m":"2026-11","s":"Maths","t":""},{"c":"9A","id":"u11-9a-science-l-11","l":"L-11","m":"2026-11","s":"Science","t":""},{"c":"9A","id":"u11-9a-computer-ch-4","l":"Ch-4","m":"2026-11","s":"Computer","t":"Part-B Unit 3"},{"c":"9A","id":"u11-9a-computer-ch-5","l":"Ch-5","m":"2026-11","s":"Computer","t":"Part-B Unit 3"},{"c":"9A","id":"u11-9a-computer-ch-6","l":"Ch-6","m":"2026-11","s":"Computer","t":"Part-B Unit 3"},{"c":"9A","id":"u11-9a-computer-l-8","l":"L-8","m":"2026-11","s":"Computer","t":""},{"c":"9B","id":"u11-9b-hindi-l-11","l":"L-11","m":"2026-11","s":"Hindi","t":""},{"c":"9B","id":"u11-9b-maths-l-11","l":"L-11","m":"2026-11","s":"Maths","t":""},{"c":"9B","id":"u11-9b-maths-l-12","l":"L-12","m":"2026-11","s":"Maths","t":""},{"c":"9B","id":"u11-9b-computer-ch-4","l":"Ch-4","m":"2026-11","s":"Computer","t":"Part-B Unit 3"},{"c":"9B","id":"u11-9b-computer-ch-5","l":"Ch-5","m":"2026-11","s":"Computer","t":"Part-B Unit 3"},{"c":"9B","id":"u11-9b-computer-ch-6","l":"Ch-6","m":"2026-11","s":"Computer","t":"Part-B Unit 3"},{"c":"9B","id":"u11-9b-computer-l-8","l":"L-8","m":"2026-11","s":"Computer","t":""},{"c":"10A","id":"u11-10a-english-first-flight-poem-9","l":"Poem-9","m":"2026-11","s":"English (First Flight)","t":""},{"c":"10A","id":"u11-10a-computer-unit-4","l":"Unit 4","m":"2026-11","s":"Computer","t":"Part-A"},{"c":"10A","id":"u11-10a-computer-unit-5","l":"Unit 5","m":"2026-11","s":"Computer","t":"Part-A"},{"c":"10B","id":"u11-10b-english-first-flight-poem-9","l":"Poem-9","m":"2026-11","s":"English (First Flight)","t":""},{"c":"10B","id":"u11-10b-computer-unit-4","l":"Unit 4","m":"2026-11","s":"Computer","t":"Part-A"},{"c":"10B","id":"u11-10b-computer-unit-5","l":"Unit 5","m":"2026-11","s":"Computer","t":"Part-A"}]},"plan/2026-12":{"dates":[{"d":"2026-12-01","full":"Tuesday, 1 December 2026","label":"Tue 1","rows":[{"c":"3","id":"u11-3-english-l-9","l":"L-9","s":"English","t":""},{"c":"5","id":"u11-5-english-l-9","l":"L-9","s":"English","t":""},{"c":"7ABC","id":"u11-7abc-sanskrit-l-13","l":"L-13","s":"Sanskrit","t":"पाठ 13"},{"c":"8ABC","id":"u11-8abc-hindi-1-l-13","l":"L-13","s":"Hindi-1","t":"पाठ 13"}]},{"d":"2026-12-02","full":"Wednesday, 2 December 2026","label":"Wed 2","rows":[{"c":"4","id":"u11-4-english-poem-5","l":"Poem-5","s":"English","t":""},{"c":"5","id":"u11-5-computer-l-7","l":"L-7","s":"Computer","t":""},{"c":"5","id":"u11-5-english-grammar-story-writing","l":"Story Writing","s":"English Grammar","t":""},{"c":"6ABC","id":"u11-6abc-hindi-2-2","l":"चित्र वर्णन","s":"Hindi-2","t":""},{"c":"6ABC","id":"u11-6abc-hindi-2-23-44","l":"विलोम शब्द 23–44","s":"Hindi-2","t":""},{"c":"7ABC","id":"u11-7abc-s-st-part-2-l-2","l":"L-2","s":"S.St. Part-2","t":""},{"c":"8ABC","id":"u11-8abc-english-2-notice-writing","l":"Notice Writing","s":"English-2","t":""},{"c":"9A","id":"u11-9a-s-st-part-ii-l-3","l":"L-3","s":"S.St. Part-II","t":""},{"c":"9B","id":"u11-9b-sanskrit-l-3","l":"L-3","s":"Sanskrit","t":""}]},{"d":"2026-12-03","full":"Thursday, 3 December 2026","label":"Thu 3","rows":[{"c":"3","id":"u11-3-english-poem-5","l":"Poem-5","s":"English","t":""},{"c":"6ABC","id":"u11-6abc-hindi-1-l-16","l":"L-16","s":"Hindi-1","t":"पाठ 16"},{"c":"8ABC","id":"u11-8abc-english-2-l-10","l":"L-10","s":"English-2","t":""},{"c":"9B","id":"u11-9b-english-poem-7","l":"Poem-7","s":"English","t":""}]},{"d":"2026-12-04","full":"Friday, 4 December 2026","label":"Fri 4","rows":[{"c":"3","id":"u11-3-science-l-10","l":"L-10","s":"Science","t":""},{"c":"4","id":"u11-4-science-l-10","l":"L-10","s":"Science","t":""},{"c":"6ABC","id":"u11-6abc-sanskrit","l":"बालिका शब्द रूप","s":"Sanskrit","t":""},{"c":"6ABC","id":"u11-6abc-sanskrit-2","l":"गम्/भू धातु","s":"Sanskrit","t":"लृट् लकार (भविष्यत् काल)"},{"c":"7ABC","id":"u11-7abc-hindi-2-l-16","l":"L-16","s":"Hindi-2","t":"पाठ 16"},{"c":"7ABC","id":"u11-7abc-sanskrit","l":"पत्र","s":"Sanskrit","t":""},{"c":"7ABC","id":"u11-7abc-sanskrit-3","l":"गम्/भू धातु","s":"Sanskrit","t":"लृट् लकार (भविष्यत् काल)"},{"c":"8ABC","id":"u11-8abc-hindi-2-2","l":"अनौपचारिक पत्र","s":"Hindi-2","t":""},{"c":"8ABC","id":"u11-8abc-hindi-2-3","l":"ई-मेल लेखन","s":"Hindi-2","t":""},{"c":"9B","id":"u11-9b-s-st-part-ii-l-3","l":"L-3","s":"S.St. Part-II","t":""}]},{"d":"2026-12-05","full":"Saturday, 5 December 2026","label":"Sat 5","rows":[{"c":"5","id":"u11-5-science-l-11","l":"L-11","s":"Science","t":""},{"c":"6ABC","id":"u12-6abc-english-1-l-9","l":"L-9","s":"English-1","t":""},{"c":"7ABC","id":"u11-7abc-hindi-2-2","l":"चित्र वर्णन","s":"Hindi-2","t":""},{"c":"7ABC","id":"u11-7abc-hindi-2-21-40-2","l":"विलोम शब्द 21–40","s":"Hindi-2","t":""},{"c":"8ABC","id":"u11-8abc-hindi-2-21-30-2","l":"पर्यायवाची 21–30","s":"Hindi-2","t":""},{"c":"8ABC","id":"u11-8abc-hindi-2-21-30-3","l":"विलोम 21–30","s":"Hindi-2","t":""}]}],"month":"2026-12","off":[],"title":"Dec 2026 – syllabus + 6–10 planner (1–5 Dec)","undated":[{"c":"6ABC","id":"u12-6abc-hindi-1-l-17","l":"L-17","m":"2026-12","s":"Hindi-1","t":"पाठ 17"},{"c":"6ABC","id":"u12-6abc-hindi-2-l-17","l":"L-17","m":"2026-12","s":"Hindi-2","t":"पाठ 17"},{"c":"6ABC","id":"u12-6abc-hindi-2-11-20","l":"श्रुतिसमभिन्नार्थक शब्द 11–20","m":"2026-12","s":"Hindi-2","t":""},{"c":"6ABC","id":"u12-6abc-hindi-2-21-40","l":"मुहावरे 21–40","m":"2026-12","s":"Hindi-2","t":""},{"c":"6ABC","id":"u12-6abc-sanskrit-l-14","l":"L-14","m":"2026-12","s":"Sanskrit","t":"पाठ 14"},{"c":"7ABC","id":"u12-7abc-english-1-l-9","l":"L-9","m":"2026-12","s":"English-1","t":""},{"c":"7ABC","id":"u12-7abc-hindi-1-l-15","l":"L-15","m":"2026-12","s":"Hindi-1","t":"पाठ 15"},{"c":"7ABC","id":"u12-7abc-hindi-2-21-41","l":"मुहावरे 21–41","m":"2026-12","s":"Hindi-2","t":""},{"c":"7ABC","id":"u12-7abc-s-st-part-2-l-3","l":"L-3","m":"2026-12","s":"S.St. Part-2","t":""},{"c":"7ABC","id":"u12-7abc-sanskrit-l-14","l":"L-14","m":"2026-12","s":"Sanskrit","t":"पाठ 14"},{"c":"8ABC","id":"u12-8abc-english-1-l-9","l":"L-9","m":"2026-12","s":"English-1","t":""},{"c":"8ABC","id":"u12-8abc-hindi-1-l-14","l":"L-14","m":"2026-12","s":"Hindi-1","t":"पाठ 14"},{"c":"8ABC","id":"u12-8abc-hindi-2-l-15","l":"L-15","m":"2026-12","s":"Hindi-2","t":"पाठ 15"},{"c":"8ABC","id":"u12-8abc-hindi-2-31-40","l":"मुहावरे 31–40","m":"2026-12","s":"Hindi-2","t":""},{"c":"8ABC","id":"u12-8abc-maths-part-2-l-3","l":"L-3","m":"2026-12","s":"Maths Part-2","t":""},{"c":"8ABC","id":"u12-8abc-s-st-part-2-l-5","l":"L-5","m":"2026-12","s":"S.St. Part-2","t":""},{"c":"8ABC","id":"u12-8abc-sanskrit-l-14","l":"L-14","m":"2026-12","s":"Sanskrit","t":"पाठ 14"},{"c":"9A","id":"u12-9a-science-l-10","l":"L-10","m":"2026-12","s":"Science","t":""},{"c":"9B","id":"u12-9b-science-l-10","l":"L-10","m":"2026-12","s":"Science","t":""}]}};   // November–December 2026 lesson starts (no staff or student names)

function fail(m){ throw new Error(m); }
function props_(){ return PropertiesService.getScriptProperties(); }
function ss_(){ const a = SpreadsheetApp.getActive(); if(a) return a;   // standalone project: makes its own sheet the first time
  const p = props_(); let id = p.getProperty('SHEET_ID');
  if(!id){ id = SpreadsheetApp.create('Academic Preparation Data').getId(); p.setProperty('SHEET_ID', id); }
  return SpreadsheetApp.openById(id); }
function sheet_(name){
  const ss = ss_(); let sh = ss.getSheetByName(name);
  if(!sh){ sh = ss.insertSheet(name);
    const h = name === 'Docs' ? HEAD.concat(Array.from({length: DOC_CHUNKS}, (_, i) => 'json' + (i+1))) : ['time','who','path','what'];
    sh.getRange(1,1,1,h.length).setValues([h]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
/* ---------- who is updating (no password: each phone sends the name the person typed) ---------- */
function first_(name){ return String(name||'').trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g,''); }
function isAdmin_(name){ const a = String(props_().getProperty('PREP_ADMINS') || 'shubhangi').toLowerCase().split(/[,\s]+/).filter(Boolean); return a.indexOf(first_(name)) >= 0; }
function who_(name){ name = String(name||'').trim().replace(/\s+/g,' ').slice(0, 60); if(name.length < 3) fail('NAME'); return name; }
function log_(who, path, what){ try{ sheet_('Log').appendRow([Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'), who, path, what]); }catch(e){} }
/* ---------- documents ---------- */
const PATH_RE = /^(plan\/[A-Za-z0-9_.\-]{1,40}|status\/[A-Za-z0-9_.\-]{1,140})$/;
function coll_(path){ if(!PATH_RE.test(String(path||''))) fail('Bad record.'); return path.split('/')[0]; }
function rev_(next){ const p = props_(); let r = Number(p.getProperty('rev') || 0); if(next){ r++; p.setProperty('rev', String(r)); } return r; }
function rowOf_(sh, key){ if(sh.getLastRow() < 2) return 0;
  const c = sh.getRange(2,1,sh.getLastRow()-1,1).createTextFinder(key).matchEntireCell(true).findNext(); return c ? c.getRow() : 0; }
function read_(test){
  const sh = sheet_('Docs'), n = sh.getLastRow() - 1; if(n < 1) return [];
  const head = sh.getRange(2,1,n,HEAD.length).getValues(), hit = [];
  head.forEach((v,i) => { v[0] = String(v[0]); if(test(v)) hit.push(i); }); if(!hit.length) return [];
  const body = sh.getRange(2,HEAD.length+1,n,DOC_CHUNKS).getValues();
  return hit.map(i => { const v = head[i];
    if(v[4] === true || v[4] === 'TRUE') return {p: v[0], del: 1};
    let j = null; try{ j = JSON.parse(body[i].join('')); }catch(e){} return j ? {p: v[0], j: j} : null; }).filter(Boolean);
}
/* one mark or remark put into a record, with the name and time; returns the line for the Log */
function marks_(cur, fields, who, now){
  fields = fields && typeof fields === 'object' ? fields : {};
  const role = /^(Dean|PL)$/.test(String(fields.role)) ? String(fields.role) : ''; let changed = 0;
  Object.keys(fields).forEach(k => {
    let v = fields[k];
    if(FIELDS.indexOf(k) >= 0){ if(!/^[XPDN]$/.test(String(v))) return; }
    else if(TEXT_FIELDS.indexOf(k) >= 0){ v = String(v || '').slice(0, 200); }
    else return;
    cur[k] = v; cur[k + '_by'] = who; cur[k + '_role'] = role; cur[k + '_at'] = now; changed++;
  });
  if(!changed) fail('Nothing to save.');
  cur.by = who; cur.role = role; cur.t = now;
  return Object.keys(fields).filter(k => k !== 'role').map(k => k + '=' + String(fields[k]).slice(0, 40)).join(', ');
}
function get_(path){ const d = read_(v => v[0] === path)[0]; return d && d.j ? d.j : null; }
function write_(path, obj, who, what){
  const coll = coll_(path), json = JSON.stringify(obj);
  if(json.length > CHUNK*DOC_CHUNKS) fail('This record is too large to save.');
  const rev = rev_(true), sh = sheet_('Docs');
  const row = [path, coll, coll, rev, false, new Date().toISOString()].concat(Array.from({length: DOC_CHUNKS}, (_, i) => json.slice(i*CHUNK, (i+1)*CHUNK)));
  const r = rowOf_(sh, path); if(r) sh.getRange(r,1,1,row.length).setValues([row]); else sh.appendRow(row);
  log_(who, path, what || 'saved'); return rev;
}
/* ---- uploads (PDF, PPT and similar) ---- */
const UPLOAD_MAX_MB = 15, UPLOAD_EXT = ['pdf','ppt','pptx','pps','ppsx','doc','docx','xls','xlsx','jpg','jpeg','png','heic','webp'];
const DIARY_API = 'https://script.google.com/macros/s/AKfycbyvWTDOKOQ8F0vD-oy9vchmq04GdhfZfgtpomgWg73rIa13gmkrFkpZsvQl9ISZKrSFQw/exec';
function uploadFolder_(){ const p = props_(); let id = p.getProperty('UPLOAD_FOLDER');
  if(id){ try{ return DriveApp.getFolderById(id); }catch(e){} }
  const f = DriveApp.createFolder('FIS Teacher Preparation and Checking - Uploads'); p.setProperty('UPLOAD_FOLDER', f.getId()); return f; }
// only someone logged in to the staff (Diary) login may upload or open student records; the answer is remembered for 20 minutes
function staffToken_(token){ token = String(token || ''); if(token.length < 8) fail('Please log in again.');
  const cache = CacheService.getScriptCache(), key = 'tk' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token)).slice(0, 40);
  const hit = cache.get(key); if(hit){ try{ return JSON.parse(hit); }catch(e){} }
  let j = null; try{ j = JSON.parse(UrlFetchApp.fetch(DIARY_API, {method: 'post', contentType: 'text/plain', payload: JSON.stringify({fn: 'state', args: [token, Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), '']}), followRedirects: true, muteHttpExceptions: true}).getContentText()); }catch(e){}
  if(!j || !j.ok || !j.v || !j.v.me) fail('Please log in again.');
  const me = {name: String(j.v.me.name || ''), role: String(j.v.me.role || '')}; cache.put(key, JSON.stringify(me), 1200); return me; }
/* ---- student records: weekly certificates, library, awards (kept in the SDocs tab; student names never go to GitHub) ---- */
const ROSTER_SHEET = '1YJFmyT1jLnEl6o3UyddLs_C3kPoDw2U0ihqZouW9k4M';   // "Mentor Student Record Data" – Roster tab (Class | Section | Name)
const SPATH_RE = /^s\/(?:(?:cert|award)\/(?:[1-9]|1[01])[ABC]|lib\/(?:[1-9]|1[01])[ABC]\/\d{4}-\d\d|cfg\/[a-z0-9-]{2,20})$/;
const SHEAD = ['key','rev','updated','by','json1','json2'];
function sSheet_(){ const ss = ss_(); let sh = ss.getSheetByName('SDocs'); if(!sh){ sh = ss.insertSheet('SDocs'); sh.getRange(1,1,1,SHEAD.length).setValues([SHEAD]).setFontWeight('bold'); sh.setFrozenRows(1); } return sh; }
function sRev_(next){ const p = props_(); let r = Number(p.getProperty('srev') || 0); if(next){ r++; p.setProperty('srev', String(r)); } return r; }
function sRead_(test){ const sh = sSheet_(), n = sh.getLastRow() - 1; if(n < 1) return [];
  return sh.getRange(2,1,n,SHEAD.length).getValues().filter(v => test(String(v[0]), Number(v[1]))).map(v => { let j = null; try{ j = JSON.parse(String(v[4]) + String(v[5])); }catch(e){} return j ? {p: String(v[0]), j: j} : null; }).filter(Boolean); }
function sWrite_(path, obj, who){ const json = JSON.stringify(obj); if(json.length > CHUNK*2) fail('This list is too large to save.');
  const sh = sSheet_(), rev = sRev_(true), row = [path, rev, new Date().toISOString(), who, json.slice(0, CHUNK), json.slice(CHUNK)];
  const r = rowOf_(sh, path); if(r) sh.getRange(r,1,1,row.length).setValues([row]); else sh.appendRow(row); return rev; }
function sClean_(e){ const o = {}; Object.keys(e || {}).slice(0, 14).forEach(k => { if(!/^[a-z]{1,4}$/.test(k)) return; const v = e[k];
  if(typeof v === 'number' && isFinite(v)) o[k] = v; else if(typeof v === 'string') o[k] = v.slice(0, 200); }); return o; }
function roster_(){ const cache = CacheService.getScriptCache(), hit = cache.get('roster'); if(hit){ try{ return JSON.parse(hit); }catch(e){} }
  const sh = SpreadsheetApp.openById(props_().getProperty('ROSTER_SHEET') || ROSTER_SHEET).getSheetByName('Roster'); if(!sh || sh.getLastRow() < 2) fail('The student list is not available yet. Ask the Director.');
  const out = {}; sh.getRange(2,1,sh.getLastRow()-1,3).getValues().forEach(r => { const c = String(r[0]).trim(), x = String(r[1]).trim().toUpperCase(), n = String(r[2]).trim(); if(c && x && n) (out[c + x] = out[c + x] || []).push(n); });
  try{ cache.put('roster', JSON.stringify(out), 600); }catch(e){} return out; }
/* Run once from the editor after updating: asks for the Drive and web permissions that uploads need. */
function authorizeUploads(){ uploadFolder_(); UrlFetchApp.fetch(DIARY_API, {muteHttpExceptions: true}); sSheet_(); const n = Object.keys(roster_()).length; return 'Uploads and student records are ready. Sections in the student list: ' + n; }
const API = {
  me(who){ return {name: who, admin: isAdmin_(who)}; },
  all(){ return {rev: rev_(), docs: read_(() => true)}; },
  sync(since){ since = Number(since) || 0; const rev = rev_();
    if(since >= rev) return {rev: rev, docs: []};
    return {rev: rev, docs: read_(v => Number(v[3]) > since)}; },
  // a mark or remark on one lesson: merged into the record, name and time stamped by the server
  merge(path, fields, who){
    if(coll_(path) !== 'status') fail('Bad record.');
    const cur = get_(path) || {}, what = marks_(cur, fields, who, Date.now());
    const rev = write_(path, cur, who, what);
    return {rev: rev, j: cur};
  },
  // several marks from one phone in one request: same rules as merge, one pass over the sheet.
  // Each item carries its own name; a mark that breaks a rule is refused alone, the rest are saved.
  mergeMany(items){
    items = Array.isArray(items) ? items.slice(0, 80) : []; if(!items.length) fail('Nothing to save.');
    const sh = sheet_('Docs'), n = Math.max(0, sh.getLastRow() - 1), W = HEAD.length + DOC_CHUNKS, now = Date.now();
    const rowAt = {}; if(n) sh.getRange(2,1,n,1).getValues().forEach((r,i) => { const k = String(r[0]); if(!(k in rowAt)) rowAt[k] = i + 2; });
    const cur = {}, order = [], logs = [], res = [];
    items.forEach(it => { let path = '';
      try{ path = String(it && it.path || ''); const who = who_(it && it.who); if(coll_(path) !== 'status') fail('Bad record.'); res.push({p: path, who: who, fields: it.fields}); }
      catch(x){ const m = String(x && x.message || x); res.push({p: path, ok: 0, err: m === 'NAME' ? 'Type your full name first.' : m}); } });
    res.forEach(r => { if(r.err || (r.p in cur)) return; let j = null; const row = rowAt[r.p];   // sheet reads are outside the per-mark checks: a sheet failure fails the whole request and the phone sends it again
      if(row){ const v = sh.getRange(row,1,1,W).getValues()[0]; if(!(v[4] === true || v[4] === 'TRUE')){ try{ j = JSON.parse(v.slice(HEAD.length).join('')); }catch(e){} } }
      cur[r.p] = j || {}; });
    res.forEach(r => { if(r.err) return;
      try{ const next = JSON.parse(JSON.stringify(cur[r.p])), what = marks_(next, r.fields, r.who, now);
        if(JSON.stringify(next).length > CHUNK*DOC_CHUNKS) fail('This record is too large to save.');
        cur[r.p] = next; if(order.indexOf(r.p) < 0) order.push(r.p); logs.push([r.who, r.p, what]); r.ok = 1; }
      catch(x){ r.ok = 0; r.err = String(x && x.message || x); } });
    let rev = rev_();
    if(order.length){ props_().setProperty('rev', String(rev + order.length));   // numbers are reserved before the rows are written
      const iso = new Date().toISOString(), fresh = [];
      order.forEach(p => { rev++; const json = JSON.stringify(cur[p]);
        const row = [p, 'status', 'status', rev, false, iso].concat(Array.from({length: DOC_CHUNKS}, (_, i) => json.slice(i*CHUNK, (i+1)*CHUNK)));
        if(rowAt[p]) sh.getRange(rowAt[p],1,1,W).setValues([row]); else fresh.push(row); });
      if(fresh.length) sh.getRange(sh.getLastRow()+1,1,fresh.length,W).setValues(fresh);
      try{ const lg = sheet_('Log'), t = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'); lg.getRange(lg.getLastRow()+1,1,logs.length,4).setValues(logs.map(l => [t].concat(l))); }catch(e){} }
    return {rev: rev, res: res.map(r => r.ok ? {ok: 1, p: r.p, j: cur[r.p]} : {ok: 0, p: r.p, err: r.err})};
  },
  // lesson plans for a month (loading a planner, setting a lesson's date): Dean / Director only
  set(path, obj, who){
    if(coll_(path) !== 'plan') fail('Bad record.');
    if(!isAdmin_(who)) fail('Only the Dean or the Director can change the lesson plan.');
    if(!obj || typeof obj !== 'object' || Array.isArray(obj)) fail('Bad record.');
    return {rev: write_(path, obj, who, 'plan saved')};
  },
  // what this deployment can do (the pages show the upload button only when this answers)
  caps(){ return {upload: 1, maxMb: UPLOAD_MAX_MB, students: 1}; },
  // a PDF / PPT / sheet chosen on a phone: saved in the school's Drive upload folder, viewable by link, link returned
  upload(name, mime, b64, token, who){
    name = String(name || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').trim().slice(0, 120); mime = String(mime || '');
    const ext = (name.match(/\.([A-Za-z0-9]{2,5})$/) || [])[1]; 
    if(!name || !ext || UPLOAD_EXT.indexOf(ext.toLowerCase()) < 0) fail('Only PDF, PPT, Word, Excel or image files can be uploaded.');
    b64 = String(b64 || ''); if(!b64) fail('The file is empty.');
    if(b64.length > UPLOAD_MAX_MB * 1024 * 1024 * 1.37) fail('The file is larger than ' + UPLOAD_MAX_MB + ' MB.');
    staffToken_(token);
    const blob = Utilities.newBlob(Utilities.base64Decode(b64), mime || 'application/octet-stream', name);
    const f = uploadFolder_().createFile(blob);
    try{ f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }catch(e){}
    f.setDescription('Uploaded from Teacher Preparation and Checking by ' + who);
    log_(who, 'upload', name + ' (' + f.getId() + ')');
    return {id: f.getId(), url: 'https://drive.google.com/file/d/' + f.getId() + '/view', name: name};
  },
  // ---- student records (every call needs the staff login token) ----
  roster(token){ staffToken_(token); return roster_(); },
  spull(since, token){ staffToken_(token); since = Number(since) || 0; const rev = sRev_(); if(since >= rev) return {rev: rev, docs: []}; return {rev: rev, docs: sRead_((p, r) => r > since)}; },
  // one change to one list: add / addm (several) / upd / del an item, or put a whole settings record
  sop(path, op, payload, token){ const me = staffToken_(token), who = me.name; if(!SPATH_RE.test(String(path || ''))) fail('Bad record.');
    const cur = (sRead_(p => p === path)[0] || {}).j || {}, now = Date.now(); let items = Array.isArray(cur.items) ? cur.items : [];
    if(op === 'put'){ if(path.indexOf('s/cfg/') !== 0 || !payload || typeof payload !== 'object' || Array.isArray(payload)) fail('Bad record.'); const o = payload; o.by = who; o.at = now; return {rev: sWrite_(path, o, who), j: o}; }
    if(path.indexOf('s/cfg/') === 0) fail('Bad record.');
    const stamp = e => { e = sClean_(e); if(!/^[a-z0-9]{6,16}$/.test(String(e.id || ''))) fail('Bad record.'); return e; };
    if(op === 'add' || op === 'addm'){ (op === 'add' ? [payload] : (Array.isArray(payload) ? payload.slice(0, 60) : [])).forEach(e => { e = stamp(e); if(items.some(x => x.id === e.id)) return; e.by = who; e.at = now; items.push(e); }); }
    else if(op === 'upd'){ const e = stamp(payload), x = items.filter(y => y.id === e.id)[0]; if(!x) fail('This entry is no longer there. Refresh and try again.'); Object.keys(e).forEach(k => { if(k !== 'id' && k !== 'by' && k !== 'at') x[k] = e[k]; }); x.uby = who; x.uat = now; }
    else if(op === 'del'){ const id = String((payload || {}).id || ''); items = items.filter(x => x.id !== id); }
    else fail('Bad request.');
    const o = {items: items}; const rev = sWrite_(path, o, who); log_(who, path, op); return {rev: rev, j: o}; },
  // one-time import of a lesson file (plans and earlier marks) prepared by Claude
  importFile(data, who){
    if(!isAdmin_(who)) fail('Only the Dean or the Director can load a lesson file.');
    data = data && typeof data === 'object' ? data : {}; let n = 0;
    Object.keys(data).forEach(path => { coll_(path); const o = data[path];
      if(o && typeof o === 'object' && !Array.isArray(o)){ write_(path, o, who, 'imported'); n++; } });
    return {rev: rev_(), n: n};
  }
};
function doPost(e){
  let req = {}; try{ req = JSON.parse(e.postData.contents); }catch(x){}
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  const fn = API[req.fn]; if(!fn) return out({ok: false, err: 'Unknown request.'});
  const write = ['merge','mergeMany','set','importFile','sop'].indexOf(req.fn) >= 0, lock = LockService.getScriptLock();
  try{
    let args = req.args || [];
    const who = who_(req.who);
    if(req.fn === 'me') args = [who];
    else if(req.fn === 'importFile') args = [args[0], who];
    else if(req.fn === 'upload') args = args.slice(0, 4).concat([who]);
    else if(req.fn === 'sop') args = args.slice(0, 4);
    else if(req.fn === 'mergeMany') args = args.slice(0, 1);
    else if(write) args = args.slice(0, 2).concat([who]);
    if(write && !lock.tryLock(25000)) return out({ok: false, err: 'Server busy, trying again.'});
    return out({ok: true, v: fn.apply(null, args)});
  }catch(x){ const m = String(x && x.message || x); return out({ok: false, err: m === 'NAME' ? 'Type your full name first.' : m, name: m === 'NAME' ? 1 : 0});
  }finally{ if(write) try{ lock.releaseLock(); }catch(x){} }
}
function doGet(){ return ContentService.createTextOutput('FIS Academic Preparation Tracker API is running.'); }
/* Run once after pasting: creates the tabs and loads the November–December lesson plan. */
function setupSheets(){
  sheet_('Docs'); sheet_('Log'); const sh = sheet_('Docs');
  Object.keys(SEED).forEach(path => { if(!rowOf_(sh, path)) write_(path, SEED[path], 'setup', 'seeded'); });
}
