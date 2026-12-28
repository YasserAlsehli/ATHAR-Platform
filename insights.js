// Isolate complete numeric tokens so signs, decimals and percentages read left to right.
function applyNumericDirection(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    if (node.parentElement.closest('option,script,style,bdi,textarea')) continue;
    const text = localText(node.data);
    const pattern = /[+−-]?[0-9]+(?:[.,/][0-9]+)*%?/g;
    if (!pattern.test(text)) continue;
    pattern.lastIndex = 0;
    const result = document.createDocumentFragment();
    let last = 0;
    for (const match of text.matchAll(pattern)) {
      result.append(text.slice(last, match.index));
      const number = document.createElement('bdi');
      number.dir = 'ltr';
      number.textContent = match[0];
      result.append(number);
      last = match.index + match[0].length;
    }
    result.append(text.slice(last));
    node.replaceWith(result);
  }
}
function disclosure(label, body) {
  return '<details class="explain"><summary>'+label+'</summary><p>'+body+'</p></details>';
}
function metric(label,value,detail) {
  return '<article class="card metric"><div class="kpi-label">'+label+'</div><strong class="kpi-value">'+value+'</strong>'+disclosure(l('ماذا يعني؟','What does it mean?'),detail)+'</article>';
}
const integer = new Intl.NumberFormat('en-US',{numberingSystem:'latn'});
function kpis(){
  const mix='<span class="mix">'+['high','medium','low'].map(p=>'<span class="mix-chip tone-'+p+'-text">'+l({high:'مرتفعة',medium:'متوسطة',low:'منخفضة'}[p],{high:'High',medium:'Medium',low:'Low'}[p])+' <b>'+DATA.filter(r=>r.p===p).length+'</b></span>').join('')+'</span>';
  return '<section><h2>'+l('ماذا اكتشفنا؟','What did we find?')+'</h2><div class="grid kpis">'+[
    metric(T().regions,integer.format(DATA.length),l('لكل منطقة صف مستقل في النتائج الإقليمية.','Each region has one row in the regional results.')),
    metric(T().orgRecords,integer.format(TOTALS.organizations),l('كل الجمعيات والمؤسسات الأهلية المسجلة لدى المركز الوطني لتنمية القطاع غير الربحي: 2,450 جمعية و273 مؤسسة. تشمل كل المجالات، وليست جهات الإعاقة وحدها.','All civil associations and foundations registered with the National Center for Non-Profit Sector: 2,450 associations and 273 foundations, across all fields, not only disability.')),
    metric(T().beneficiaryRecords,integer.format(TOTALS.beneficiaries),l('إحصائية المستفيدين من الأشخاص ذوي الإعاقة حسب المناطق 2025، وزارة الموارد البشرية والتنمية الاجتماعية (منصة البيانات المفتوحة). مجموع المناطق الـ13.','2025 regional statistics of beneficiaries with disabilities, Ministry of Human Resources and Social Development (Open Data Platform). Sum of the 13 regions.')),
    metric(T().priorityMix,mix,l('مرتفعة: الفجوة أكبر من 3 نقاط مئوية. متوسطة: من 1 إلى 3. منخفضة: 1 أو أقل. التصنيف بحسب مقدار الفجوة دون إشارتها.','High: gap above 3 percentage points. Medium: above 1 to 3. Low: 1 or less. Based on the absolute gap.'))
  ].join('')+'</div></section>';
}
function workflow(){
  const steps=[
    [l('جمع البيانات','Collect data'),l('بيانات الجمعيات والمؤسسات الأهلية (المركز الوطني لتنمية القطاع غير الربحي) وإحصائية المستفيدين من الأشخاص ذوي الإعاقة حسب المناطق 2025 (وزارة الموارد البشرية والتنمية الاجتماعية).','Civil association and foundation data (National Center for Non-Profit Sector) and 2025 regional beneficiary statistics for persons with disabilities (Ministry of Human Resources and Social Development).')],
    [l('التنظيف والتحليل','Prepare and analyze'),l('توحيد أسماء المناطق، ومعالجة 258 رقم تسجيل مكررًا بمعرّف مركب (النوع + الرقم)، ثم دمج المصدرين في دفتر Python.','Region names standardized, 258 repeated registration numbers resolved with a composite key (type + number), then both sources merged in the Python notebook.')],
    [l('مقارنة الحصص','Compare shares'),l('نقارن نصيب كل منطقة من إجمالي الجهات بنصيبها من إجمالي المستفيدين.','Compare each region’s fraction of all organizations with its fraction of all beneficiaries.')],
    [l('توجيه المراجعة','Plan a review'),l('نرتّب فئات المراجعة ثم نحدد البيانات الميدانية اللازمة قبل اقتراح تدخل.','Use review categories to identify where to gather field evidence before proposing action.')]
  ];
  return '<section class="block"><h2>'+l('كيف يعمل أثر؟','How does ATHAR work?')+'</h2><div class="steps">'+steps.map(([title,body],i)=>disclosure((i+1)+' · '+title,body)).join('')+'</div></section>';
}
function signed(n){return (n>0?'+':'')+fmt(n)}
function interpretation(r){
  return name(r)+' — '+gapDir(r)+' '+l('بفارق','by')+' '+fmt(Math.abs(r.g))+' '+T().pp+'. '+pri(r.p)+'.';
}
function chartRow(label,value,scale,meaning,kind,sub){
  return '<details class="chart-line '+kind+'"><summary title="'+meaning+'"><span>'+label+(sub?'<small class="sub">'+sub+'</small>':'')+'</span><span class="track" aria-hidden="true"><i style="width:'+Math.min(100,Math.abs(value)/scale*100)+'%"></i></span><strong>'+ (kind.startsWith('gap')?signed(value):fmt(value)+'%')+'</strong></summary><p>'+meaning+'</p></details>';
}
function dashboard(){
  const r=DATA.find(row=>row.ar===selected);
  const why=l('في المنطقة: ','In this region: ')+'<b>'+integer.format(r.e)+'</b> '+l('جهة أهلية · ','civil organizations · ')+'<b>'+integer.format(r.n)+'</b> '+l('مستفيدًا · ','beneficiaries · ')+'<b>'+integer.format(Math.round(r.n/r.e))+'</b> '+l('مستفيدون لكل جهة (نسبة)','beneficiaries per organization (ratio)')+'<br><span class="small">'+l('«مستفيدون لكل جهة» نسبة حسابية وصفية (عدد المستفيدين ÷ عدد الجهات)، وليست عدد من خدمتهم كل جهة فعليًا.','“Beneficiaries per organization” is a descriptive ratio (beneficiaries ÷ organizations), not the number each organization actually served.')+'</span><br><span class="muted small">'+l('المصدر: ','Source: ')+'<bdi dir="ltr">ATHAR_Cleaned_Data.csv</bdi></span>';
  const maxShare=Math.ceil(Math.max(...DATA.flatMap(row=>[row.b,row.o])));
  const maxGap=Math.ceil(Math.max(...DATA.map(row=>Math.abs(row.g))));
  const select=l('اختر منطقة لاستكشاف نتائجها','Choose a region to explore');
  return '<section class="dashboard block"><div class="dash-head"><div class="dash-pick"><label for="dash-region">'+select+'</label><select id="dash-region">'+DATA.map(row=>'<option value="'+row.ar+'" '+(row===r?'selected':'')+'>'+name(row)+'</option>').join('')+'</select></div><div class="dash-title"><h2>'+name(r)+'</h2><span class="badge '+r.p+'">'+pri(r.p)+'</span></div><div class="actions"><button class="btn" id="jump-compare">'+T().compare+'</button><button class="btn" id="share">'+T().share+'</button></div></div><div class="geo-layout">'+mapPanel()+'<div class="regional-metrics">'+[
    metric(T().org,fmt(r.o)+'%',l('حصة المنطقة من إجمالي الجهات في التحليل.','The region’s share of all organizations in the analysis.')),
    metric(T().ben,fmt(r.b)+'%',l('حصة المنطقة من إجمالي المستفيدين في التحليل.','The region’s share of all beneficiaries in the analysis.')),
    metric(T().gap,signed(r.g),T().method),
    metric(T().priority,'<span class="badge '+r.p+'">'+pri(r.p)+'</span>',T().method)
  ].join('')+'</div></div><p class="status">'+why+'</p><article class="plot"><h3>'+l('الحصص والفجوة','Shares and gap')+'</h3><p>'+l('للحصتين مقياس واحد من 0 إلى ','Both shares use one scale from 0 to ')+maxShare+'%. '+l('اضغط على شريط لقراءة تفسيره.','Select a bar to read its interpretation.')+'</p>'+
  chartRow(T().org,r.o,maxShare,T().org+' · '+name(r)+' · '+fmt(r.o)+'% = '+integer.format(r.e)+' ÷ '+integer.format(TOTALS.organizations),'org',integer.format(r.e)+' '+l('من','of')+' '+integer.format(TOTALS.organizations)+' '+l('جهة','organizations'))+chartRow(T().ben,r.b,maxShare,T().ben+' · '+name(r)+' · '+fmt(r.b)+'% = '+integer.format(r.n)+' ÷ '+integer.format(TOTALS.beneficiaries),'ben',integer.format(r.n)+' '+l('من','of')+' '+integer.format(TOTALS.beneficiaries)+' '+l('مستفيد','beneficiaries'))+
  '<h4 class="gap-head">'+l('الفجوة — مقياس مستقل من 0 إلى ','Gap — separate scale from 0 to ')+maxGap+' '+T().pp+'</h4>'+chartRow(T().gap,r.g,maxGap,interpretation(r)+' '+l('طول الشريط يعرض المقدار على مقياس من 0 إلى ','Bar length shows magnitude on a scale from 0 to ')+maxGap+' '+T().pp+'.','gap '+(r.g<0?'dir-neg':'dir-pos'))+
  gapAxis(r)+'</article><h3>'+l('ماذا تخبرنا هذه البيانات؟','What do these data tell us?')+'</h3><p>'+interpretation(r)+'</p><p class="note">'+T().caveat+'</p><button class="btn" data-page="decision">'+l('انتقل إلى أدلة هذه المنطقة','Open evidence for this region')+'</button></section>';
}
function compareReading(a,b){
  if(a===b)return l('اختر منطقتين مختلفتين للمقارنة. اختيار المنطقة نفسها يعطي فرقًا يساوي صفرًا.','Choose different regions to compare. Selecting the same region gives a zero difference.');
  const higher=a.g>b.g?a:b, lower=higher===a?b:a;
  return l('الفجوة الموقّعة في ','The signed gap in ')+name(higher)+l(' أعلى من نظيرتها في ',' is higher than in ')+name(lower)+l(' بمقدار ',' by ')+fmt(Math.abs(a.g-b.g))+' '+T().pp+'. '+T().caveat;
}
function decisionStory(r,path){
  return '<section class="block story"><h2>'+l('أين تبدأ المراجعة؟','Where should review begin?')+'</h2><dl>'+[
    [l('النتيجة','Result'),interpretation(r)],
    [l('التفسير','Interpretation'),l('تحدد القيمة المطلقة للفجوة فئة المراجعة. وتبين الإشارة أي الحصتين أكبر.','Absolute gap determines the review category. Its sign identifies the larger share.')],
    [l('الدليل','Evidence'),T().ben+' '+fmt(r.b)+'% · '+T().org+' '+fmt(r.o)+'%. '+T().method],
    [l('الأدلة المطلوبة','Evidence still needed'),l('مواقع الخدمة والتغطية والسعة والتخصصات وسهولة الوصول.','Service locations, coverage, capacity, specialties and accessibility.')],[l('الخطوة المقترحة','Suggested next step'),path],
    [l('حدود الاستنتاج','Limits'),T().caveat]
  ].map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl><button data-page="explore" class="btn">'+l('العودة إلى لوحة المنطقة','Return to regional dashboard')+'</button></section>';
}
function plainMethod(){
  const topics=[
    [l('ما المصادر ولماذا نستخدمها؟','Which sources and why?'),l('تقدم ملفات المشروع إحصاءات عن الجهات والجمعيات وإحصاءات عن المستفيدين بحسب المنطقة. يتيح البعد الجغرافي المشترك مقارنة الحصص.','Project files describe organizations, associations and beneficiaries by region. Geography provides a common basis for comparing shares.')],
    [l('كيف جُهّزت البيانات ولماذا Python؟','How were data prepared and why Python?'),l('تبدأ سلسلة المراجعة بملفات المصدر، ثم ملف البيانات المنظفة، ثم دفتر Python الذي يوثّق التحليل ويتيح مراجعة خطوات التنظيف وإعادة تشغيل الحسابات.','Trace the workflow from source files to the cleaned dataset and Python notebook. The notebook documents the preparation steps and makes calculations reproducible.')],
    [l('كيف نقرأ الفجوة والأولوية؟','How do gap and priority work?'),T().method+' '+l('مثال تعليمي افتراضي: حصة مستفيدين 8% وحصة جهات 6% تعطي فجوة +2 نقطة مئوية وأولوية متوسطة.','Illustrative example: 8% beneficiary share and 6% organization share give a +2 percentage-point gap and medium priority.')],
    [l('ماذا يعني الارتباط؟','What does correlation mean?'),l('يصف الارتباط مدى تحرّك قياسين معًا عبر المناطق. يقيس بيرسون العلاقة الخطية، ويقارن سبيرمان الرتب. الارتباط وحده لا يثبت السببية.','Correlation describes how two measures vary together across regions. Pearson measures linear association and Spearman compares ranks. Correlation alone cannot establish causation.')],
    [l('ما دور K-Means؟','What does K-Means do?'),l('يجمع المناطق المتشابهة في المؤشرات لأغراض استكشافية. راجع ملف التجميع ودفتر التحليل للتفاصيل. ','It groups regions with similar indicators for exploration. See the cluster file and notebook for details. ')+T().independent],
    [l('ما الذي يحتاج إلى تحقق ميداني؟','What requires field verification?'),T().caveat+' '+l('يلزم فحص التغطية والطاقة الاستيعابية والتخصصات وسهولة الوصول.','Review coverage, capacity, specialties and accessibility.')]
  ];
  return '<section class="block"><h2>'+l('التحليل بلغة مبسطة','The analysis in plain language')+'</h2>'+topics.map(([q,a])=>disclosure(q,a)).join('')+'</section>';
}
function welcome(){
  try {if(localStorage.getItem('athar-intro-v1'))return} catch {}
  const dialog=document.createElement('dialog');dialog.className='welcome';dialog.setAttribute('aria-labelledby','welcome-title');
  dialog.innerHTML='<h2 id="welcome-title">'+l('مرحبًا بك في أثر!','Welcome to ATHAR!')+'</h2><p>'+l('هل ترغب في جولة تعريفية تساعدك على فهم المشروع واستخدام المنصة؟','Would you like a short tour of the project and its tools?')+'</p><div class="actions"><button class="btn primary">'+l('ابدأ الجولة التعريفية','Start the tour')+'</button><button class="btn">'+l('استكشف بنفسي','Explore on my own')+'</button></div>';
  document.body.append(dialog);dialog.addEventListener('close',()=>{try{localStorage.setItem('athar-intro-v1','1')}catch{}dialog.remove()});
  dialog.querySelector('button').onclick=()=>{dialog.close();showGuide(0)};
  dialog.querySelector('button:last-child').onclick=()=>dialog.close();
  dialog.showModal();
}

