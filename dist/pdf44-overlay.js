// The official PDF and its diagram are NEVER bundled here.
// Positions are in PDF page-15 points, origin at the upper left.
export const PDF44_ID = 'sayisal-44';
export const PDF44_PAGE = 15;
export const PDF44_POINTS = Object.freeze({
  K: [84, 144], D: [113, 179], C: [114, 102],
  M: [140, 102], E: [138, 145], L: [133, 200], B: [159, 179]
});

export const pdf44Steps = Object.freeze([
  {
    title: 'K noktasındaki 42°',
    text: 'KE ∥ AB bilgisi verilmemiştir ve bu kabul edilmez. Bunun yerine K’den AB’ye paralel kısa bir yardımcı doğru çiziyoruz. D’deki 48° nedeniyle KD bu yardımcı doğruyla 48° yapar. KD, KL üzerinde ve KL ⟂ KM olduğundan KM ile yardımcı doğru arasındaki açı 90° − 48° = 42° olur.',
    formula: '90° − 48° = 42°',
    hint: 'Kesikli kısa çizgi K noktasından geçen yardımcı paraleldir; E’ye uzanmaz. KE ∥ AB varsayımı yapmıyoruz.',
    accent: 'turuncu'
  },
  {
    title: 'LM doğrultusundaki 87°',
    text: 'KLM ikizkenar dik üçgendir. Bu nedenle M ve L köşelerindeki açılar 45°’dir. KM yatayla 42° yaptığı için ML doğrultusunun yatayla yaptığı açı 42° + 45° = 87° olur.',
    formula: '42° + 45° = 87°',
    hint: 'Mor çizgi M–E–L doğrultusunu, mor etiketler 45° ve 87° değerlerini vurgular.',
    accent: 'mor'
  },
  {
    title: 'E’deki küçük açı: 33°',
    text: 'ABC eşkenar olduğundan B açısı 60°’dir. EC ışınının sağa doğru yatayla yaptığı yön açısı 120°, EM ışınının 87° olduğundan E’deki küçük açı 120° − 87° = 33° olur.',
    formula: '120° − 87° = 33°',
    hint: 'Mavi BC kenarı ile mor EM doğrultusu arasındaki küçük bölgeyi incele.',
    accent: 'mavi'
  },
  {
    title: 'Sonuç: x = 147°',
    text: 'E, M ve L doğrusal olduğundan CEM ile CEL açıları bütünlerdir. İstenen geniş açı 180° − 33° = 147° olur. Doğru seçenek C.',
    formula: 'x = 180° − 33° = 147°',
    hint: 'Yeşil yay istenen geniş ∠CEL açısını işaretler.',
    accent: 'yeşil'
  }
]);

// Our own educational SVG markup, with no PDF pixels or original diagram paths.
const annotationLayers = [
  '<g class="pdf44-layer pdf44-orange"><line class="pdf44-guide" x1="84" y1="144" x2="107" y2="144"/><path class="pdf44-highlight" d="M84 144 L140 102"/><path class="pdf44-arc" d="M101 144 A17 17 0 0 0 98 134"/><circle class="pdf44-dot" cx="84" cy="144" r="2.6"/><rect class="pdf44-label-bg" x="92" y="115" width="32" height="15" rx="4"/><text class="pdf44-label" x="108" y="126" text-anchor="middle">42°</text></g>',
  '<g class="pdf44-layer pdf44-purple"><path class="pdf44-highlight" d="M140 102 L133 200"/><circle class="pdf44-dot" cx="140" cy="102" r="2.6"/><path class="pdf44-arc" d="M126 110 Q135 113 139 118"/><rect class="pdf44-label-bg" x="141" y="102" width="27" height="15" rx="4"/><text class="pdf44-label" x="154.5" y="113" text-anchor="middle">45°</text><rect class="pdf44-label-bg" x="142" y="128" width="26" height="15" rx="4"/><text class="pdf44-label" x="155" y="139" text-anchor="middle">87°</text></g>',
  '<g class="pdf44-layer pdf44-blue"><path class="pdf44-highlight" d="M114 102 L159 179"/><path class="pdf44-arc" d="M128 127 A20 20 0 0 1 139 125"/><circle class="pdf44-dot" cx="138" cy="145" r="3"/><rect class="pdf44-label-bg" x="123" y="109" width="29" height="15" rx="4"/><text class="pdf44-label" x="137.5" y="120" text-anchor="middle">33°</text><rect class="pdf44-label-bg" x="140" y="158" width="27" height="15" rx="4"/><text class="pdf44-label" x="153.5" y="169" text-anchor="middle">60°</text></g>',
  '<g class="pdf44-layer pdf44-green"><path class="pdf44-highlight" d="M114 102 L138 145 L133 200"/><path class="pdf44-arc pdf44-final-arc" d="M130.2 131.1 A16 16 0 0 0 136.9 161"/><circle class="pdf44-dot" cx="138" cy="145" r="3.4"/><rect class="pdf44-label-bg" x="91" y="151" width="44" height="17" rx="5"/><text class="pdf44-label pdf44-final-label" x="113" y="163.3" text-anchor="middle">x=147°</text></g>'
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
