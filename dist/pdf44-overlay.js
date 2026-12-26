// Own SVG educational annotations, drawn over the user's personal PDF.
// We do not bundle or reproduce the original ALES page or its diagram.
// Coordinates are in PDF page-15 points (origin at top left).
export const PDF44_ID = 'sayisal-44';
export const PDF44_PAGE = 15;
export const PDF44_POINTS = Object.freeze({
  K: [84, 144], D: [113, 179], C: [114, 102],
  M: [140, 102], E: [138, 145], L: [133, 200], B: [159, 179],
  // Auxiliary point, not part of the original PDF labels:
  F: [135, 179]
});

export const pdf44Steps = Object.freeze([
  {
    title: 'D’deki ters açı: 48°',
    text: 'Verilen açı ∠ADK = 48°’dir. F, LM doğrusunun AB ile kesişim noktası olsun. AB ve KL, D’de kesiştiği için ∠FDL, ∠ADK’nin ters açısıdır. Dolayısıyla ∠FDL = 48°.',
    formula: '∠FDL = ∠ADK = 48°',
    hint: 'Turuncu çizgi ADK açısının karşısındaki FDL açısını vurgular. Paralellik kullanılmıyor.',
    accent: 'turuncu'
  },
  {
    title: 'DFL üçgeninde: 87°',
    text: 'KLM ikizkenar dik üçgeninde dik açı K’dedir; bu yüzden ∠KLM = 45° olur. D, KL üzerinde ve F, LM üzerinde olduğundan ∠DLF = 45°’dir. DFL üçgeninin üçüncü açısı 87° bulunur.',
    formula: '∠DFL = 180° − 48° − 45° = 87°',
    hint: 'Mor DFL üçgenini incele. F, bizim eklediğimiz yardımcı kesişim noktasıdır.',
    accent: 'mor'
  },
  {
    title: 'EFB üçgeninde: 33°',
    text: 'D, F, B doğrusal ve E, F, L doğrusal. Dolayısıyla ∠EFB ile ∠DFL ters açıdır ve 87°’dir. ABC eşkenar olduğu için ∠EBF = 60°’dir. EFB üçgeninde ∠BEF = 180° − 87° − 60° = 33°.',
    formula: '∠BEF = 180° − 87° − 60° = 33°',
    hint: 'Mavi EFB üçgeninde F’deki 87° ile B’deki 60° açılarını kullan.',
    accent: 'mavi'
  },
  {
    title: 'Bütünler açılar: x = 147°',
    text: 'B, E, C aynı doğru üzerinde olduğundan EB ile EC zıt ışınlardır. F ve L, E’nin aynı tarafında LM doğrusu üzerindedir. Bu yüzden ∠CEL ile ∠BEF bütünlerdir. Sonuç x = 180° − 33° = 147°, yani C şıkkıdır.',
    formula: 'x = 180° − 33° = 147°',
    hint: 'Yeşil yay E noktasındaki istenen geniş açıyı vurgular. KE ∥ AB varsayımı yoktur.',
    accent: 'yeşil'
  }
]);

// Every value has an explicit mathematical angle (middle letter = vertex).
// Arcs are computed from the actual two rays, rather than drawn by eye.
// In the PDF viewer earlier stages remain faint to keep the current step legible.
const angleDefinitions = Object.freeze([
  {code:'FDL', degrees:48, step:0, from:'F', vertex:'D', to:'L', radius:10, badge:[93,187,26]},
  {code:'DLF', degrees:45, step:1, from:'D', vertex:'L', to:'F', radius:10, badge:[106,184,26]},
  {code:'DFL', degrees:87, step:1, from:'D', vertex:'F', to:'L', radius:10, badge:[141,186,26]},
  {code:'EFB', degrees:87, step:2, from:'E', vertex:'F', to:'B', radius:11, badge:null},
  {code:'EBF', degrees:60, step:2, from:'E', vertex:'B', to:'F', radius:11, badge:[141,159,27]},
  {code:'BEF', degrees:33, step:2, from:'B', vertex:'E', to:'F', radius:12, badge:[105,140,27]},
  {code:'CEL', degrees:147, step:3, from:'C', vertex:'E', to:'L', radius:15, badge:[86,151,44]}
]);
const stepColors=['orange','purple','blue','green'];
const lineLayers=[
  '<path class="pdf44-highlight" d="M84 144 L113 179 L133 200"/>',
  '<path class="pdf44-highlight" d="M113 179 L135 179 L133 200 Z"/>',
  '<path class="pdf44-highlight" d="M138 145 L135 179 L159 179 Z"/>',
  '<path class="pdf44-highlight" d="M114 102 L138 145 L133 200"/>'
];

