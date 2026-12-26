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

// Visual layers are cumulative; SVG includes *only* original annotation paths.
const annotationLayers = [
  '<g class="pdf44-layer pdf44-orange"><path class="pdf44-highlight" d="M84 144 L113 179 L133 200"/><line class="pdf44-guide" x1="113" y1="179" x2="135" y2="179"/><circle class="pdf44-dot" cx="113" cy="179" r="2.7"/><path class="pdf44-arc" d="M108 169 Q101 176 103 179"/><rect class="pdf44-label-bg" x="86" y="159" width="27" height="15" rx="4"/><text class="pdf44-label" x="99.5" y="170" text-anchor="middle">48°</text></g>',
  '<g class="pdf44-layer pdf44-purple"><path class="pdf44-guide" d="M113 179 L135 179 L133 200 Z"/><path class="pdf44-highlight" d="M135 179 L133 200 L113 179"/><circle class="pdf44-dot" cx="135" cy="179" r="2.9"/><text class="pdf44-label" x="142" y="178" text-anchor="middle">F</text><rect class="pdf44-label-bg" x="115" y="201" width="28" height="15" rx="4"/><text class="pdf44-label" x="129" y="212" text-anchor="middle">45°</text><rect class="pdf44-label-bg" x="143" y="187" width="27" height="15" rx="4"/><text class="pdf44-label" x="156.5" y="198" text-anchor="middle">87°</text></g>',
  '<g class="pdf44-layer pdf44-blue"><path class="pdf44-highlight" d="M138 145 L135 179 L159 179 Z"/><circle class="pdf44-dot" cx="138" cy="145" r="3"/><rect class="pdf44-label-bg" x="114" y="136" width="27" height="15" rx="4"/><text class="pdf44-label" x="127.5" y="147" text-anchor="middle">33°</text><rect class="pdf44-label-bg" x="146" y="159" width="27" height="15" rx="4"/><text class="pdf44-label" x="159.5" y="170" text-anchor="middle">60°</text></g>',
  '<g class="pdf44-layer pdf44-green"><path class="pdf44-highlight" d="M114 102 L138 145 L133 200"/><path class="pdf44-arc pdf44-final-arc" d="M131 132 Q120 144 134 159"/><circle class="pdf44-dot" cx="138" cy="145" r="3.4"/><rect class="pdf44-label-bg" x="88" y="151" width="45" height="18" rx="5"/><text class="pdf44-label pdf44-final-label" x="110.5" y="163.5" text-anchor="middle">x=147°</text></g>'
];

export function pdf44OverlayMarkup(stage) {
  if (!Number.isInteger(stage) || stage < 0 || stage >= pdf44Steps.length) {
    throw new RangeError('PDF 44 annotation stage must be 0..3');
  }
  return annotationLayers.slice(0, stage + 1).join('\n');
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