/* ===== v14 additions: presentation only; all figures come from DATA/TOTALS/STATS (project files) ===== */
function nf(v,d=2){return Number(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})}
function directionLegend(){
  return '<p class="dir-legend"><span><i class="dir-pos"></i>'+l('+ حصة المستفيدين أعلى من حصة الجهات','+ beneficiary share above organization share')+'</span><span><i class="dir-neg"></i>'+l('− حصة الجهات أعلى من حصة المستفيدين','− organization share above beneficiary share')+'</span></p>';
}
function pairDirection(a,b){
  if(a===b)return '';
  return name(a)+': '+gapDir(a)+' · '+name(b)+': '+gapDir(b)+'.';
}
function whyAthar(){
  const cards=[
    [l('المشكلة','The problem'),l('بيانات الجمعيات الأهلية وبيانات المستفيدين من الأشخاص ذوي الإعاقة منشورة، لكنها منفصلة. عدد الجهات وحده لا يكشف إن كان حضورها في المنطقة يتناسب مع حجم المستفيدين فيها، فلا يعرف المخطط أين يبدأ.','Data on civil organizations and on beneficiaries with disabilities are published separately. Counting organizations alone does not show whether their presence matches the number of beneficiaries in a region, so planners do not know where to start.')],
    [l('السؤال','The question'),l('هل تتناسب حصة كل منطقة من الجمعيات والمؤسسات الأهلية مع حصتها من المستفيدين؟ وأي المناطق تستحق التحقق الميداني أولًا؟','Does each region’s share of civil organizations match its share of beneficiaries? Which regions should be verified in the field first?')],
    [l('القيمة','The value'),l('مؤشر واحد موحد وقابل لإعادة الحساب يرتب 13 منطقة، ويحوّل كل نتيجة إلى قائمة أدلة ميدانية قبل أي قرار تمويلي أو تشغيلي.','One consistent, reproducible indicator ranks 13 regions and turns each result into a field-evidence checklist before any funding or operational decision.')]
  ];
  const goals=[l('دمج مصدرين رسميين في مقارنة إقليمية واحدة.','Combine two official sources into one regional comparison.'),l('ترتيب المناطق حسب مقدار التفاوت بين الحصتين.','Rank regions by the size of the mismatch between the two shares.'),l('تحويل النتيجة إلى مسار مراجعة واضح، مع حدود الاستنتاج.','Turn the result into a clear review path, with stated limits.')];
  return '<section class="why block"><h2>'+l('لماذا أثر؟','Why ATHAR?')+'</h2><div class="grid three">'+cards.map(([t,b])=>'<article class="card"><h3>'+t+'</h3><p>'+b+'</p></article>').join('')+'</div>'+
  '<div class="grid split why-meta"><div><h3>'+l('أهداف المشروع','Project goals')+'</h3><ol>'+goals.map(g=>'<li>'+g+'</li>').join('')+'</ol></div><div class="defs"><h3>'+l('تعريفان مهمان','Two key definitions')+'</h3><p><b>'+l('الجهات: ','Organizations: ')+'</b>'+l('كل الجمعيات والمؤسسات الأهلية المسجلة (2,450 جمعية و273 مؤسسة) في بيانات المركز الوطني لتنمية القطاع غير الربحي، في كل المجالات، وليست الجهات المتخصصة في الإعاقة وحدها.','All registered civil associations and foundations (2,450 associations and 273 foundations) in the National Center for Non-Profit Sector data, across all fields, not only disability-focused ones.')+'</p><p><b>'+l('المستفيدون: ','Beneficiaries: ')+'</b>'+l('إحصائية المستفيدين من الأشخاص ذوي الإعاقة حسب المناطق لعام 2025، من وزارة الموارد البشرية والتنمية الاجتماعية.','The 2025 regional statistics of beneficiaries with disabilities from the Ministry of Human Resources and Social Development.')+'</p></div></div></section>';
}
function statCards(){
  return [
    [l('الارتباط (Pearson وSpearman)','Correlation (Pearson & Spearman)'),'r = '+nf(STATS.pearson,3)+' · ρ = '+nf(STATS.spearman,3),
      l('المناطق التي فيها مستفيدون أكثر فيها عادة جهات أكثر. الفجوة تبحث عن المناطق التي تخرج عن هذه القاعدة.','Regions with more beneficiaries usually have more organizations. The gap looks for regions that depart from this pattern.'),
      l('بين عدد الجهات وعدد المستفيدين. p < 0.001 لبيرسون وp = 0.0001 لسبيرمان. العددان يكبران مع حجم المنطقة، لذلك العلاقة القوية متوقعة جزئيًا؛ و13 منطقة فقط؛ والارتباط لا يثبت السببية.','Organization count vs beneficiary count. p < 0.001 (Pearson), p = 0.0001 (Spearman). Both counts grow with region size, so a strong link is partly expected; only 13 regions; correlation is not causation.'),
      l('الدفتر، الخليتان 23 و25','Notebook cells 23 and 25')],
    [l('استقرار الارتباط','Correlation stability'),nf(STATS.looMin,3)+' – '+nf(STATS.looMax,3),
      l('أعدنا الحساب 13 مرة مع استبعاد منطقة في كل مرة، وبقي الارتباط قويًا. أعلى قيمة عند استبعاد الشرقية، أي أنها الاستثناء الأبرز.','Recomputed 13 times, leaving one region out each time; the correlation stayed strong. It is highest without the Eastern Province, the main exception.'),
      l('أدنى قيمة عند استبعاد الرياض (0.889). اختبار استبعاد بسيط وليس نموذجًا تنبئيًا.','Lowest without Riyadh (0.889). A simple leave-one-out check, not a predictive model.'),
      l('الدفتر، الخلية 24','Notebook cell 24')],
    [l('التركز الجغرافي (HHI)','Geographic concentration (HHI)'),nf(STATS.hhiB)+' / '+nf(STATS.hhiO),
      l('درجة تركز المستفيدين (1,450.72) ودرجة تركز الجهات (1,458.12) شبه متطابقتين. الاختلاف إذن في أماكن التركز، لا في مقداره.','Beneficiary concentration (1,450.72) and organization concentration (1,458.12) are nearly identical. The difference is where they concentrate, not how much.'),
      l('أعلى 3 مناطق تضم 59.56% من المستفيدين مقابل 53.80% من الجهات (+5.76). مؤشر وطني لا يحدد مناطق بعينها.','The top 3 regions hold 59.56% of beneficiaries vs 53.80% of organizations (+5.76). A national index; it does not identify regions.'),
      l('الدفتر، الخليتان 29 و30','Notebook cells 29 and 30')],
    [l('حساسية التصنيف','Classification sensitivity'),nf(STATS.sensStable)+'%',
      l('مع عتبات بديلة (منخفضة ≤ 0.75، متوسطة > 0.75 حتى 2.5، مرتفعة > 2.5) بقيت 11 من 13 منطقة في فئتها (84.62%)، وبقيت الشرقية والقصيم والرياض مرتفعة في الحالتين.','With alternative thresholds (low ≤ 0.75, medium > 0.75 to 2.5, high > 2.5), 11 of 13 regions kept their class (84.62%); Eastern Province, Qassim and Riyadh stayed high in both.'),
      l('تغيرت منطقتان: مكة المكرمة من متوسطة إلى مرتفعة، والمدينة المنورة من منخفضة إلى متوسطة. اختُبرت مجموعة عتبات بديلة واحدة فقط، والتصنيف المعتمد يبقى 1 و3.','Two regions changed: Makkah from medium to high, Madinah from low to medium. Only one alternative threshold set was tested; the adopted classification stays at 1 and 3.'),
      l('الدفتر، الخليتان 38 و39','Notebook cells 38 and 39')],
    [l('التجميع الاستكشافي (K-Means)','Exploratory clustering (K-Means)'),'k = 2 · Silhouette '+nf(STATS.silK2,4),
      l('أفضل تجميع فصل الرياض ومكة المكرمة عن بقية المناطق الإحدى عشرة؛ أي أنه يميز أكبر منطقتين حجمًا.','The best grouping separated Riyadh and Makkah from the other eleven regions, i.e. it distinguishes the two largest regions.'),
      l('استكشافي ومستقل عن تصنيف الأولوية. 13 منطقة فقط. Silhouette عند 3 مجموعات 0.5915 وعند 4 مجموعات 0.4518، وتتغير العضوية مع عدد المجموعات.','Exploratory and independent of priority. Only 13 regions. Silhouette 0.5915 for 3 groups and 0.4518 for 4; membership changes with k.'),
      l('الدفتر، الخلايا 43–47','Notebook cells 43–47')],
    [l('التحقق الحسابي','Arithmetic validation'),STATS.checks+' · '+STATS.formula,
      l('نجحت اختبارات سلامة المؤشرات الخمسة: 13 منطقة، لا قيم مفقودة، مجموع الحصص 100%، ومطابقة معادلة الفجوة في كل المناطق.','All five indicator checks passed: 13 regions, no missing values, shares sum to 100%, and the gap formula matches every region.'),
      l('يتحقق من الحساب، لا من جودة المصدر.','Checks the arithmetic, not source quality.'),
      l('الدفتر، الخلية 31؛ ATHAR_Gap_Methodology.csv','Notebook cell 31; ATHAR_Gap_Methodology.csv')]
  ];
}
function analysisHighlights(){
  const c=statCards().slice(0,4);
  return '<section class="block highlights"><h2>'+l('كيف تحققنا من النتائج؟','How were the findings checked?')+'</h2><p class="muted">'+l('تحليلات منفذة في دفتر المشروع، معروضة كما حُسبت.','Analyses run in the project notebook, shown as computed.')+'</p><div class="grid stat-grid">'+c.map(([t,v,m])=>'<article class="card stat"><span class="kpi-label">'+t+'</span><strong class="stat-value"><bdi dir="ltr">'+v+'</bdi></strong><p>'+m+'</p></article>').join('')+'</div><button class="btn" data-page="sources">'+l('التفاصيل والحدود العلمية ←','Details and scientific limits →')+'</button></section>';
}
function statsPanel(){
  return '<section class="block stats-panel" id="stats"><h2>'+l('التحليلات الإحصائية المنفذة','Statistical analyses performed')+'</h2><p class="muted">'+l('كل رقم هنا منقول من مخرجات دفتر ATHAR_Data_Analysis_Final.ipynb دون إعادة حساب أو تعديل.','Every figure is copied from ATHAR_Data_Analysis_Final.ipynb outputs, unchanged.')+'</p><div class="stat-list">'+statCards().map(([t,v,m,lim,ref])=>'<article class="card stat-full"><div class="stat-top"><h3>'+t+'</h3><strong class="stat-value"><bdi dir="ltr">'+v+'</bdi></strong></div><p><b>'+l('ماذا يعني: ','Meaning: ')+'</b>'+m+'</p><p class="small"><b>'+l('الحدود: ','Limits: ')+'</b>'+lim+'</p><p class="small muted">'+l('المرجع: ','Reference: ')+ref+'</p></article>').join('')+'</div></section>';
}
function definitionsPanel(){
  const rows=[
    [l('الجهات','Organizations'),l('2,723 سجلًا: 2,450 جمعية أهلية و273 مؤسسة أهلية من بيانات المركز الوطني لتنمية القطاع غير الربحي، في كل المجالات (ليست جهات الإعاقة وحدها). تُعدّ بعدد السجلات.','2,723 records: 2,450 civil associations and 273 foundations from National Center for Non-Profit Sector data, all fields (not only disability). Counted as records.')],
    [l('المستفيدون','Beneficiaries'),l('1,123,010: إحصائية المستفيدين من الأشخاص ذوي الإعاقة حسب المناطق 2025، وزارة الموارد البشرية والتنمية الاجتماعية.','1,123,010: 2025 regional statistics of beneficiaries with disabilities, Ministry of Human Resources and Social Development.')],
    [l('الحصة','Share'),l('عدد المنطقة ÷ الإجمالي الوطني × 100.','Regional count ÷ national total × 100.')],
    [l('الفجوة','Gap'),T().method],
    [l('الاتجاه','Direction'),l('+ تعني أن حصة المستفيدين أعلى، و− تعني أن حصة الجهات أعلى.','+ means the beneficiary share is higher; − means the organization share is higher.')],
    [l('حدود الاستنتاج','Limits'),T().caveat]
  ];
  return '<section class="block defs-panel"><h2>'+l('تعريفات أساسية','Key definitions')+'</h2><dl>'+rows.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl></section>';
}
function statsText(){
  return statCards().map(([t,v,m])=>t+': '+v+' — '+m).join('\n')+'\n'+T().caveat;
}

