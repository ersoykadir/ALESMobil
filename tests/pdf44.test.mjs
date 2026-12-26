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
  const prefixes=['42°','45°','33°','x=147°'];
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

test('auxiliary line through K stops before E and never implies KE is parallel to AB',()=>{
  const markup=pdf44OverlayMarkup(0);
  const guide=markup.match(/<line class="pdf44-guide"[^>]+>/)?.[0];
  assert.ok(guide,'missing short helper line');
  const x1=Number(guide.match(/x1="([0-9]+)"/)?.[1]);
  const y1=Number(guide.match(/y1="([0-9]+)"/)?.[1]);
  const x2=Number(guide.match(/x2="([0-9]+)"/)?.[1]);
  const y2=Number(guide.match(/y2="([0-9]+)"/)?.[1]);
  assert.equal(x1,PDF44_POINTS.K[0]);
  assert.equal(y1,y2);
  assert.ok(x2 < PDF44_POINTS.E[0]-20,'helper must not look like the segment KE');
  assert.match(pdf44Steps[0].text,/KE ∥ AB/);
  assert.match(pdf44Steps[0].hint,/E’ye uzanmaz/);
});
