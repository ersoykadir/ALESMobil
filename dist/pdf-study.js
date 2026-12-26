import {EXAM_LABEL, PDF_PAGE_COUNT, PDF_MAX_BYTES, SECTIONS, letters, questions} from './pdf-questions.js';
import {PDF44_ID, pdf44Steps, makePdf44Overlay, pdf44AngleLegend} from './pdf44-overlay.js';

const $ = s => document.querySelector(s);
const STORAGE = 'alesmobil-personal-pdf-progress-v1';
const DB_NAME = 'alesmobil-personal-files-v1';
const ANSWERS = Object.create(null);
const explanations = {
  'sayisal-15': [
    'A tek basamak, AB iki basamak ve AAB üç basamaklı sayılar olduğundan toplam 121A + 2B = 974 olur.',
    'A = 8 alınırsa 121 × 8 = 968, dolayısıyla 2B = 6 ve B = 3 bulunur.',
    'İstenen çarpım A × B = 8 × 3 = 24 olur.'
  ],
  'sayisal-16': [
    'Aynı kasanın 30 TL/kg ile satılması kâr, 20 TL/kg ile satılması zararla sonuçlanıyor.',
    'İki satış geliri arasındaki fark hem 138 TL kârı hem 92 TL zararı kapsar: 138 + 92 = 230 TL.',
    'Kilogram başına fark 10 TL olduğundan miktar 230 / 10 = 23 kilogramdır.'
  ],
  'sayisal-17': [
    'Beyza doğduğunda Ceren 8 yaşındadır; aralarındaki yaş farkı her zaman 8 kalır.',
    'Ayşe doğduğunda Beyza x yaşındaysa Ceren x + 8 yaşındadır. x + (x + 8) = 14.',
    '2x = 6 olduğundan Beyza, Ayşe’den 3 yaş büyüktür.'
  ],
  'sayisal-18': [
    'Normal aylık taksite t diyelim. İlk 2 ay her birinde 0,4t fazla ödendiğinden toplam fazla 0,8t olur.',
    'Bu miktar kalan 10 taksite dağıtılınca her biri t − 0,08t = 0,92t olur.',
    '0,92t = 276 ise t = 300 TL; toplam fiyat 12 × 300 = 3600 TL.'
  ],
  'sayisal-20': [
    'Emre’nin okuldan evine mesafesi x metre, Mehmet’inki x − 200 metre olsun.',
    'Mehmet’in yürüyüş süresi Emre’ninkinden 5 dakika fazladır: (x − 200)/40 − x/60 = 5.',
    '120 ile çarpınca 3x − 600 − 2x = 600; buradan x = 1200 metre.'
  ],
  'sayisal-22': [
    'Daire biçimindeki 3 farklı puldan biri 3 şekilde seçilir.',
    'Yıldız biçimindeki 4 farklı puldan ikisi C(4,2) = 6 şekilde seçilir.',
    'Bağımsız seçimler için 3 × 6 = 18 farklı motif vardır.'
  ],
  'sayisal-38': [
    'Oyuncuların toplarının toplamı 2 + 7 + 9 = 18 olur.',
    '18 sayısı 2’ye ve 9’a bölünür; 7’ye bölünmez.',
    'Dolayısıyla Alper ve Can kazanır.'
  ],
  'sayisal-44': [
    'D noktasındaki 48° açıyı ve K noktasındaki dikliği kullan: 90° − 48° = 42°.',
    'KLM ikizkenar dik üçgeninde kalan iki açı 45° olur. LM doğrultusunun yatayla oluşturduğu açı 42° + 45° = 87°.',
    'ABC eşkenar olduğundan B açısı 60°; BC doğrultusunun ilgili yön açısı 120° olur. E’deki küçük açı 120° − 87° = 33°.',
    'İstenen x açısı bu 33° ile bütünlerdir: x = 180° − 33° = 147° (C).'
  ]
};