/* v14.1 additions */
function heroExample(){
  const e=DATA.find(r=>r.ar==='الشرقية');
  return '<div class="hero-example"><p><strong>'+l('مثال: ','Example: ')+'</strong>'+l('المنطقة الشرقية فيها ','The Eastern Province has ')+fmt(e.b)+'% '+l('من المستفيدين (','of beneficiaries (')+integer.format(e.n)+') '+l('مقابل ','but ')+fmt(e.o)+'% '+l('من الجهات (','of organizations (')+integer.format(e.e)+') '+l('← فجوة ','→ gap ')+signed(e.g)+' '+T().pp+l('، وهي الأكبر بين المناطق. الفجوة تحدد أين تبدأ المراجعة، ولا تثبت نقص الخدمات.',', the largest of all regions. The gap shows where review should start; it does not prove a shortage.')+'</p><button class="btn" data-region="الشرقية">'+l('افتح تفاصيل الشرقية','Open Eastern Province details')+'</button></div>';
}
function regionResults(rows){
  let wide=true;try{wide=window.matchMedia('(min-width: 601px)').matches}catch{}
  return '<div id="regionResults">'+areaRows(rows)+'<div style="margin-top:16px">'+(rows.length?'<details class="table-details"'+(wide?' open':'')+'><summary>'+l('عرض الجدول الكامل','Show full table')+' ('+rows.length+')</summary>'+table(rows)+'</details>':'<p role="status">'+l('لا توجد منطقة مطابقة. عدّل البحث أو الأولوية.','No matching regions. Change the search or priority.')+'</p>')+'</div></div>';
}
window.addEventListener('beforeprint',()=>document.querySelectorAll('details.table-details').forEach(x=>x.open=true));
