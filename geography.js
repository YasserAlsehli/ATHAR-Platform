let boundaries, boundaryError=false, regionSort='size', mapMode='priority';
const boundarySource='https://www.geoboundaries.org/api/current/gbOpen/SAU/ADM1/';
function mapPanel(){
  const label=l('خريطة أولويات المراجعة','Geography of review priorities');
  return '<section class="map-panel"><h2>'+label+'</h2><p>'+l('اختر منطقة من الخريطة أو القائمة. اللون يصف المنطقة كاملة.','Pick a region on the map or in the list. Each color describes a whole region.')+'</p>'+mapToggle()+'<div class="map-slot" aria-label="'+label+'"></div>'+mapLegend()+'<small>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · Wambacher / <a href="'+boundarySource+'">geoBoundaries 2017</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a> · <a href="boundaries.json" download>'+l('تنزيل الحدود المحوّلة','Download adapted boundaries')+'</a></small></section>';
}
function paintMap(){
  const slot=document.querySelector('.map-slot');
  if(!slot)return;
  if(!boundaries){slot.textContent=boundaryError?l('تعذّر تحميل الحدود. اختر منطقة من القائمة.','Boundaries unavailable. Use the region list.'):l('جارٍ تحميل الحدود…','Loading boundaries…');return}
  const tooltip=r=>name(r)+' · '+signed(r.g)+' '+T().pp+' · '+pri(r.p);
  slot.innerHTML='<svg viewBox="0 0 608 '+boundaries.height+'" role="group" aria-label="'+l('مناطق المملكة','Saudi regions')+'">'+DATA.map(r=>'<path d="'+boundaries.paths[r.ar]+'" class="'+(mapMode==='direction'?(r.g<0?'dir-neg':'dir-pos'):'tone-'+r.p)+'" fill-rule="evenodd" data-map="'+r.ar+'" role="button" tabindex="0" aria-pressed="'+(page==='explore'&&r.ar===selected)+'" aria-label="'+tooltip(r)+'"><title>'+tooltip(r)+'</title></path>').join('')+'</svg><output class="map-tip"></output>';
  const tip=slot.querySelector('output');
  const reset=()=>tip.textContent=page==='explore'?tooltip(DATA.find(r=>r.ar===selected)):l('اختر منطقة لاستكشاف نتائجها','Select a region to explore');
  reset();
  slot.querySelectorAll('path').forEach(path=>{
    const activate=()=>selectDashboardRegion(path.dataset.map,'map');
    path.onclick=activate;
    path.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}};
    path.onmouseenter=path.onfocus=()=>tip.textContent=path.getAttribute('aria-label');
    path.onmouseleave=path.onblur=reset;
  });
}
async function loadMap(){
  try{const res=await fetch('boundaries.json');if(!res.ok)throw Error();const file=await res.json();if(!DATA.every(r=>typeof file.paths[r.ar]==='string'))throw Error();boundaries=file}
  catch{boundaryError=true}
  paintMap();
}
function selectDashboardRegion(key,origin){
  selected=key;comp[0]=key;if(comp[1]===key)comp[1]=DATA.find(r=>r.ar!==key).ar;
  const fromHome=page==='home';
  if(fromHome)navigate('explore');else render();
  const focus=origin==='map'&&!fromHome?document.querySelector('[data-map="'+key+'"]'):document.querySelector('#dash-region');
  focus?.focus({preventScroll:!fromHome&&origin==='map'});
}
function orderRows(rows){
  const order={high:0,medium:1,low:2};
  return rows.sort((a,b)=>regionSort==='signed'?b.g-a.g:regionSort==='priority'?order[a.p]-order[b.p]||Math.abs(b.g)-Math.abs(a.g):Math.abs(b.g)-Math.abs(a.g));
}
function sorting(){
  return '<label class="sort-label">'+l('ترتيب المناطق','Sort regions')+' <select id="region-sort">'+[['size',l('مقدار الفجوة','Absolute gap')],['signed',l('الفجوة الموقّعة تنازليًا','Signed gap, descending')],['priority',T().priority]].map(([key,title])=>'<option value="'+key+'" '+(key===regionSort?'selected':'')+'>'+title+'</option>').join('')+'</select></label>';
}
function gapAxis(r){
  const limit=Math.ceil(Math.max(...DATA.map(x=>Math.abs(x.g))));
  const width=Math.abs(r.g)/limit*50;
  return '<div class="gap-axis" dir="ltr" aria-hidden="true"><i class="'+(r.g<0?'dir-neg':'dir-pos')+'" style="left:'+(r.g<0?50-width:50)+'%;width:'+width+'%"></i></div><div class="scale" dir="ltr"><span>−'+limit+'</span><span>0</span><span>+'+limit+'</span></div>';
}
function comparisonPlot(rows){
  return '<div class="pair-chart"><h3>'+l('اتجاه الفجوة في المنطقتين','Gap direction in both regions')+'</h3><p>'+l('المحور مشترك بالنقاط المئوية. اختر شريطًا لفتح لوحة منطقته.','Both bars use the same percentage-point axis. Select a bar to explore its region.')+'</p>'+rows.map(r=>'<button class="chart-pick" data-region="'+r.ar+'">'+name(r)+' · '+signed(r.g)+gapAxis(r)+'</button>').join('')+'</div>';
}
function mapToggle(){
  return '<div class="map-mode" role="group" aria-label="'+l('تلوين الخريطة','Map coloring')+'"><span>'+l('لوّن الخريطة حسب:','Color the map by:')+'</span>'+[['priority',l('أولوية المراجعة','Review priority')],['direction',l('اتجاه الفجوة','Gap direction')]].map(([k,t])=>'<button type="button" class="chip'+(mapMode===k?' on':'')+'" data-mapmode="'+k+'" aria-pressed="'+(mapMode===k)+'">'+t+'</button>').join('')+'</div>';
}
function mapLegend(){
  if(mapMode==='direction')return '<div class="legend"><span><i class="dir-pos"></i>'+l('+ حصة المستفيدين أعلى من حصة الجهات','+ beneficiary share above organization share')+'</span><span><i class="dir-neg"></i>'+l('− حصة الجهات أعلى من حصة المستفيدين','− organization share above beneficiary share')+'</span></div><p class="legend-note">'+l('الاتجاه هو إشارة الفجوة فقط، ولا يعبّر عن الأولوية أو الاحتياج.','Direction is only the sign of the gap; it does not express priority or need.')+'</p>';
  const thr={high:l('الفجوة > 3 نقاط','gap > 3 pp'),medium:l('> 1 حتى 3','> 1 to 3 pp'),low:l('≤ 1','≤ 1 pp')};
  return '<div class="legend">'+['high','medium','low'].map(p=>'<span><i class="tone-'+p+'"></i>'+pri(p)+' <small>('+thr[p]+')</small></span>').join('')+'</div><p class="legend-note">'+l('الأولوية حسب مقدار الفجوة دون إشارتها، لذلك قد تتشارك منطقتان اللون نفسه مع اختلاف الاتجاه. بدّل إلى «اتجاه الفجوة» لرؤية الاتجاه.','Priority uses the absolute gap, so two regions can share a color while pointing in opposite directions. Switch to “Gap direction” to see the sign.')+'</p>';
}
function mapBindings(){
  paintMap();
  document.querySelectorAll('[data-mapmode]').forEach(b=>b.onclick=()=>{mapMode=b.dataset.mapmode;render();document.querySelector('[data-mapmode="'+mapMode+'"]')?.focus({preventScroll:true})});
  const sort=document.querySelector('#region-sort');if(sort)sort.onchange=()=>{regionSort=sort.value;render();document.querySelector('#region-sort').focus()};
  const jump=document.querySelector('#jump-compare');if(jump)jump.onclick=()=>document.querySelector('#compareA').focus();
  const lab=document.querySelector('#sample-share');if(lab)lab.oninput=()=>{const amount=Number(lab.value);document.querySelector('#sample-out').textContent=amount+'% − 6% = '+signed(amount-6)+' '+T().pp};
}
function methodJourney(){
  const phases=[
    [l('المصادر','Sources'),l('ربط موضوع الدراسة بملفات الجهات والمستفيدين.','Identify the organization and beneficiary files.'),l('تحديد ما يغطيه كل مصدر.','Establish each source’s scope.'),LINKS.raw,T().sourceNames],
    [l('التنظيف','Cleaning'),l('استخدام نسخة البيانات المنظفة في التحليل.','Use the cleaned dataset for analysis.'),l('تتبع مدخلات الحساب من المصدر.','Trace analytical inputs to source.'),LINKS.cleaned,'ATHAR_Cleaned_Data.csv'],
    ['Python',l('تنفيذ التحليل في دفتر قابل للمراجعة.','Run the documented analysis in a notebook.'),l('إتاحة إعادة تشغيل الحسابات.','Make calculations reproducible.'),LINKS.notebook,'ATHAR_Data_Analysis_Final.ipynb'],
    [l('التحليل','Analysis'),l('استكشاف التشابه بين المناطق باستخدام K-Means.','Explore regional similarities using K-Means.'),T().independent,LINKS.clusters,'ATHAR_AI_Clusters.csv'],
    [l('المؤشرات','Indicators'),T().method,l('مقارنة التوزيع بوحدة مشتركة.','Compare distributions in a common unit.'),LINKS.method,'ATHAR_Gap_Methodology.csv'],
    [l('التصنيف','Classification'),l('قراءة فئة المراجعة من مقدار الفجوة.','Read the review class from absolute gap.'),l('تحديد ما يستحق تحققًا إضافيًا.','Identify where to gather more evidence.'),LINKS.validation,'ATHAR_Final_Validation.csv'],
    [l('دعم القرار','Decision support'),l('ربط النتائج بقائمة أدلة ميدانية.','Connect the findings to field evidence.'),T().caveat,LINKS.report,'ATHAR_Final_Executive_Report.pdf']
  ];
  return '<section class="journey"><h2>'+l('مسار التحقق من النتائج','Trace the findings')+'</h2>'+phases.map(([title,what,why,href,file],i)=>disclosure((i+1)+' · '+title,what+' '+why+'<br>'+l('أداة المراجعة / المخرج الموثّق: ','Review tool / documented output: ')+'<a href="'+href+'" target="_blank" rel="noopener">'+file+'</a>')).join('')+'<section class="lab"><h3>'+l('جرّب المعادلة · مثال تعليمي افتراضي','Try the formula · illustrative example')+'</h3><label>'+l('حصة المستفيدين الافتراضية','Example beneficiary share')+' <input id="sample-share" type="range" min="0" max="12" value="8"></label><p>'+l('حصة الجهات ثابتة عند 6%.','Organization share is fixed at 6%.')+'</p><output id="sample-out">8% − 6% = +2.00 '+T().pp+'</output></section></section>';
}
