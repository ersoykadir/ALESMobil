// Own SVG educational annotations, drawn over the user's personal PDF.
// We do not bundle or reproduce the original ALES page or its diagram.
// Coordinates are in PDF page-15 points (origin at top left).
export const PDF44_ID = 'sayisal-44';
export const PDF44_PAGE = 15;
export const PDF44_PREVIEW = Object.freeze({page:PDF44_PAGE, left:60, top:89, right:169, bottom:208});
export const PDF44_POINTS = Object.freeze({
  K: [87.8,147], D: [115.8,178.5], C: [114.4,100.5],
  M: [140.8,99], E: [138.5,142.8], L: [135.4,200.4], B: [158.8,178.5],
  F: [136.6,178.5] // Auxiliary intersection of AB and LM.
});

export const pdf44Steps = Object.freeze([
  {
    title: 'D’deki ters açı: 48°',
    text: 'Verilen açı ∠ADK = 48°’dir. F, LM doğrusunun AB ile kesişim noktası olsun. AB ve KL, D’de kesiştiği için ∠FDL, ∠ADK’nin ters açısıdır. Dolayısıyla ∠FDL = 48°.',
    formula: '∠FDL = ∠ADK = 48°',
    hint: 'Mor yay, ∠ADK’nin karşısındaki ∠FDL’yi gösterir.',
    accent: 'mor'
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

// Each label center is in PDF coordinates, in the whitespace near its vertex.
// The code also defines the rays and their common vertex.
const angles = {
  FDL: {degrees:48,  color:'purple-mid',   radius:7,  label:[107.5,193.5]},
  DLF: {degrees:45,  color:'purple-light', radius:8,  label:[122,202]},
  DFL: {degrees:87,  color:'purple-dark',  radius:6,  label:[150,187]},
  EFB: {degrees:87,  color:'blue-mid',     radius:7,  label:[123,165]},
  EBF: {degrees:60,  color:'blue-light',   radius:8,  label:[153,188]},
  BEF: {degrees:33,  color:'blue-dark',    radius:10, label:[156,150]},
  CEL: {degrees:147, color:'green',        radius:8,  label:[119,161.5]}
};
const layers = [
  {color:'purple', points:'KDL', codes:['FDL']},
  {color:'purple', points:'DFLD', codes:['FDL','DLF','DFL']},
  {color:'blue',   points:'EFBE', codes:['EFB','EBF','BEF']},
  {color:'green',  points:'CEL', codes:['CEL']}
];

export function pdf44AngleLegend(stage) {
  if(!Number.isInteger(stage)||stage<0||stage>=layers.length) throw new RangeError('Invalid solution step');
  return layers[stage].codes.map(code=>{
    const [from,vertex,to]=code;
    const {degrees,color}=angles[code];
    return {code,degrees,color,vertex,from,to};
  });
}

const precision = n => Math.round(n*1000)/1000;

// SVG's increasing angles rotate clockwise due to screen Y increasing downward.
function arcGeometry(angle) {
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
  const end=start+delta, mid=start+delta/2;
  return {
    path:`M ${px(start)} ${py(start)} A ${r} ${r} 0 0 1 ${px(end)} ${py(end)}`,
    midpoint:[px(mid),py(mid)]
  };
}

export function pdf44ArcPath(angle) {
  return arcGeometry(angle).path;
}

function angleMarkup(angle, current) {
  const {code,color,degrees}=angle;
  const {radius,label:[x,y]}=angles[code];
  const {path,midpoint:[mx,my]}=arcGeometry({...angle,radius});
  const width=code==='CEL'?24:14;
  const value=code==='CEL'?'x=147°':degrees+'°';
  // Draw to the center underneath the opaque badge so the line meets its edge.
  const badge=current ? `
    <line class="pdf44-leader" data-leader="${code}" x1="${mx}" y1="${my}" x2="${x}" y2="${y}"/>
    <g class="pdf44-angle-badge" data-angle-label="${code}">
      <rect class="pdf44-label-bg" x="${x-width/2}" y="${y-4}" width="${width}" height="8" rx="2.5"/>
      <text class="pdf44-label" x="${x}" y="${y+1.9}" text-anchor="middle">${value}</text>
    </g>` : '';
  return `<g class="pdf44-${color}">
    <path class="pdf44-angle-arc" data-angle="${code}" d="${path}"/>${badge}
  </g>`;
}

export function pdf44OverlayMarkup(stage) {
  const active=pdf44AngleLegend(stage);
  const markup=layers.slice(0,stage+1).map(({color,points},i)=>{
    const current=i===stage;
    const path=[...points].map(key=>PDF44_POINTS[key].join(' ')).join(' L');
    // The first angle carries over into the complete DFL triangle.
    const visible=current ? active : pdf44AngleLegend(i).filter(a=>!layers[i+1].codes.includes(a.code));
    return `<g class="pdf44-layer pdf44-${color} ${current?'pdf44-current':'pdf44-past'}" data-step="${i}">
      <path class="pdf44-highlight" d="M${path}"/>
      ${visible.map(a=>angleMarkup(a,current)).join('')}
    </g>`;
  });
  const [x,y]=PDF44_POINTS.F;
  markup.push(`<g class="pdf44-vertex-name"><circle cx="${x}" cy="${y}" r="1.25"/><text x="${x-5}" y="${y-2}">F</text></g>`);
  return markup.join('\n');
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
