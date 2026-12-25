import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PDF_PAGE_COUNT, SECTIONS, questions, allQuestions, lookup, letters} from '../dist/pdf-questions.js';

test('2021 ALES/1 has 50 questions in each section with valid PDF crops',()=>{
  assert.equal(questions.sayisal.length,50);
  assert.equal(questions.sozel.length,50);
  assert.equal(allQuestions.length,100);
  assert.equal(new Set(allQuestions.map(q=>q.id)).size,100);
  for(const section of Object.keys(SECTIONS)) questions[section].forEach((q,i)=>{
    assert.equal(q.number,i+1);
    assert.equal(lookup(section,i+1),q);
    assert.ok(q.answer>=0&&q.answer<5);
    assert.ok(q.rect.page>=1&&q.rect.page<=PDF_PAGE_COUNT);
    assert.ok(q.rect.left>=0&&q.rect.right<596&&q.rect.right>q.rect.left);
    assert.ok(q.rect.top>=0&&q.rect.bottom<=865&&q.rect.bottom>q.rect.top);
    if(q.context) assert.ok(q.context.page<=PDF_PAGE_COUNT&&q.context.bottom>q.context.top);
  });
});
test('answer keys and cross-column context spot checks',()=>{
  assert.equal(letters[lookup('sayisal',44).answer],'C');
  assert.equal(lookup('sayisal',44).rect.page,15);
  assert.equal(letters[lookup('sozel',44).answer],'D');
  assert.equal(lookup('sozel',44).rect.page,33);
  assert.equal(letters[lookup('sayisal',1).answer],'B');
  assert.equal(letters[lookup('sozel',50).answer],'A');
  assert.equal(lookup('sozel',42).context.page,31);
  assert.equal(lookup('sayisal',31).context.page,10);
});
