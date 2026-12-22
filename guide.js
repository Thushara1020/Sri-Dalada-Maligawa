'use strict';
const $=id=>document.getElementById(id);
const icons={
 door:'<path d="M4 21V7a8 6 0 1 1 16 0v14M1.7 21H9m6 0h7.3M12 19V9m-4 4 4-4 4 4"/>',
 sun:'<circle cx="12" cy="12" r="4.1"/><path d="M12 1.7V4m0 16v2.3M1.7 12H4m16 0h2.3M4.5 4.5l1.8 1.8m11.4 11.4 1.8 1.8m-15 0 1.8-1.8M17.7 6.3l1.8-1.8"/>',
 moon:'<path d="M20.7 14.4a9 9 0 0 1-11.1-11 9.1 9.1 0 1 0 11.1 11Z"/><path d="M17 3v6m-3-3h6"/>',
 muted:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 music:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 shrink:'<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
 help:'<circle cx="12" cy="12" r="9.2"/><path d="M9.4 9a2.65 2.65 0 1 1 4.16 2.2Q12 12 12 13.5m0 3h.01"/>',
 next:'<path d="m9 5 7 7-7 7"/>',previous:'<path d="m15 5-7 7 7 7"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 3.8a1.5 1.5 0 0 1 2.3-1.3l13 8.25a1.5 1.5 0 0 1 0 2.5l-13 8.25A1.5 1.5 0 0 1 5 20.2z"/>',
 stop:'<rect x="4" y="4" width="16" height="16" rx="2" fill="currentColor"/>',
 pin:'<path d="M20 10c0 5.4-8 12-8 12S4 15.4 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 map:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3ZM8 3v15m8-12v15"/>',
 mouse:'<rect x="5.5" y="2" width="13" height="20" rx="6.5"/><path d="M12 6v4"/>',
 camera:'<path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
 eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const copy={
 openCanopyDoor:['Open Golden Canopy door','රන් වියනේ දොර අරින්න'],closeCanopyDoor:['Close Golden Canopy door','රන් වියනේ දොර වසන්න'],
 preparing:['Preparing your walk…','සංචාරය සූදානම් කරමින්…'],
 online:['Requires internet','අන්තර්ජාලය අවශ්‍යයි'],
 title:['Sri Dalada Maligawa','ශ්‍රී දළදා මාලිගාව'],city:['Kandy, Sri Lanka','මහනුවර, ශ්‍රී ලංකාව'],
 point:['Nearby place','ළඟම ස්ථානය'],walk:['Walk freely','නිදහසේ ඇවිදින්න'],look:['Drag to look','ඇද බලන්න'],camera:['Camera','කැමරාව'],
 previous:['Previous viewpoint','පෙර දසුන'],next:['Next viewpoint','ඊළඟ දසුන'],more:['About this place','මෙම ස්ථානය ගැන'],
 listen:['Turn on ambient sound','පරිසරයේ හඬ අසන්න'],mute:['Mute sound','හඬ නවත්වන්න'],
 full:['Full screen','සම්පූර්ණ තිරය'],window:['Exit full screen','කුඩා තිරය'],
 help:['Walking controls','ගමන් කරන ආකාරය'],evening:['Switch to dusk','සැඳෑ දසුනට මාරු වන්න'],day:['Switch to daylight','දිවා දසුනට මාරු වන්න'],
 angle:['Change camera height','කැමරාවේ උස වෙනස් කරන්න'],guide:['Guided walk','ස්වයංක්‍රීය ගමන'],stop:['Stop walk','නවත්වන්න'],
 enter:['Enter temple','ඇතුළට යන්න'],outside:['To grounds','පිටතට යන්න'],library:['Visit library','පුස්තකාලයට'],allPlaces:['25 places','ස්ථාන 25'],
 openDoor:['Open temple door','දොර අරින්න'],closeDoor:['Close temple door','දොර වසන්න'],door:['Doors','දොරවල්'],doorControl:['Click / Tap · F','Click / තට්ටු කරන්න · F'],
 openLibraryDoor:['Open library door','පුස්තකාල දොර අරින්න'],closeLibraryDoor:['Close library door','පුස්තකාල දොර වසන්න'],
 openUpperDoor:['Open upper door','ඉහළ දොර අරින්න'],closeUpperDoor:['Close upper door','ඉහළ දොර වසන්න'],
 section4:['Palace and lakeside','මාලිගාව හා වැව අසල'],section5:['Four great devalayas','සතර මහා දේවාල'],
 newWalk:['Guided walk · 16–25','ස්වයංක්‍රීය ගමන · 16–25'],museum:['Museum','කෞතුකාගාරය'],newHall:['New shrine','අලුත් මාලිගාව'],
 reference:['Read more about this site','ස්ථානය ගැන තවත් විස්තර'],section1:['Temple grounds','මාලිගා පරිශ්‍රය'],section2:['Inside the temple','මාලිගාව ඇතුළත'],section3:['Library, halls & museums','පුස්තකාලය, මඩුව සහ කෞතුකාගාර'],
 map:['Explore the map','පරිසරයේ සිතියම'],close:['Close','වසන්න'],show:['Show controls','පාලක පෙන්වන්න'],
 ground:['Walking view','සාමාන්‍ය දසුන'],raised:['High view','ඉහළ දසුන'],back:['Return to walk','නැවත ගමනට'],
 source:['Read more on the temple website','මාලිගාවේ වෙබ් අඩවියෙන් වැඩි විස්තර'],photo:['Hide controls','පාලක සඟවන්න'],
 tip:['Click or tap the main wooden door to open it. Walk freely across the open grounds with W A S D or the joystick. You can leave the paths and approach buildings from any direction. Drag to look around, hold Shift to walk faster, and press M to see your position. Map labels show information about places. R returns to the entrance.','ප්‍රධාන ලී දොර click කර හෝ තට්ටු කර විවෘත කරන්න. W A S D හෝ ජොයිස්ටික් එකෙන් විවෘත භූමිය පුරා නිදහසේ ඇවිදින්න. පාරෙන් ඉවතට ගොස් ඕනෑම දිශාවකින් ගොඩනැගිලි වෙත ළඟා වෙන්න පුළුවන්. වටපිට බලන්න තිරය ඇදගෙන යන්න. වේගයෙන් ඇවිදින්න Shift ඔබාගෙන ඉන්න. M මඟින් ඔයා ඉන්න තැන බලන්න. සිතියමේ නම්වලින් ස්ථාන ගැන විස්තර කියවන්න. R මඟින් පිවිසුමට නැවත යන්න.'],
 mobile:['Move with the joystick. Swipe the view to look around.','ගමන් කරන්න වම් පස ජොයිස්ටික් එක භාවිත කරන්න. වටපිට බලන්න තිරය මත ඇඟිල්ල ඇදගෙන යන්න.'],
 note:['An independent 3D interpretation. The route, rooms, sacred objects and museum displays are illustrative.','මෙය ස්වාධීනව නිර්මාණය කළ ත්‍රිමාණ ආකෘතියකි. ගමන් මාර්ග, කුටි, පූජනීය වස්තු හා කෞතුකාගාර ප්‍රදර්ශන සංකේතාත්මකව නිරූපණය කර ඇත.'],
 noFull:['Full screen is unavailable in this browser.','මෙම බ්‍රවුසරයේ සම්පූර්ණ තිරය භාවිත කළ නොහැක.'],
 noAudio:['Sound is unavailable in this browser.','මෙම බ්‍රවුසරයේ හඬ භාවිත කළ නොහැක.'],
 ended:['Walk complete','ගමන අවසන්'], start:['First viewpoint','මුල් දසුන'],
 look2:['Look around','වටපිට බලන්න'],mouse:['Mouse drag','මවුසය ඇදගෙන යන්න'],places:['Choose a view','දසුනක් තෝරන්න'],
 scene:['3D walking tour. Use W A S D to move and drag to look around.','ත්‍රිමාණ සංචාරය. ඇවිදීමට W A S D භාවිත කරන්න. තිරය මත ඇද වටපිට බලන්න.']
};
const sites=[
 {name:['Temple entrance','මාලිගාවේ පිවිසුම'],view:[.88,2.33,-9.13,.165,.137,.88],mobile:[1.1,2.33,-9.13,.264,.16,.52],source:'moonstone-entrance',
 story:['At the foot of the steps, look between the two stone elephants. The curved stone set into the paving is a moonstone, a feature of the Kandyan entrance.','පඩිපෙළ පාමුල ඇති ගල් ඇතුන් දෙදෙනා අතර බලන්න. එහි බිමට සවි කළ වක්‍රාකාර ගල් පුවරුව මහනුවර යුගයේ සම්ප්‍රදායට අයත් සඳකඩපහණකි.']},
 {name:['Maha Maluwa','මහ මළුව'],view:[0,1.89,-29.1,0,.116,1.04],source:'mahamaluwa-esplanade',
 story:['This open ground in front of the temple is a gathering place for ceremonies and the Esala Perahera. Follow the flags to the main gate and look for the golden canopy above the tiled roofs.','ඇසළ පෙරහැර හා උත්සව සමයේ මාලිගාව ඉදිරිපිට මහ මළුවට ජනතාව එක් වෙනවා. බෞද්ධ කොඩි දෙපේළිය අතරින් මහ වාහල්කඩ දෙස බලද්දී උළු වහලවලට ඉහළින් රන් වියන පෙනෙනවා.']},
 {name:['Maha Wahalkada','මහ වාහල්කඩ'],view:[0,2.88,3.65,0,.186,.775],source:'maha-wahalkada',
 story:['Seven steps lead up from the moonstone to the main gate. Look up at the roofline to find its three pinnacles, then cross the bridge and walk through the arch toward the Ambarawa.','සඳකඩපහණේ සිට ගල් පඩි හතක් නැඟ මහ වාහල්කඩට පිවිසෙන්න පුළුවන්. වහල මුදුනේ ඇති කොත් තුන බලන්න. දිය අගල හරහා යන පාලමෙන් එතෙර වී ආරුක්කුව යටින් අඹරාවට යන්න.']},
 {name:['Pattirippuwa','පත්තිරිප්පුව'],view:[14.06,2.52,-1.46,-.15,.252,.75],mobile:[14.06,2.52,-1.46,-.046,.26,.56],source:'the-octagon',
 story:['The eight-sided pavilion was designed by Devendra Mulachari during the reign of King Sri Wickrama Rajasinha. Look for the same octagonal shape in the roof and balcony, then enter the palm-leaf manuscript library.','ශ්‍රී වික්‍රම රාජසිංහ රජුගේ පාලන සමයේදී දේවේන්ද්‍ර මූලාචාරීන් විසින් පත්තිරිප්පුව සැලසුම් කරන ලදී. අටපට්ටම් හැඩැති මේ ගොඩනැගිල්ලේ අද පුස්කොළ පොත් පුස්තකාලයක් තිබෙනවා.']},
 {name:['Temple moat','දිය අගල'],view:[26.88,4.24,8.56,-1.24,.072,.623],source:'diya-agala',
 story:['Look along the white cloud wall to the moat curving around the base of the Pattirippuwa. It once drew water from Kandy Lake and helped protect the temple precinct.','වලාකුළු බැම්ම දිගේ බලන්න. පත්තිරිප්පුව වටා විහිදෙන දිය අගල අතීතයේ නුවර වැවේ ජලයෙන් පෝෂණය වුණා. එය මාලිගාවේ ආරක්ෂාවටත් උපකාරී වුණා.']},
 {name:['Kandy Lake','නුවර වැව'],view:[34.62,2.55,-13.36,1.065,.045,.862],source:'cloud-wall',
 story:['Follow the lakeside path back toward the temple. Along the water, the repeating white parapet frames views of the hills. At the temple, small openings in the wall held clay lamps.','වැව රවුම දිගේ මාලිගාව දෙසට ගමන් කරන්න. සුදු බැම්මට ඔබ්බෙන් කඳු පෙනෙනවා. මාලිගාව වටා බැම්මේ ඇති කුඩා කවුළු මැටි පහන් දැල්වීමට යොදාගෙන තිබෙනවා.']}
];
sites.push(
 {name:['Ambarawa','අඹරාව'],view:[0,1.555,-10.04,0,.074,.745],source:'ambarawa-tunnel',
 story:['This vaulted passage connects the main gateway to the drumming hall. Look up at the lotus patterns on the arch, then turn to the murals along the walls.','මහ වාහල්කඩේ සිට හේවිසි මණ්ඩපයට යන මේ උමං මඟ අඹරාව ලෙස හඳුන්වනවා. හිසට ඉහළින් ඇති ආරුක්කුවේ නෙළුම් රටාත් දෙපස බිත්තිවල සිතුවමුත් බලන්න.']},
 {name:['Hevisi Mandapaya','හේවිසි මණ්ඩපය'],view:[0,1.696,-1.315,0,.119,.728],source:'drumming-hall',
 story:['Musicians make ritual offerings of sound here during the daily Thevava services. Twenty carved stone pillars frame the hall. Walk between the drums to reach the lower shrine.','දෛනික තේවාවන්හිදී මෙහි හේවිසි වාදනයෙන් ශබ්ද පූජා පවත්වනවා. කැටයම් කළ ගල් කණු විස්සකින් මණ්ඩපය සැරසී තිබෙනවා. බෙර අතරින් ඉදිරියට ගිය විට පල්ලේ මාලයට පිවිසෙන්න පුළුවන්.']},
 {name:['Palle Malaya','පල්ලේ මාලය'],view:[.07,1.634,9.68,.054,.067,.756],source:'patamalaya',
 story:['The lower floor of the shrine is a place of worship. Look through the carved doorway toward the image house. In this walk, the stairs to your right take you to the upper floor.','ප්‍රධාන මාලිගාවේ පහළ මාලයට පැමිණෙන සැදැහැවතුන් මෙහිදී වැඳුම් පිදුම් කරනවා. කැටයම් කළ දොරටුවෙන් පිළිම ගෙය දෙස බලන්න. මේ සංචාරයේදී දකුණු පස පඩිපෙළෙන් ඉහළ මාලයට යන්න පුළුවන්.']},
 {name:['Handunkudama','හඳුන්කුඩම'],view:[0,1.626,-9.431,0,.092,.808],source:'handunkudama',
 story:['On the upper floor, the Handunkudama is the antechamber before the sacred chamber. Pause by the carved woodwork and paintings, then follow the runner to the doorway.','ඉහළ මාලයේ වැඩහිඳින මාලිගාවට පිවිසීමට පෙර හමුවන කොටස හඳුන්කුඩමයි. ලී කැටයම් සහ සිතුවම් දෙස බලලා මැදින් ඇති පලස දිගේ දොරටුව වෙත යන්න.']},
 {name:['Sacred chamber','වැඩහිඳින මාලිගාව'],view:[0,1.622,.621,0,.109,.765],source:'sitting-palace',
 story:['The Sacred Tooth Relic is enshrined within seven nested golden caskets. This symbolic view from the offering table shows the outer casket, flanked by the Perahera and Burmese caskets.','ශ්‍රී දන්ත ධාතූන් වහන්සේ වැඩ සිටින්නේ එකක් තුළ තවත් එකක් බැගින් තැන්පත් කළ රන් කරඬු හතක් තුළයි. මෙහි මල් ආසනය අසල සිට පෙනෙන ලෙස පිටත කරඬුවත් දෙපස පෙරහැර කරඬුව හා බුරුම කරඬුවත් සංකේතාත්මකව දක්වා තිබෙනවා.']},
 {name:['Pattirippuwa library','පත්තිරිප්පු පුස්තකාලය'],view:[0,1.68,-3.32,0,-.085,.752],source:'the-octagon',
 story:['Inside the Octagon, the library preserves palm-leaf manuscripts. Walk around the central table to see how the long leaves are stacked and bound between protective covers.','පත්තිරිප්පුවේ පුස්තකාලයේ පැරණි පුස්කොළ පොත් සුරැකෙනවා. මැද මේසය වටා ඇවිදින විට දිගු පුස්කොළ එක මත එක තබා කම්බා දෙකක් අතර බැඳ ඇති අයුරු බලන්න.']},
 {name:['Sri Dalada Museum','ශ්‍රී දළදා කෞතුකාගාරය'],view:[0,1.704,-4.895,0,.049,.726],source:'temple-of-the-tooth-museum',
 story:['The museum tells the history of the temple through manuscripts, ritual objects and architectural models. In this gallery, look left for palm-leaf books, straight ahead for the Octagon and right for ceremonial vessels.','ශ්‍රී දළදා මාලිගාවේ ඉතිහාසය හා බැඳුණු පුස්කොළ පොත්, පූජා භාණ්ඩ හා ගොඩනැගිලි ආකෘති කෞතුකාගාරයේ ප්‍රදර්ශනය කරනවා. මේ දසුනේ වම් පස පුස්කොළ පොත් ද ඉදිරියේ පත්තිරිප්පුවේ ආකෘතියක් ද දකුණු පස පූජා භාණ්ඩ ද දැක්වෙනවා.']},
 {name:['Magul Maduwa','මඟුල් මඩුව'],view:[-.27,1.692,-10.73,.065,.145,.768],source:'audience-hall',
 story:['The kings of Kandy held court in this open-sided audience hall. Walk along the central aisle, then look up at the carved wooden capitals where the pillars support the roof beams.','උඩරට රජවරුන් රාජ සභාව පැවැත්වූ මේ ශාලාව දෙපසින් විවෘතයි. මැදින් ඉදිරියට යන විට ලී කණු මුදුනේ පේකඩවල ඇති කැටයම් දෙස බලන්න.']},
 {name:['World Buddhist Museum','ජාත්‍යන්තර බෞද්ධ කෞතුකාගාරය'],view:[0,1.753,-4.446,0,.048,.715],source:'world-buddhist-museum',
 story:['The museum traces the spread of Buddhism across countries. Compare three illustrative models here, from the sandstone dome of India to a white Sri Lankan dagoba and a tiered Japanese pagoda.','බුදුදහම විවිධ රටවලට ව්‍යාප්ත වූ අයුරු මේ කෞතුකාගාරයෙන් දැකගන්න පුළුවන්. ඉන්දියාවේ වැලිගල් ස්තූපයක්, ශ්‍රී ලංකාවේ සුදු දාගැබක් සහ ජපානයේ මහල් කිහිපයකින් යුත් පැගෝඩාවක් නිරූපණය කරන ආකෘති තුන සසඳා බලන්න.']}
);
const firstExtra=sites.length;sites.push(...visits);
let lang=0,spot=0,following=false,sounding=false,toastId=0,high=false,photo=false;
const T=k=>copy[k][lang],label=(el,s)=>{el.title=s;el.setAttribute('aria-label',s)};
function localize(){
 document.documentElement.lang=lang?'si':'en';$('language').textContent=lang?'EN':'සිං';label($('language'),lang?'English':'සිංහල');
 document.querySelectorAll('[data-text]').forEach(el=>el.textContent=T(el.dataset.text));
 document.querySelectorAll('[data-label]').forEach(el=>label(el,T(el.dataset.label)));
 $('scene').setAttribute('aria-label',T('scene'));$('touchPad').setAttribute('aria-label',T('walk'));
 $('guideText').textContent=T(following?'stop':'guide');
 $('guide').classList.toggle('playing',following);$('playIcon').innerHTML=icon(following?'stop':'play');
 $('sound').innerHTML=icon(sounding?'music':'muted');label($('sound'),T(sounding?'mute':'listen'));
 $('time').innerHTML=icon(dusk?'moon':'sun');label($('time'),T(dusk?'day':'evening'));
 let full=!!document.fullscreenElement;$('expand').innerHTML=icon(full?'shrink':'expand');label($('expand'),T(full?'window':'full'));
 setPoint(spot)
}
function setPoint(i){
 spot=i;$('placeName').textContent=sites[i].name[lang];$('count').innerHTML=String(i+1).padStart(2,'0')+'<b>/</b>'+sites.length;
 $('enterText').textContent=T(i===3?'library':i===12?'newHall':zone[i]==='newShrine'?'museum':i<6?'enter':'outside');
 $('enter').classList.toggle('returning',i>=6);
 $('place').classList.toggle('longName',sites[i].name[lang].length>(lang?18:21));
 label($('about'),sites[i].name[lang]+' · '+T('more'))
}
function say(t){const el=$('notice');el.textContent=t;el.classList.add('on');clearTimeout(toastId);toastId=setTimeout(()=>el.classList.remove('on'),1900)}
function openInfo(type,index=spot){
 if(following)stopWalk();clearMovement();const p=sites[index],body=$('details');
 $('kicker').textContent=T('title');
 $('dialogTitle').textContent=type==='about'?p.name[lang]:T(type);
 $('panel').classList.toggle('directory',type==='map');
 if(type==='map'){
  body.innerHTML='<div class="placeGrid" id="list"></div><div id="extension"><div id="morePlaces" class="placeGrid"></div><button id="extraWalk" class="textButton">'+icon('play')+T('newWalk')+'</button><div id="plan"><canvas id="bigMap" width="870" height="600"></canvas></div></div>';
  $('panel').classList.toggle('added',spot>=firstExtra);
  $('extraWalk').onclick=()=>{$('panel').close();startWalk(firstExtra)};
  if(continuousReady)$('extraWalk').hidden=true;
  const headings={0:'section1',6:'section2',11:'section3',15:'section4',21:'section5'};
  drawMap(true);
  for(let i=0;i<sites.length;i++){
   const loc=sites[i],q=coords(loc.view[0],loc.view[2]);
   const dest=i<firstExtra?'list':'morePlaces';
   if(headings[i]){
    let heading=document.createElement('div');
    heading.className='section';heading.textContent=T(headings[i]);$(dest).append(heading)
   }
   for(let j=i<6&&!continuousReady?0:1;j<2;j++){
    let el=document.createElement('button');
    el.className=(j?'':'spot ')+(i===spot?'current':'');el.innerHTML=j?'<b>'+String(i+1).padStart(2,'0')+'</b>'+loc.name[lang]:String(i+1);
    if(!j){el.style.left=q[0]*100+'%';el.style.top=q[1]*100+'%';label(el,loc.name[lang])}
    el.onclick=()=>{$('panel').close();if(continuousReady)openInfo('about',i);else jump(i)};$(j?dest:'plan').append(el)
   }
  }
 }else if(type==='about'){
  const external=p.source.startsWith('https://'),link=external?p.source:'https://sridaladamaligawa.lk/'+p.source+'/';
  body.innerHTML='<p>'+p.story[lang]+'</p><a target="_blank" rel="noopener noreferrer" href="'+link+'">'+T(external?'reference':'source')+' ('+T('online')+')</a><p class="note">'+T('note')+'</p><button class="textButton" id="return">'+T('back')+'</button>';
  $('return').onclick=()=>$('panel').close()
 }else{
  const touch=getComputedStyle($('touchPad')).display!=='none';
  let rows=[[T('walk'),'W A S D'],[T('look2'),T('mouse')],[T('camera'),'C'],[T('map'),'M'],[T('places'),'[  /  ]'],[T('start'),'R']];
  if(continuousReady)rows=rows.filter(r=>r[1]!=='[  /  ]');
  body.innerHTML=(touch?'<p>'+T('mobile')+'</p>':rows.map(r=>'<div class="row"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join(''))+
   '<p class="note">'+T('tip')+'</p><p class="note">'+T('note')+'</p><button id="hide" class="textButton">'+T('photo')+(touch?'':' · H')+'</button>';
  $('hide').onclick=()=>{$('panel').close();photoMode(true)}
 }
 $('panel').showModal();$('panel').scrollTop=0
}
function photoMode(on){
 photo=on;document.body.classList.toggle('photo',on);$('exitPhoto').hidden=!on;
 if(!on)drawMap()
}
const coords=(x,z)=>[(x+32.5)/79,(29-z)/64];
function drawMap(big=false){
 if(continuousReady)return drawCampusMap(big);
 const g=$(big?'bigMap':'mini').getContext('2d'),n=g.canvas.width,h=g.canvas.height;
 if(area!=='grounds'&&!big)return drawRoomPlan(g,n);
 const scale=big?n/79:n/63,v=big?h/64:scale;
 const X=x=>big?n*coords(x,0)[0]:n/2+(x-pos.x)*scale,Y=z=>big?h*coords(0,z)[1]:h/2-(z-pos.z)*v;
 function fill(x,z,w,d,c){g.fillStyle=c;g.fillRect(X(x),Y(z),w*scale,d*v)}
 g.fillStyle='#38594a';g.fillRect(0,0,n,h);
 fill(-60,45,120,28,'#264735');fill(36,55,70,140,'#367b82');fill(-37,17,64,12,'#43878d');
 fill(-4,5,8,55,'#c9b28c');fill(-35,5,71,7,'#c9b28c');fill(26,17,10,62,'#c9b28c');fill(-28,-23,60,3.8,'#b9a67f');fill(-28,5,5,45,'#b9a67f');
 fill(-2.8,18,5.6,16,'#ffdcad');
 for(let x of [-28,5.8,20,33])for(let z of [17,-5,-10,-20,-30])dot(g,'#4c7554',X(x),Y(z),scale*1.85);
 for(let x of [-21,6]){fill(x,-3,15,19,'#60825a');fill(x+.7,-3.7,13.6,17.6,'#51714e')}
 function roofshape(x,z,w,d){fill(x,z,w,d,'#dd945f');fill(x+.4,z-.43,w-.8,d-.86,'#ad563e');line(g,'#ebaf75',scale*.25,X(x+1),Y(z-d/2),X(x+w-1),Y(z-d/2))}
 roofshape(-30,28,21,9);roofshape(-7,26.5,14,9);roofshape(18.8,27,17,8);roofshape(-3.8,12.5,7.6,4.5);
 let oct=(r,c)=>poly(g,c,Array.from({length:8},(_,j)=>[X(13.37+r*sin((j+.5)*PI/4)),Y(16.15+r*cos((j+.5)*PI/4))]));
 oct(7.5,'#ffc18b');oct(6.9,'#ba6140');oct(5.1,'#e5a15c');oct(4.55,'#d17b42');
 for(let i=0;i<6&&!big;i++){
  let s=sites[i].view;dot(g,'#fff6d599',X(s[0]),Y(s[2]),6)
 }
 if(big&&area!=='grounds')return;
 let cx=X(pos.x),cz=Y(pos.z);
 g.save();g.translate(cx,cz);g.rotate(pos.yaw);
 if(!big){let light=g.createLinearGradient(0,0,0,-109);light.addColorStop(0,'#ffd981ab');light.addColorStop(1,'#efc05308');g.fillStyle=light;g.beginPath();g.moveTo(0,0);g.arc(0,0,100,-2.18,-.96);g.closePath();g.fill()}
 g.shadowColor='#162628cc';g.shadowBlur=11;poly(g,'#fff6ce',[[0,-27],[19,19],[0,11],[-19,19]]);g.shadowBlur=0;poly(g,'#f4a73c',[[0,-17],[12,13],[0,7],[-12,13]]);g.restore();
 if(!big){
  g.beginPath();g.strokeStyle='#0e272b70';g.lineWidth=31;g.arc(n*.5,h*.5,n*.5-15,0,TAU);g.stroke();
  for(let j=1;j<32;j++){let a=j*TAU/32;line(g,'#fff7d7a0',j%8?1.4:3,n*.5-152*cos(a),h*.5+152*sin(a),n*.5-143*cos(a),h*.5+143*sin(a))}
 }
 g.font='bold '+(big?'25':'26')+'px sans-serif';g.textAlign='center';g.fillStyle='#ffedbd';g.fillText('N',big?23:19,big?41:h/2+10)
}


function drawRoomPlan(g,n){
 const lower=area==='lower',upper=area==='upper',v=tourZones[area],r=v?n/v.span:area==='library'?n/11:lower?n/21:area==='audience'?n/20:n/18;
 const x=v=>n/2+(v-pos.x)*r,z=v=>n/2-(v-pos.z)*r;
 function floorPlan(a,b,w,d,c='#c6a472'){g.fillStyle=c;g.fillRect(x(a),z(b+d),w*r,d*r)}
 g.fillStyle='#1f4240';g.fillRect(0,0,n,n);
 if(v)visitPlan(v,floorPlan);
 else if(lower){
  floorPlan(-1.21,-11,2.42,9);floorPlan(-10.34,-2,20.68,9.95);floorPlan(-5.73,7.95,11.46,12);
  floorPlan(-1.22,-2,2.44,18,'#ad5739');floorPlan(-2,16,4,3,'#884534');
  for(let i=0;i<9;i++)floorPlan(3.1,13.7+.43*i,2.26,.29,'#705340')
 }else if(upper){
  floorPlan(-4.71,-10.6,9.42,10.6);floorPlan(-4.66,.39,9.32,6.3);floorPlan(-1.9,-10.6,3.8,13.4,'#ad5739');
  floorPlan(-2.41,3.25,4.82,3,'#954535');dot(g,'#f6cb71',x(0),z(5),.87*r)
 }else if(area==='library'){
  poly(g,'#c49761',ring(0,0,0,4.93,8).map(v=>[x(v[0]),z(v[2])]));dot(g,'#914b30',x(0),z(0),1.41*r)
 }else if(area==='audience'){
  floorPlan(-7,-13,14,26);floorPlan(-2.2,8.3,4.4,4,'#814834')
 }else floorPlan(-8,-7.7,16,15.4);
 for(const [X,Z,R] of blocks){
  if(R>1)floorPlan(X-1.36,Z-1.15,2.72,2.3,'#6e402a');
  else dot(g,'#744335',x(X),z(Z),R*r*.865)
 }
 g.save();g.translate(n/2,n/2);g.rotate(pos.yaw);
 const glow=g.createLinearGradient(0,0,0,-116);glow.addColorStop(0,'#fff4b5c4');glow.addColorStop(1,'#fff5c307');
 g.fillStyle=glow;g.beginPath();g.moveTo(0,0);g.arc(0,0,119,-2.18,-.96);g.closePath();g.fill();
 g.shadowColor='#14292cd9';g.shadowBlur=10;
 poly(g,'#fff6ce',[[0,-29],[20,19],[0,11],[-20,19]]);g.shadowBlur=0;poly(g,'#ef942b',[[0,-18],[12,12],[0,6],[-12,12]]);
 g.restore();g.beginPath();g.strokeStyle='#132c30a1';g.lineWidth=31;g.arc(n*.5,n*.5,n*.5-15,0,TAU);g.stroke();
 for(let i=0;i<32;i++){let a=i*TAU/32;line(g,'#ffe9bc8e',i%8?1.4:3,n*.5-152*cos(a),n*.5+152*sin(a),n*.5-143*cos(a),n*.5+143*sin(a))}
}

