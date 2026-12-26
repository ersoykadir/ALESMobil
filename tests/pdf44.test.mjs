import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lookup,letters} from '../dist/pdf-questions.js';
import {PDF44_ID,PDF44_PAGE,PDF44_POINTS,pdf44Steps,pdf44OverlayMarkup,makePdf44Overlay} from '../dist/pdf44-overlay.js';

test('real PDF question #44 metadata and answer match the reference',()=>{
  const question=lookup('sayisal',44);
  assert.equal(question.id,PDF44_ID);
  assert.equal(question.rect.page,PDF44_PAGE);
  assert.equal(letters[question.answer],'C');
  assert.equal(pdf44Steps.length,4);
  for(const [name,[x,y]] of Object.entries(PDF44_POINTS)){
    assert.ok(x >= question.rect.left && x <= question.rect.right, name+' X outside crop');
    assert.ok(y >= question.rect.top && y <= question.rect.bottom, name+' Y outside crop');
  }
});

test('each step reveals cumulative independent SVG annotation layers',()=>{
  const prefixes=['48°','87°','33°','x=147°'];
  pdf44Steps.forEach((data,idx)=>{
    const markup=pdf44OverlayMarkup(idx);
    assert.ok(markup.includes(prefixes[idx]));
    assert.equal((markup.match(/class="pdf44-layer /g)||[]).length,idx+1);
    assert.ok(data.title && data.text && data.formula && data.hint);
    assert.ok(data.text.length>65);
    assert.ok(data.formula.includes('°'));
    assert.ok(!markup.includes('<image'), 'do not embed original exam image');
    assert.ok(!markup.includes('data:image'));
  });
  assert.throws(()=>pdf44OverlayMarkup(-1),RangeError);
  assert.throws(()=>pdf44OverlayMarkup(4),RangeError);
});

test('overlay viewport follows both cropped and full page coordinates',()=>{
  const old=globalThis.document;
  const attrs={};
  try{
    globalThis.document={createElementNS:(ns,tag)=>({
      setAttribute:(key,value)=>{attrs[key]=value;},innerHTML:''
    })};
    const rect={page:15,left:28,top:80,right:303,bottom:314};
    const svg=makePdf44Overlay(rect,3);
    assert.equal(attrs.viewBox,'28 80 275 234');
    assert.equal(attrs.preserveAspectRatio,'none');
    assert.ok(svg.innerHTML.includes('x=147°'));
    assert.throws(()=>makePdf44Overlay({...rect,page:16},2));
    assert.throws(()=>makePdf44Overlay({...rect,right:20},2));
  }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});

test('F is a legitimate intersection point; the proof does not assume a parallel',()=>{
  const {D,F,L,M,B}=PDF44_POINTS;
  // F is strictly inside AB, to the right of D and left of B.
  assert.equal(F[1],D[1]);assert.equal(F[1],B[1]);
  assert.ok(D[0]<F[0] && F[0]<B[0]);
  // F lies on LM within tolerance of rounded page coordinates.
  const cross=(F[0]-L[0])*(M[1]-L[1])-(F[1]-L[1])*(M[0]-L[0]);
  const segmentLength=Math.hypot(M[0]-L[0],M[1]-L[1]);
  assert.ok(Math.abs(cross)/segmentLength<1);
  const first=pdf44OverlayMarkup(0);
  assert.ok(!first.includes('x1="84" y1="144" x2="107" y2="144"'));
  assert.match(pdf44Steps[0].text,/ters açısıdır/);
  assert.match(pdf44Steps[1].text,/DFL üçgeninin/);
  assert.match(pdf44Steps[2].text,/EFB üçgeninde/);
  assert.match(pdf44Steps[3].text,/bütünlerdir/);
  assert.equal(180-48-45,87);
  assert.equal(180-87-60,33);
  assert.equal(180-33,147);
});
