'use strict';
/* ---------- days that matter in Pakistan ---------- */
/* Fixed dates repeat. Moon-dependent dates for 2027 follow the expected list; later years are worked out one day after the Umm al-Qura calendar. All can shift a day with the moon. */
const HOLF=[['01-01','newyear','New Year’s Day','Happy New Year'],['02-05','kashmir','Kashmir Solidarity Day','With Kashmir today'],['03-23','pakday','Pakistan Day','Pakistan Day Mubarak'],['05-01','labour','Labour Day','To everyone who works with their hands'],['05-28','takbeer','Youm-e-Takbeer','Youm-e-Takbeer'],['08-14','azadi','Independence Day','Jashn-e-Azadi Mubarak'],['11-09','iqbal','Iqbal Day','Iqbal Day'],['12-25','quaid','Quaid-e-Azam Day','Quaid-e-Azam Day']];
const HOLM={2027:{ramadan:'2027-02-09',fitr:'2027-03-10',adha:'2027-05-17',ashura:'2027-06-14',milad:'2027-08-15'}};
const HOLT={ramadan:['ramadan','First day of Ramadan','Ramadan Mubarak',1],fitr:['fitr','Eid-ul-Fitr','Eid Mubarak',3],adha:['adha','Eid-ul-Azha','Eid Mubarak',3],ashura:['ashura','Ashura','A quiet day',2],milad:['milad','Eid Milad-un-Nabi','Eid Milad-un-Nabi Mubarak',1]};
const moonDays=y=>{if(HOLM[y])return HOLM[y];const o={};try{const f=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',timeZone:'UTC'}),W={'1/9':'ramadan','1/10':'fitr','10/12':'adha','9/1':'ashura','12/3':'milad'};for(let i=0;i<366;i++){const d=new Date(Date.UTC(y,0,1+i)),p={};for(const x of f.formatToParts(d))p[x.type]=x.value;const k=W[p.day+'/'+p.month];if(k){const e=new Date(+d+864e5);o[k]=o[k]||e.toISOString().slice(0,10)}}}catch{}return HOLM[y]=o};
const addD=(k,n)=>iso(new Date(+D(k)+n*864e5));
const holidays=y=>{const a=HOLF.map(([d,t,n,g])=>({d:`${y}-${d}`,t,n,g,e:`${y}-${d}`})),m=moonDays(y);for(const k in m){const[t,n,g,l]=HOLT[k],d=addD(m[k],S.moonAdj||0);a.push({d,t,n,g,e:addD(d,l-1),m:1})}return a.sort((p,q)=>p.d.localeCompare(q.d))};
const holToday=(k=today())=>holidays(+k.slice(0,4)).find(h=>k>=h.d&&k<=h.e);
const holNext=(k=today())=>[...holidays(+k.slice(0,4)),...holidays(+k.slice(0,4)+1)].find(h=>h.d>k);

/* ---------- a different hello every time ---------- */
const HI={
early:'You beat the sun|Up before the birds|First light, first move|The quiet hours are yours|Early start. Well done.|The day hasn’t noticed you yet|Chai first, then the world|Nobody’s up. Perfect.|A head start on today|The road’s empty. Go.|Best hour of the day, this|Soft light, clear head',
morning:'Good morning|A fresh page|Let’s make it a good one|What matters today?|Start small, start now|Today’s wide open|Ready when you are|Morning light looks good on you|One good morning changes a day|Hello, you|Let’s go gently|There’s time for all of it|Pick one thing. Win it.|Good things are allowed today|Shoulders down, chin up|The kettle’s on, right?|Here’s to an easy start|You again. Good.',
noon:'Good afternoon|Plenty of day left|Keep the thread going|Lunch done? Back to it.|One small win before tea|The day’s in your hands|You’re further than you think|Second half starts now|Stand up. Stretch. Then this.|Halfway is a good place|Still going. Still good.|A calm hour goes a long way|Drink something. Then begin.|Right on time',
evening:'Good evening|Golden hour|Put the day down|How did it go?|Loosen your shoulders|The day’s winding down|Time to be a person again|Good light out there|Something nice for dinner?|Work can wait now|You made it to the good part|Evening suits you|Slow the pace a little|Who are you seeing tonight?',
night:'Good night|Stars are out|Winding down?|Let today be enough|Soft landing|Tomorrow can wait|Quiet now|Dim the lights|One last look, then sleep|You did what you could|Close the tabs in your head|The day’s signed off|Rest counts too|Nearly there. Lights low.',
late:'Still up?|The world’s asleep|Night owl hours|It’s late. Be kind to yourself.|Sleep helps more than scrolling|Tomorrow’s you says thanks|The moon’s got the late shift|Whatever it is, it’ll keep|Five more minutes, then bed'};
const HD=['Sunday, slowly|Sundays are for topping up|Plan the week or don’t. Both fine.|A long breath of a day','Monday, gently|New week, clean slate|Monday’s nicer than its reputation|Set the tone today','Tuesday, steady|Tuesdays get things done|Find the rhythm','Midweek already|Top of the hill|Wednesday. Keep it light.','Nearly there|Thursday smells like Friday|One more good push','Friday at last|Friday feels right|End the week on a good note|Finish strong, then stop','Saturday. No alarm.|The good kind of empty day|Saturday’s yours|Do something with no point today'];
const HS=[['Blanket weather','Cold hands, warm chai','Peanuts and sunshine season','Winter suits this view'],['Everything’s growing again','Open a window','Spring did its bit. Your turn.','The good weather’s here'],['Find some shade','Mango season. Enough said.','Hot one. Keep your bottle close.','Slow down, it’s summer'],['The air’s turning','Best walking weather','Softer light these days','Autumn’s in no hurry']];
/* lines that only show up when they're true */
const HL=x=>{const o=[],a=(w,h,s)=>o.push([w,h,s]);
 if(x.gap>=3)a(9,x.gap>30?'It’s good to see you again':'Welcome back',`${x.gap} days away. Nothing’s lost, start with one thing.`);
 if(x.m===0&&x.d<=7&&x.d>1)a(3,'Week one. Keep going.','Nobody remembers a perfect start. They remember who carried on.');
 if(x.d===1)a(4,`Hello, ${x.month}`,'New month, clean page.');
 if(x.streak>=7)a(2,`${x.streak} days in a row`,'That’s who you are now.');
 if(x.better&&x.better%30===0)a(5,`${x.better} better days`,'There’s new fruit on your tree.');
 if(x.all)a(4,'Everything’s done','Every habit, ticked. Go enjoy yourself.');
 if(x.left===1)a(4,'One to go','Finish the last habit and the scene is complete.');
 if(x.pay===0)a(6,'It’s payday','Move a little to savings before you spend.');
 if(x.pay===1)a(3,'Payday tomorrow','Almost there.');
 if(x.bill)a(5,`${x.bill} is due today`,'Two minutes and it’s off your mind.');
 if(x.score>=80&&x.part!=='evening'&&x.part!=='night')a(3,'Yesterday was a good one',`You scored ${x.score}. Do more of whatever that was.`);
 if(x.score!=null&&x.score<40&&x.part==='morning')a(4,'New day, clean start','Yesterday was heavy. It gets one day, not two.');
 if(x.sleep&&x.sleep<5.5&&x.h<13)a(4,'Easy does it today',`${x.sleep} hours is a short night. Go to bed early tonight.`);
 if(x.sleep>=7.5&&x.h<11)a(2,'You slept well',`${x.sleep} hours. You’ll feel that today.`);
 if(x.water===0&&x.h>10&&x.h<20)a(3,'Water first','You haven’t had a glass yet.');
 if(x.gym&&x.h>5&&x.h<21)a(3,x.gym,x.gymS);
 if(x.tasks===0&&x.did>2)a(3,'Desk is clear',`${x.did} things done today. Close the laptop.`);
 if(x.imp&&x.h>6&&x.h<17)a(2,'One big thing today',x.imp);
 if(x.moon==='Full moon'&&(x.h>17||x.h<5))a(5,'Full moon tonight','Go and look for a minute.');
 if(x.moon==='New moon'&&(x.h>18||x.h<4))a(3,'No moon tonight','Best night for stars.');
 if(x.doy%100===0)a(6,`Day ${x.doy} of ${x.y}`,`${x.left365} left to play with.`);
 if(x.left365===0)a(9,x.h>=17?'Last night of the year':'Last day of the year',x.h>=17?x.nye:'Look back once. Then look up.');
 else if(x.left365<=7)a(4,`${x.left365} ${x.left365===1?'day':'days'} left in ${x.y}`,'Finish something small. It feels good.');
 if(x.eve)a(8,`${x.eve} tomorrow`,x.eveM?'If the moon agrees.':'Plan something nice.');
 else if(x.soon)a(2,`${x.soon.n} in ${x.soon.in} days`,x.soon.m?'The moon has the final say.':'Something to look forward to.');
 return o};
const HOLS={newyear:['A new year, still in its wrapping.','365 blank days. No rush.'],kashmir:['A day of solidarity.'],pakday:['This day marks the Lahore Resolution of 1940.'],labour:['Rest today if you can. You earned it.'],takbeer:['Pakistan tested its nuclear devices at Chagai on this day in 1998.'],azadi:[x=>`${x.y-1947} years since 1947. Pakistan Zindabad.`],iqbal:['Allama Iqbal was born on this day in 1877, in Sialkot.'],quaid:['Muhammad Ali Jinnah was born on this day in 1876. And a merry Christmas to all who celebrate.'],ramadan:['May it be a gentle month.'],fitr:['Sheer khurma first. Everything else later.','Call the people you miss.'],adha:['Share a plate with someone today.','Go easy, there’s a lot of food coming.'],ashura:['Wishing you a calm and thoughtful day.'],milad:['Lights up tonight. Wishing you peace.']};
const partOf=h=>h<4?'late':h<7?'early':h<12?'morning':h<17?'noon':h<21?'evening':'night';
/* pick one: true-today lines first, then time, day and season, never one of the last 60 */
const greet=x=>{const seen=S.gs||(S.gs=[]),nm=S.name&&Math.random()<.5?', '+S.name:'',f=l=>l.filter(v=>!seen.includes(v[1])),done=(h,s)=>{seen.push(h);if(seen.length>60)seen.splice(0,seen.length-60);return{h:/[.?!]$/.test(h)||h.length>20?h:h+nm,s}};
 if(x.hol&&!(S.hs===x.hol.t+today())){S.hs=x.hol.t+today();const l=HOLS[x.hol.t],s=l[Math.floor(Math.random()*l.length)];return{h:x.hol.g+(S.name&&x.hol.t!=='ashura'&&x.hol.t!=='kashmir'&&x.hol.g.length<16?', '+S.name:''),s:typeof s==='function'?s(x):s,hol:x.hol}}
 const live=f(HL(x)),r=Math.random(),tot=live.reduce((a,v)=>a+v[0],0);if(live.length&&(r<.5||live.some(v=>v[0]>=9))){let q=Math.random()*tot;for(const v of live){q-=v[0];if(q<=0||v[0]>=9)return done(v[1],v[2])}}
 const pool=(r<.68?HD[x.wd].split('|'):r<.78?HS[x.season]:HI[x.part].split('|')).map(h=>[1,h]),p=f(pool),l=p.length?p:f(HI[x.part].split('|').map(h=>[1,h]));const L1=l.length?l:HI[x.part].split('|').map(h=>[1,h]);return done(L1[Math.floor(Math.random()*L1.length)][1],null)};