function loadState() {
  let raw;
  try { raw = JSON.parse(localStorage.getItem(STORAGE) || '{}'); } catch { raw = {}; }
  return {
    section: raw?.section === 'sozel' ? 'sozel' : 'sayisal',
    number: Number.isInteger(raw?.number) && raw.number >= 1 && raw.number <= 50 ? raw.number : 1,
    attempts: raw?.attempts && typeof raw.attempts === 'object' && !Array.isArray(raw.attempts) ? raw.attempts : {}
  };
}
const state=loadState();
// Optional direct link to a specific question, useful for a shared study session.
const linkParams=new URLSearchParams(window.location.search);
const linkedSection=linkParams.get('section');
const linkedNumber=Number(linkParams.get('question'));
if(Object.prototype.hasOwnProperty.call(questions,linkedSection) &&
   Number.isInteger(linkedNumber) && linkedNumber>=1 && linkedNumber<=50){
  state.section=linkedSection;
  state.number=linkedNumber;
}
let pdf=null, pdfLib=null, pdfCache=new Map(), renderId=0, showWholePage=false, zoom=1, filter='all', solutionOpen=false, step=0;

function save() {
  try { localStorage.setItem(STORAGE, JSON.stringify(state)); } catch {
    $('#pdf-note-status').textContent='Tarayıcı ilerlemeyi kaydedemiyor.';
  }
}
function attempt(q) {
  const a=state.attempts[q.id];
  return a && typeof a === 'object' ? a : {selected:null,submitted:false,saved:false,note:''};
}
function updateAttempt(q, changes) { state.attempts[q.id] = {...attempt(q),...changes}; save(); }
function byFilter(section=state.section) {
  return questions[section].filter(q=>{
    const a=attempt(q);
    return filter==='wrong' ? (a.submitted && a.selected !== q.answer)
      : filter==='saved' ? !!a.saved : true;
  });
}
function stats(section) {
  const all=questions[section] || [...questions.sayisal,...questions.sozel];
  const done=all.filter(q=>attempt(q).submitted);
  return {total:all.length,done:done.length,correct:done.filter(q=>attempt(q).selected===q.answer).length};
}
const make=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
const btn=(text,cls,onClick)=>{const b=make('button',cls,text);b.type='button';b.onclick=onClick;return b;};

