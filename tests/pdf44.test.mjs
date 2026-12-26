import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lookup,letters} from '../dist/pdf-questions.js';
import {PDF44_ID,PDF44_PAGE,PDF44_POINTS,pdf44Steps,pdf44OverlayMarkup,makePdf44Overlay,pdf44AngleLegend,pdf44ArcPath} from '../dist/pdf44-overlay.js';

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

test('each displayed degree and vertex code correspond to a colored arc',()=>{
  const expected=[
    ['FDL'],['FDL','DLF','DFL'],['EFB','EBF','BEF'],['CEL']
  ];
  for(let stage=0;stage<4;stage++){
    const markup=pdf44OverlayMarkup(stage);
    const legend=pdf44AngleLegend(stage);
    assert.deepEqual(legend.map(a=>a.code),expected[stage]);
    assert.equal(markup.match(/class="pdf44-layer /g)?.length,stage+1);
    for(const angle of legend){
      assert.equal(angle.code[1],angle.vertex,'middle letter is vertex of '+angle.code);
      assert.ok(markup.includes('data-angle="'+angle.code+'"'),'missing '+angle.code+' angle arc');
      assert.ok(markup.includes('pdf44-'+angle.color),'missing matching arc color '+angle.color);
      assert.ok(angle.degrees>0 && angle.degrees<180,'invalid displayed angle');
      assert.ok(pdf44ArcPath({vertex:angle.vertex,from:angle.from,to:angle.to,radius:11}).startsWith('M '));
    }
  }
  assert.ok(pdf44OverlayMarkup(3).includes('data-angle-label="CEL"'));
  assert.ok(pdf44OverlayMarkup(3).includes('x=147°'));
  assert.ok(pdf44OverlayMarkup(2).includes('data-angle-label="BEF"'));
  assert.ok(pdf44OverlayMarkup(1).includes('data-angle-label="DFL"'));
  assert.throws(()=>pdf44AngleLegend(4), RangeError);
});

test('angle arcs start and end on the correct rays without assuming visual orientation',()=>{
  const defs=pdf44AngleLegend(3);
  const {C,E,L}=PDF44_POINTS;
  const path=pdf44ArcPath({vertex:'E',from:'C',to:'L',radius:15});
  const values=path.match(/M ([\d.-]+) ([\d.-]+) A 15 15 0 0 1 ([\d.-]+) ([\d.-]+)/);
  assert.ok(values,'arc is a valid SVG minor-arc path');
  const [sx,sy,ex,ey]=values.slice(1).map(Number);
  const startVec=[sx-E[0],sy-E[1]],endVec=[ex-E[0],ey-E[1]];
  const targetVec1=[C[0]-E[0],C[1]-E[1]],targetVec2=[L[0]-E[0],L[1]-E[1]];
  const aligned=(v,t)=>Math.abs(v[0]*t[1]-v[1]*t[0])<0.2;
  assert.ok((aligned(startVec,targetVec1)&&aligned(endVec,targetVec2))||
            (aligned(startVec,targetVec2)&&aligned(endVec,targetVec1)));
  assert.equal(defs[0].code,'CEL');
});

test('only active angles have labels and leaders, with distinct tones per triangle',()=>{
  for (const stage of [0,1,2,3]) {
    const markup=pdf44OverlayMarkup(stage);
    const legend=pdf44AngleLegend(stage);
    const codes=legend.map(a=>a.code);
    assert.deepEqual([...markup.matchAll(/data-leader="(\w+)"/g)].map(m=>m[1]),codes);
    assert.deepEqual([...markup.matchAll(/data-angle-label="(\w+)"/g)].map(m=>m[1]),codes);
    assert.equal(new Set(legend.map(a=>a.color)).size,legend.length);
    assert.equal(new Set(legend.map(a=>a.color.split('-')[0])).size,1);
    for (const {code,color,vertex} of legend) {
      const arc=markup.match(new RegExp('<g class="pdf44-'+color+'">\\s*<path [^>]+data-angle="'+code+'" d="([^"]+)"'));
      assert.ok(arc,code);
      const [sx,sy,r,,,,,ex,ey]=arc[1].match(/[\d.]+/g).map(Number);
      const [x,y]=PDF44_POINTS[vertex];
      const leader=markup.match(new RegExp('data-leader="'+code+'" x1="([\\d.]+)" y1="([\\d.]+)"'));
      const dx=(sx+ex)/2-x,dy=(sy+ey)/2-y;
      const scale=r/Math.hypot(dx,dy);
      assert.ok(Math.hypot(leader[1]-x-dx*scale,leader[2]-y-dy*scale)<0.04,code+' starts at arc midpoint');
    }
  }
  assert.notEqual(pdf44AngleLegend(1)[0].color.split('-')[0],pdf44AngleLegend(2)[0].color.split('-')[0]);
});
