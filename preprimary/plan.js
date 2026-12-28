// Nursery yearly planner, pages 3 and 4. One line per plan day:  day ~ work items ~ assignment
// Work items are split by ";" and start with their subject: E English, H Hindi, M Maths, P play / drawing / lines.
// Item ids are "day.position" (54.2). Saved records use them, so keep the order when correcting a label.
const NURSERY = `1~P:Play~
2~P:Play~
3~P:Play~
4~P:Play~
5~P:Play~
6~P:Play~
7~P:Play~Scribbling 1
8~P:Drawing Book P1~Scribbling 2
9~P:Drawing Book P2~Scribbling 3
10~P:Drawing Book P3~Scribbling 4
11~P:Drawing Book P4 & 5 half~Pattern ↓
12~P:Drawing Book P5 half & 6~Activity
13~P:Drawing Book P7 & 8 half~Pattern →
14~P:Drawing Book P8 half & 9~Activity
15~P:Drawing Book P10 & 11~Pattern /
16~P:Drawing Book P12, 13, 14~Pattern \\
17~P:Drawing Book P15, 16, 17~Mix /\\ \\/
18~P:Drawing Book P18 & 19~Activity zigzag
19~P:Drawing Book P20, 21, 22~Curve (
20~P:Drawing Book P23, 24, 25~Curve )
21~P:Standing line (1)~Activity fish
22~P:Standing line (2)~Standing line |
23~P:Sleeping line (1)~Sleeping line — (1)
24~P:Sleeping line (2)~Sleeping line — (2)
25~P:Slanting line / (1)~Slanting line / (1)
26~P:Slanting line / (2)~Slanting line / (2)
27~P:Slanting line \\ (1)~Slanting line \\ (1)
28~P:Slanting line \\ (2)~Slanting line \\ (2)
29~E:A (1)~A (1)
30~M:1 (1)~1 (1)
31~E:A (2)~A (2)
32~M:1 (2)~1 (2)
33~E:B (1)~B (1)
34~M:2 (1)~2 (1)
35~E:B (2)~B (2)
36~M:2 (2)~2 (2)
37~E:AABB~AABB
38~M:1122~1122
39~E:C (1) + colour~C (1)
40~M:3 (1) + colour~3 (1)
41~E:C (2)~C (2)
42~M:3 (2)~3 (2)
43~E:D (1) + colour~D (1)
44~M:4 (1) + colour~4 (1)
45~E:D (2)~D (2)
46~M:4 (2)~4 (2)
47~E:A–D (1)~CCDD
48~M:5 (1) + colour~3344
49~E:A–D (2)~A–D (1)
50~M:5 (2);M:1 to 5~5 (1)
51~E:Activity A–D + Test~A–D (2)
52~M:1–5 (1);M:1–5 (2)~5 (2)
53~H:अ (1) + colour~अ (1)
54~E:E (1);E:E (2)~E
55~M:Activity 1–5 + Test~1–5
56~H:अ (2)~अ (2)
57~E:F (1);E:F (2)~F
58~M:6 (1);M:6 (2)~6
59~H:आ (1)~
60~E:G (1) + colour~EEFF
61~M:1 to 6 + colour 7~1–6
62~H:आ (2)~आ
63~E:G (2)~G
64~M:7 (1);M:7 (2)~7
65~H:अ अ आ आ~अ अ आ आ
66~E:H (1);E:H (2)~H
67~M:1 to 7 + colour 8~1–7
68~H:इ (1)~इ (1)
69~E:EFGH / A–H~GGHH
70~M:8 (1);M:8 (2)~8
71~H:इ (2)~इ (2)
72~E:Activity A–H, 2 pages~EFGH
73~M:1–8 + colour 9~1–8
74~H:ई (1)~ई (1)
75~E:I (1);E:I (2)~I
76~M:9 (1);M:9 (2)~9
77~H:ई (2)~ई (2)
78~E:J (1);E:J (2)~J
79~M:1 to 9 + colour 10~1–9
80~H:इ इ ई ई~इ इ ई ई
81~E:K (1)~IIJJ
82~M:10 (1);M:10 (2)~10
83~H:अ–ई (1)~इ इ ई ई
84~E:K (2)~K
85~M:1 to 10 (1)~1–10
86~H:अ–ई (2) + Activity;M:1–10 (2)~अ–ई
87~E:L;E:IJKL;M:1–10 (3)~1–10
88~H:उ (1);H:उ (2);M:Activity Test~उ
89~E:Activity + A–L + Test;M:1–11, colour~L
90~H:ऊ (1);H:ऊ (2);M:12;M:1–12~ऊ
91~E:M (1);M:13;M:1–13~IJKL
92~H:उ उ ऊ ऊ;M:14;M:1–14~उ उ ऊ ऊ
93~E:M (2);M:15;M:1–15~A–L
94~H:अ–ऊ;M:1–15 + Activity~1–15
95~E:N (1);M:16;M:1–16~M
96~H:ऋ (1);M:17;M:1–17~अ–ऊ
97~E:N (2);M:18;M:1–18~N
98~H:ऋ (2);M:19;M:1–19~ऋ
99~E:O (1);M:20;M:1–20~11–20
100~H:ए (1);H:ए (2);M:1–20~ए
101~E:O (2);M:1–20, Activity, Test~O
102~H:ऋ ऋ ए ए;M:21–30~ऋ ऋ ए ए
103~E:P;E:A–P;M:1–30~P
104~H:अ–ए (1);M:1–30~1–20
105~E:Activity A–P + Test;M:Activity + Test~MNOP
106~H:अ–ए (2);H:Test + Activity अ–ए;M:31–40~अ–ए
107~E:Q (1);M:1–40~21–30
108~H:ऐ (1);M:1–40~1–30
109~E:A–Q;M:Activity + Test~Q
110~H:ऐ (2);M:41–50~ऐ
111~E:R;E:A–R;M:1–50~31–40
112~H:ओ (1);M:Fill ups~अ–ऐ
113~E:S;M:1–50~R
114~H:ओ (2);M:1–50~1–40
115~E:A–S;M:Activity~S
116~H:ऐ ऐ ओ ओ;M:Activity~ओ
117~E:T;E:A–T~41–50
118~H:औ (1)~ऐ ऐ ओ ओ
119~E:Activity + Test (A–T)~QRST
120~H:औ (2)~औ
121~E:U;E:A–U~A–J
122~H:अं (1);H:अं (2)~अं
123~E:V;E:A–V~UUVV
124~H:औ औ अं अं~औ औ अं अं
125~E:W;E:A–W~1–50
126~H:अः (1);H:अः (2)~अः
127~E:X;E:A–X~WWXX
128~H:अ–अः (1)~1–50
129~E:Y;E:A–Y~UVWX
130~H:अ–अः (2)~अ–अः
131~E:Z;E:A–Z~YYZZ
132~H:खाली स्थान~अ–अः (1)
133~E:Activity + A–Z~A–Z`;
// Entries where the paper was folded, overwritten or unclear
const CHECK = {1:'Page says Play for days 1–7',59:'No assignment printed',85:'Pencil mark beside it',90:'On the paper fold, read as ऊ',103:'Printed "P – AP", read as P, A–P',106:'अ–ए (2) placed here, as in the Nursery A register',107:'No Q (2) in the plan',112:'Pencil change: 1–50 to Fill ups',113:'Pencil change: Fill ups to 1–50',115:'Pencil change: 1–50 to Activity'};
const LETTERS={E:[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],H:['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ','अं','अः'],M:Array.from({length:50},(_,i)=>String(i+1))};
const SUBJ={E:'English',M:'Maths',H:'Hindi',P:'Play and lines'};
function unitsOf(s,l){ // which letter or number a page teaches
  if(s==='P')return[];
  if(l==='1–11, colour')return['11'];
  if(s==='M'){const r=l.match(/^(21|31|41)–(\d+)$/);if(r)return LETTERS.M.slice(r[1]-1,+r[2])}
  const m=l.match(s==='E'?/^([A-Z])(?= \(| \+|$)/:s==='H'?/^(अः|अं|[अआइईउऊऋएऐओऔ])(?= \(| \+|$)/:/^(\d\d?)(?= \(| \+|$)/);
  return m?[m[1]]:[];
}
const DAYS=[],ITEMS=[],IDX={};
for(const line of NURSERY.split('\n')){
  const [n,w,a]=line.split('~'),day={n:+n,items:[],a};
  w.split(';').forEach((x,i)=>{const it={id:n+'_'+(i+1),day:+n,s:x[0],l:x.slice(2),i:ITEMS.length};it.u=unitsOf(it.s,it.l);ITEMS.push(it);IDX[it.id]=it;day.items.push(it)});
  DAYS[+n]=day;
}
const LAST=DAYS.length-1;
const UNIT={E:{},H:{},M:{}};for(const it of ITEMS)for(const u of it.u)(UNIT[it.s][u]??=[]).push(it.id);

/* ---------- progress rules (no page code here, so they can be tested) ---------- */
const real=e=>e&&(e.s==='P'||e.s==='A');
// everything done and sent, from the starting point and the log, leaving out one date
function doneSets(k,skip,upto){
  const w=new Set,a=new Set,b=+k.base||0;
  for(const it of ITEMS)if(it.day<=b)w.add(it.id);
  for(let n=1;n<=b;n++)a.add(n);
  for(const [d,e] of Object.entries(k.d||{})){if(d===skip||!real(e)||upto&&d>upto)continue;if(e.s==='P'){for(const x of e.w||[])if(IDX[x])w.add(x);for(const n of e.a||[])a.add(+n)}}
  return{w,a};
}
const dayDone=(n,w)=>DAYS[n].items.every(i=>w.has(i.id));
const nextItem=w=>ITEMS.find(i=>!w.has(i.id));
// assignments that go home with these pages: each plan day the pages complete
function sendFor(pages,done){const all=new Set([...done.w,...pages]);return[...new Set(pages.map(x=>IDX[x].day))].filter(n=>DAYS[n].a&&!done.a.has(n)&&dayDone(n,all)).sort((x,y)=>x-y)}
// default for a date: finish the child's current plan day
function planned(done){const f=nextItem(done.w);if(!f)return{w:[],a:[]};const w=DAYS[f.day].items.filter(i=>!done.w.has(i.id)).map(i=>i.id);return{w,a:sendFor(w,done)}}
// a page can be chosen only when earlier pages of its subject (and all play, drawing and lines) are done
function blocker(id,have){const it=IDX[id];return ITEMS.find(x=>x.i<it.i&&(x.s===it.s||x.s==='P')&&!have.has(x.id))}
function status(k,upto){
  const done=doneSets(k,null,upto),nx=nextItem(done.w),b=+k.base||0;let P=0,A=0,fin=0,lastW=null,lastA=null,gone=0;
  const ds=Object.keys(k.d||{}).filter(d=>real(k.d[d])&&(!upto||d<=upto)).sort();
  for(const d of ds){const e=k.d[d];if(e.s==='A'){A++;gone++}else{P++;gone=0;if(e.w?.length)lastW={d,w:e.w};if(e.a?.length)lastA={d,a:e.a}}}
  for(let n=1;n<=LAST;n++)if(dayDone(n,done.w))fin++;
  const pend=[];for(let n=b+1;n<=LAST;n++)if(DAYS[n].a&&!done.a.has(n)&&dayDone(n,done.w))pend.push(n);
  const sub={};for(const s of 'EMH'){const st=LETTERS[s].map(u=>{const c=UNIT[s][u]||[],h=c.filter(x=>done.w.has(x)).length;return c.length&&h===c.length?2:h?1:0});
    const it=ITEMS.filter(i=>i.s===s),dn=it.filter(i=>done.w.has(i.id));sub[s]={st,n:st.filter(x=>x===2).length,last:dn.at(-1),next:it.find(i=>!done.w.has(i.id))}}
  return{done,day:nx?nx.day:null,nx,P,A,fin,pace:fin-b-P,lastW,lastA,gone,pend,sub,ds};
}
if(typeof module!=='undefined')module.exports={DAYS,ITEMS,IDX,LAST,UNIT,LETTERS,doneSets,planned,sendFor,blocker,status,nextItem};