export function pdf44AngleLegend(stage) {
  if(!Number.isInteger(stage)||stage<0||stage>3)throw new RangeError('Invalid solution step');
  return angleDefinitions.filter(a=>a.step===stage).map(a=>({
    code:a.code, degrees:a.degrees, color:stepColors[a.step],
    vertex:a.vertex, from:a.from, to:a.to
  }));
}

const precision = n => Math.round(n*100)/100;

// SVG's increasing angles rotate clockwise due to screen Y increasing downward.
export function pdf44ArcPath(angle) {
  const vertex=PDF44_POINTS[angle.vertex];
  const from=PDF44_POINTS[angle.from];
  const to=PDF44_POINTS[angle.to];
  const r=angle.radius;
  if(!vertex||!from||!to||!Number.isFinite(r)||r<=0)throw new Error('Invalid geometric angle');
  let start=Math.atan2(from[1]-vertex[1],from[0]-vertex[0]);
  let finish=Math.atan2(to[1]-vertex[1],to[0]-vertex[0]);
  let delta=(finish-start+Math.PI*2)%(Math.PI*2);
  if(delta>Math.PI){[start,finish]=[finish,start];delta=Math.PI*2-delta;}
  const px=t=>precision(vertex[0]+r*Math.cos(t));
  const py=t=>precision(vertex[1]+r*Math.sin(t));
  const ending=start+delta;
  return 'M '+px(start)+' '+py(start)+' A '+r+' '+r+' 0 0 1 '+px(ending)+' '+py(ending);
}

function angleMarkup(a) {
  let content='<path class="pdf44-angle-arc" data-angle="'+a.code+'" d="'+pdf44ArcPath(a)+'"/>';
  if(a.badge) {
    const [x,y,width]=a.badge;
    const cx=precision(x+width/2);
    content+='<g class="pdf44-angle-badge" data-angle-label="'+a.code+'">'
      +'<rect class="pdf44-label-bg" x="'+x+'" y="'+y+'" width="'+width+'" height="14" rx="4"/>'
      +'<text class="pdf44-label" x="'+cx+'" y="'+(y+10)+'" text-anchor="middle">'+(a.code==='CEL'?'x=147°':a.degrees+'°')+'</text>'
      +'</g>';
  }
  return content;
}

export function pdf44OverlayMarkup(stage) {
  if(!Number.isInteger(stage) || stage<0 || stage>=pdf44Steps.length) {
    throw new RangeError('PDF 44 annotation stage must be 0..3');
  }
  const layers=[];
  for(let i=0;i<=stage;i++) {
    const className='pdf44-layer pdf44-'+stepColors[i]+' '+(i===stage?'pdf44-current':'pdf44-past');
    const angles=angleDefinitions.filter(a=>a.step===i);
    layers.push('<g class="'+className+'" data-step="'+i+'">'+lineLayers[i]
      +angles.map(angleMarkup).join('')+'</g>');
  }
  if(stage>=1)layers.push('<g class="pdf44-vertex-name"><circle cx="135" cy="179" r="2.4"/><text x="138" y="176">F</text></g>');
  return layers.join('\n');
}

export function makePdf44Overlay(rect, stage) {
  if (!rect || rect.page !== PDF44_PAGE) throw new Error('Question 44 must be on PDF page 15');
  const {left, top, right, bottom} = rect;
  if (![left,top,right,bottom].every(Number.isFinite) || right <= left || bottom <= top) {
    throw new Error('Invalid PDF rectangle');
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'pdf44-overlay');
  svg.setAttribute('viewBox', [left, top, right-left, bottom-top].join(' '));
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = pdf44OverlayMarkup(stage);
  return svg;
}