function openDB(){
  return new Promise((resolve,reject)=>{
    if(!('indexedDB' in window)){reject(Error('IndexedDB unavailable'));return;}
    const r=indexedDB.open(DB_NAME,1);
    r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('documents'))r.result.createObjectStore('documents');};
    r.onsuccess=()=>resolve(r.result);
    r.onerror=()=>reject(r.error || Error('IndexedDB error'));
  });
}
async function readSavedPDF(){
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('documents','readonly');
    const request=tx.objectStore('documents').get('ales-2021-1');
    request.onsuccess=()=>{db.close();resolve(request.result||null);};
    request.onerror=()=>{db.close();reject(request.error);};
  });
}
async function savePDFLocally(buffer){
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('documents','readwrite');
    tx.objectStore('documents').put(buffer,'ales-2021-1');
    tx.oncomplete=()=>{db.close();resolve(true);};
    tx.onerror=()=>{db.close();reject(tx.error);};
    tx.onabort=()=>{db.close();reject(tx.error||Error('Save aborted'));};
  });
}
function status(text,bad=false){$('#pdf-upload-status').textContent=text;$('#pdf-upload-status').style.color=bad?'#a14a35':'#4b684f';}
async function loadPDF(buffer, persist=false){
  if(!buffer || buffer.byteLength<100 || buffer.byteLength>PDF_MAX_BYTES) throw Error('PDF boyutu geçersiz (20 MB sınırı).');
  const sig=new TextDecoder('ascii').decode(buffer.slice(0,5));
  if(sig!=='%PDF-')throw Error('Seçilen dosya bir PDF değil.');
  status('PDF görüntüleyici yükleniyor…');
  if(!pdfLib){
    pdfLib=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs');
    pdfLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs';
  }
  const newPDF=await pdfLib.getDocument({data:new Uint8Array(buffer.slice(0))}).promise;
  if(newPDF.numPages!==PDF_PAGE_COUNT){
    await newPDF.destroy();
    throw Error('Bu sürüm 36 sayfalık 2021 ALES/1 PDF’i için hazırlanmıştır. Seçilen dosya '+newPDF.numPages+' sayfa.');
  }
  if(pdf)await pdf.destroy();
  pdf=newPDF;pdfCache=new Map();showWholePage=false;
  $('#pdf-study').hidden=false;
  status(EXAM_LABEL+' yüklendi. Sorular aşağıda. Dosya yalnızca bu tarayıcıda açıldı.');
  if(persist) {
    try {await savePDFLocally(buffer);status('PDF açıldı ve bu cihazın tarayıcı depolamasına kaydedildi.');}
    catch {status('PDF açıldı; kalıcı saklama engellendiği için sonraki ziyaretinde yeniden seçmen gerekebilir.');}
  }
  render();
}
async function renderCrop(rect,target,generation){
  if(!pdf || generation!==renderId) return;
  const pageNumber=rect.page;
  let full=pdfCache.get(pageNumber);
  if(!full){
    const page=await pdf.getPage(pageNumber);
    const scale=2.15;
    const viewport=page.getViewport({scale});
    full=document.createElement('canvas');
    full.width=Math.ceil(viewport.width);full.height=Math.ceil(viewport.height);
    await page.render({canvasContext:full.getContext('2d',{alpha:false}),viewport}).promise;
    if(generation!==renderId)return;
    pdfCache.set(pageNumber,full);
    while(pdfCache.size>2)pdfCache.delete(pdfCache.keys().next().value);
  }
  if(generation!==renderId)return;
  const scale=2.15;
  const canvas=document.createElement('canvas');
  const w=rect.right-rect.left, h=rect.bottom-rect.top;
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  canvas.getContext('2d',{alpha:false}).drawImage(full,
    rect.left*scale,rect.top*scale,w*scale,h*scale,0,0,canvas.width,canvas.height);
  // Canvas and SVG share a single, zoomable frame and the same PDF-coordinate space.
  // This is essential: separate CSS scaling causes step annotations to drift.
  canvas.style.width='100%';
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Kendi PDF dosyanızın '+pageNumber+'. sayfasından soru görüntüsü');
  const frame=make('div','pdf-crop-frame');
  const inlinePreview=target.id==='pdf44-inline-preview';
  frame.style.width=inlinePreview?'100%':(zoom*100)+'%';
  if(inlinePreview)frame.classList.add('pdf44-inline-frame');
  frame.append(canvas);
  if((target.id==='pdf-question-holder' || inlinePreview) && state.section==='sayisal' && state.number===44){
    frame.pdf44Rect=rect;
    frame.dataset.pdf44='true';
  }
  target.replaceChildren(frame);
  refreshPdf44Overlay();
}
async function renderPDF(q){
  const generation=++renderId;
  const target=$('#pdf-question-holder'),context=$('#pdf-context-holder');
  // Recreate the inline diagram after changing zoom/full-page mode. The
  // earlier in-flight render has an obsolete generation and is discarded.
  if(q.id===PDF44_ID && solutionOpen){
    const preview=$('#pdf44-inline-preview');
    if(preview)void renderCrop({page:15,left:60,top:96,right:169,bottom:208},preview,generation)
      .catch(()=>{preview.textContent='Şekil önizlemesi gösterilemedi.';});
  }
  target.textContent='PDF sorusu açılıyor…';
  const c=$('#pdf-context-block');c.hidden=!q.context||showWholePage;
  if(!c.hidden){
    context.textContent='Ortak bilgi yükleniyor…';
    try{await renderCrop(q.context,context,generation)}catch(e){context.textContent='Ortak bilgi gösterilemedi: '+e.message;}
  }
  if(generation!==renderId)return;
  const rect=showWholePage
    ? {page:q.rect.page,left:25,top:65,right:592,bottom:813}
    : q.rect;
  try{await renderCrop(rect,target,generation)}catch(e){target.textContent='PDF görüntülenemedi: '+e.message;}
}
function renderStats(){
  const all=stats();
  $('#pdf-stat-total').textContent=all.done+' / '+all.total+' soru';
  $('#pdf-stat-detail').textContent=all.correct+' doğru · '+(all.done-all.correct)+' yanlış';
  $('#pdf-progress-fill').style.width=(all.done/all.total*100)+'%';
  for(const section of Object.keys(SECTIONS)){
    const s=stats(section),b=$('#pdf-'+section);
    b.setAttribute('aria-pressed',String(section===state.section));
    $('#pdf-'+section+'-progress').textContent=s.done+'/50';
  }
}
function setQuestion(q){
  state.section=q.section;state.number=q.number;
  solutionOpen=false;step=0;showWholePage=false;save();render();
  $('#pdf-card').scrollIntoView({block:'start',behavior:'instant'});
}
function renderMap(){
  const list=byFilter(),nav=$('#pdf-question-map');
  $('#pdf-map-count').textContent=list.length+' soru';
  nav.replaceChildren();
  for(const q of list){
    const a=attempt(q),result=a.submitted?(a.selected===q.answer?'correct':'wrong'):'';
    const b=btn(String(q.number),'',()=>setQuestion(q));
    b.className=[result,a.saved?'saved':'',state.number===q.number?'current':''].filter(Boolean).join(' ');
    b.setAttribute('aria-label',q.number+'. soru'+(a.submitted?', '+(result==='correct'?'doğru':'yanlış'):'')+(a.saved?', kaydedilmiş':''));
    if(state.number===q.number)b.setAttribute('aria-current','true');
    nav.append(b);
  }
}
function refreshPdf44Overlay(){
  const frames=document.querySelectorAll('.pdf-crop-frame[data-pdf44="true"]');
  const q=questions.sayisal[43];
  for(const frame of frames){
    frame.querySelector('.pdf44-overlay')?.remove();
    if(state.section==='sayisal' && state.number===44 && solutionOpen && attempt(q).submitted){
      frame.append(makePdf44Overlay(frame.pdf44Rect,step));
    }
  }
}
function renderAnswers(q){
  const a=attempt(q);
  $('#pdf-question-label').textContent=SECTIONS[q.section].toUpperCase()+' · SORU '+q.number;
  $('#pdf-page-label').textContent='PDF sayfa '+q.rect.page+' · '+(showWholePage?'Tam sayfa':'Soru görüntüsü');
  $('#pdf-full-page').setAttribute('aria-pressed',String(showWholePage));
  $('#pdf-full-page').textContent=showWholePage?'Soruyu kırp':'Tam sayfa';
  $('#pdf-bookmark').textContent=a.saved?'★ Kaydedildi':'☆ Kaydet';
  $('#pdf-bookmark').setAttribute('aria-pressed',String(!!a.saved));
  const grid=$('#pdf-choice-grid');grid.replaceChildren();
  for(let i=0;i<5;i++){
    const b=btn(letters[i],'',()=>{
      if(!a.submitted){updateAttempt(q,{selected:i});renderAnswers(q);}
    });
    const selected=a.selected===i;
    b.setAttribute('aria-pressed',String(selected));
    b.setAttribute('aria-label',letters[i]+' şıkkı');
    if(a.submitted){b.disabled=true;if(i===q.answer)b.classList.add('correct');if(selected&&i!==q.answer)b.classList.add('wrong');}
    grid.append(b);
  }
  const action=$('#pdf-answer-action');
  action.replaceChildren();
  const feedback=$('#pdf-feedback');feedback.hidden=!a.submitted;
  const solution=$('#pdf-solution');solution.hidden=true;
  if(!a.submitted){
    const check=btn('Cevabımı kontrol et →','pdf-submit',()=>{
      if(a.selected===null)return;
      updateAttempt(q,{submitted:true});solutionOpen=false;step=0;renderAnswers(q);renderStats();renderMap();
    });
    check.disabled=a.selected===null;
    action.append(check);
  } else {
    const correct=a.selected===q.answer;
    feedback.className=correct?'':'incorrect';
    feedback.replaceChildren(make('strong','',correct?'✓ Doğru!':'Bu sefer olmadı.'));
    feedback.append(make('p','', 'Senin cevabın: '+letters[a.selected]+' · Doğru cevap: '+letters[q.answer]));
    const controls=make('div','pdf-solution-actions');
    const isPdf44=q.id===PDF44_ID;
    const steps=isPdf44?pdf44Steps:explanations[q.id];
    const available=Array.isArray(steps)&&steps.length>0;
    const label=available
      ? (isPdf44?'✳ PDF şekli üzerinde çözümü '+(solutionOpen?'gizle':'göster'):'Adım adım çözüm '+(solutionOpen?'gizle':'göster'))
      :'Çözüm henüz eklenmedi';
    controls.append(btn(label,'pdf-solution-button',()=>{
      if(!available)return;
      solutionOpen=!solutionOpen;step=0;renderAnswers(q);
    }));
    controls.lastChild.disabled=!available;
    controls.append(btn('Yeniden dene','pdf-retry',()=>{
      updateAttempt(q,{selected:null,submitted:false});solutionOpen=false;step=0;render();}));
    feedback.append(controls);
    if(available && solutionOpen){
      solution.hidden=false;
      solution.replaceChildren(make('h3','',isPdf44?'Şekil üzerinde birlikte çözelim':'Adım adım çözüm'));
      if(isPdf44){
        solution.classList.add('pdf44-interactive-solution');
        solution.append(make('p','pdf44-instruction','Açı yayı ve derece etiketi aynı renkte. Hangi açı olduğunu hemen altındaki ∠DFL benzeri üç harfli koddan görebilirsin: ortadaki harf açının köşesidir.'));
        const preview=make('div','pdf44-inline-preview');
        preview.id='pdf44-inline-preview';
        preview.textContent='Şekil hazırlanıyor…';
        solution.append(preview);
        const legend=make('div','pdf44-angle-legend');
        legend.setAttribute('aria-label','Bu adımdaki açıların köşeleri ve dereceleri');
        for(const angle of pdf44AngleLegend(step)){
          const key=make('div','pdf44-angle-key pdf44-key-'+angle.color);
          key.append(make('span','pdf44-key-dot'));
          key.append(make('strong','pdf44-key-name','∠'+angle.code));
          key.append(make('span','pdf44-key-value',angle.degrees+'°'));
          key.title='Ortadaki '+angle.vertex+' harfi açının köşesidir.';
          legend.append(key);
        }
        solution.append(legend);
        // A diagram-only view lets a phone user advance steps without scrolling
        // back up to the entire question for every annotation change.
        void renderCrop({page:15,left:60,top:96,right:169,bottom:208},preview,renderId).catch(()=>{
          preview.textContent='Şekil önizlemesi açılamadı; yukarıdaki soru görüntüsüne bakabilirsin.';
        });
        const tabs=make('div','pdf44-step-tabs');
        pdf44Steps.forEach((data,i)=>{
          const b=btn(String(i+1),'pdf44-step-tab',()=>{step=i;renderAnswers(q);});
          b.setAttribute('aria-label',(i+1)+'. adım: '+data.title);
          b.setAttribute('aria-current',i===step?'step':'false');
          tabs.append(b);
        });
        solution.append(tabs);
        const data=pdf44Steps[step];
        const header=make('h4','pdf44-step-title',(step+1)+'. '+data.title);
        header.id='pdf44-step-title';
        solution.append(header,make('p','pdf44-step-text',data.text),make('div','pdf44-formula',data.formula),make('p','pdf44-hint',data.hint));
      }else{
        solution.classList.remove('pdf44-interactive-solution');
        solution.append(make('p','',steps[step]));
      }
      const actions=make('div','pdf-step-actions');
      const prev=btn('← Önceki adım','',()=>{step--;renderAnswers(q);});prev.disabled=step===0;
      const next=btn('Sonraki adım →','',()=>{step++;renderAnswers(q);});next.disabled=step===steps.length-1;
      actions.append(prev,make('span','pdf-step-index','Adım '+(step+1)+' / '+steps.length),next);
      solution.append(actions);
    } else {
      solution.classList.remove('pdf44-interactive-solution');
    }
  }
  const note=$('#pdf-note');note.value=typeof a.note==='string'?a.note:'';
  $('#pdf-note-status').textContent=a.note?'Not bu cihazda kayıtlı.':'';
  refreshPdf44Overlay();
}
function render(){
  if(!pdf)return;
  renderStats();renderMap();
  const list=byFilter();
  if(!list.length){
    $('#pdf-card').hidden=true;
    $('#pdf-position').textContent='Filtreye uygun soru yok.';
    $('#pdf-prev').disabled=true;$('#pdf-next').disabled=true;
    return;
  }
  $('#pdf-card').hidden=false;
  let q=list.find(q=>q.number===state.number);
  if(!q){q=list[0];state.number=q.number;save();}
  const idx=list.indexOf(q);
  $('#pdf-position').textContent=(idx+1)+' / '+list.length;
  $('#pdf-prev').disabled=idx===0;$('#pdf-next').disabled=idx===list.length-1;
  $('#pdf-prev').onclick=()=>setQuestion(list[idx-1]);
  $('#pdf-next').onclick=()=>setQuestion(list[idx+1]);
  renderAnswers(q);renderPDF(q);
}
$('#pdf-file').addEventListener('change',async event=>{
  const f=event.target.files?.[0];if(!f)return;
  status('PDF açılıyor…');
  try{await loadPDF(await f.arrayBuffer(),true);}
  catch(e){status('PDF açılamadı: '+e.message,true);}
  event.target.value='';
});
$('#pdf-replace').addEventListener('click',()=>$('#pdf-file').click());
$('#pdf-bookmark').addEventListener('click',()=>{
  const q=questions[state.section][state.number-1];
  updateAttempt(q,{saved:!attempt(q).saved});renderStats();renderMap();renderAnswers(q);
});
$('#pdf-note').addEventListener('input',e=>{
  const q=questions[state.section][state.number-1];
  updateAttempt(q,{note:e.target.value.slice(0,3000)});
  $('#pdf-note-status').textContent='Bu cihazda kaydedildi.';
});
$('#pdf-full-page').addEventListener('click',()=>{
  showWholePage=!showWholePage;render();
});
$('#pdf-zoom').addEventListener('change',event=>{
  zoom=Number(event.target.value)||1;
  document.querySelectorAll('.pdf-canvas-scroll .pdf-crop-frame:not(.pdf44-inline-frame)').forEach(frame=>frame.style.width=(zoom*100)+'%');
});
for(const section of Object.keys(SECTIONS)){
  $('#pdf-'+section).addEventListener('click',()=>{
    state.section=section;state.number=1;filter='all';solutionOpen=false;save();render();
  });
}
document.querySelectorAll('[data-pdf-filter]').forEach(b=>b.addEventListener('click',()=>{
  filter=b.dataset.pdfFilter;document.querySelectorAll('[data-pdf-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  solutionOpen=false;render();
}));
document.querySelector('[data-pdf-filter="all"]').setAttribute('aria-pressed','true');
(async()=>{
  try{
    const saved=await readSavedPDF();
    if(saved)await loadPDF(saved,false);
    else status('Başlamak için kendi 2021 ALES/1 PDF dosyanı seç.');
  }catch{
    status('PDF önceden kaydedilmemiş veya tarayıcı deposu erişilemiyor. Dosyayı seçebilirsin.');
  }
})();
