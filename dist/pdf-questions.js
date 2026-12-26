// PDF page/column metadata and answer-key letters only. No exam PDF or copied questions.
export const EXAM_LABEL = '2021 ALES/1';
export const PDF_PAGE_COUNT = 36;
export const PDF_MAX_BYTES = 20 * 1024 * 1024;
export const SECTIONS = Object.freeze({sayisal:'Sayısal',sozel:'Sözel'});
export const letters = Object.freeze(['A','B','C','D','E']);

const locations = {
  sayisal: '3L149 3L415 3R149 3R395 4L92 4L350 4R92 4R321 5L92 5L336 5R92 5R324 6L92 6L386 6R92 6R330 7L92 7L301 7R92 7R447 8L92 8L495 8R253 8R430 9L332 9L496 9R395 9R542 10L283 10L450 10R92 11L320 11L455 11R92 12L352 12L516 12R92 13L323 13L489 13R92 14L421 14R92 14R272 15L92 15L326 15R92 15R322 15R541 16L92 16R92',
  sozel: '17L190 17L387 17R149 18L92 18R92 18R424 19L92 19L379 19R92 19R305 20L92 20R92 21L136 21L434 21R92 21R468 22L92 22L326 22R92 22R445 23L92 23R92 24L92 24R92 25L92 25R92 26L92 26R92 27L336 27R92 28L367 28R92 29L489 29R92 29R322 30L449 30R92 30R333 31R92 31R333 32L92 32L322 33L355 33R92 33R317 33R524 34L341 34L548 34R92 34R305'
};
const keys = {
  sayisal: ['B','A','A','E','B','D','B','B','E','B', 'A','A','B','D','A','E','C','A','D','B', 'C','C','C','D','E','B','C','D','A','E', 'E','C','D','D','E','D','B','E','A','D', 'E','C','C','C','A','E','A','C','D','E'],
  sozel: ['B','A','A','B','C','B','D','E','A','B', 'A','E','C','D','C','B','A','D','D','E', 'B','E','C','D','C','D','D','E','D','A', 'B','A','B','A','C','B','E','E','A','C', 'D','E','C','D','E','D','C','B','C','A']
};
// Some questions use a shared chart, description, or passage in another column
// or on an earlier page. Render its PDF crop before the selected question.
const contexts = [
 ['sayisal',23,24,8,'R',80,252],['sayisal',25,26,9,'L',80,327],
 ['sayisal',27,28,9,'R',80,389],['sayisal',29,31,10,'L',80,279],
 ['sayisal',32,34,11,'L',80,318],['sayisal',35,37,12,'L',80,349],
 ['sayisal',38,40,13,'L',80,319],['sayisal',41,43,14,'L',80,415],
 ['sozel',29,30,27,'L',80,332],['sozel',31,32,28,'L',80,363],
 ['sozel',33,35,29,'L',80,484],['sozel',36,38,30,'L',80,444],
 ['sozel',39,42,31,'L',80,790],['sozel',43,46,33,'L',80,350],
 ['sozel',47,50,34,'L',80,337]
];
const column = (side, page, top, bottom) => ({
 page, left:side==='L'?28:309, top,
 right:side==='L'?303:592, bottom
});
export const questions = Object.fromEntries(Object.keys(SECTIONS).map(section => {
 const places = locations[section].split(' ').map(token=>{
   const m=/^(\d+)(L|R)(\d+)$/.exec(token);
   if(!m) throw Error('Invalid PDF question metadata');
   return {page:+m[1],side:m[2],y:+m[3]};
 });
 if(places.length!==50||keys[section].length!==50) throw Error('Expected 50 questions per section');
 return [section,places.map((loc,i)=>{
   const next=places.filter(q=>q.page===loc.page&&q.side===loc.side&&q.y>loc.y).sort((a,b)=>a.y-b.y)[0];
   const ctx=contexts.find(c=>c[0]===section&&i+1>=c[1]&&i+1<=c[2]);
   return {id:section+'-'+(i+1),section,number:i+1,
     answer:letters.indexOf(keys[section][i]),
     rect:column(loc.side,loc.page,Math.max(72,loc.y-12),Math.min(803,next?next.y-10:800)),
     context:ctx?column(ctx[4],ctx[3],ctx[5],ctx[6]):null};
 })];
}));
export const allQuestions=[...questions.sayisal,...questions.sozel];
export const lookup=(section,number)=>questions[section]?.[number-1]??null;
