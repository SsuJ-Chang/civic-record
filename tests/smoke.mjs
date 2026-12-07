import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile,readdir } from 'node:fs/promises';
import { taipeiDate,officeStatus } from '../src/lib/terms.ts';
import { matchesAchievement } from '../src/lib/filter.ts';
import { withBase } from '../src/lib/paths.ts';
import { validateRelations } from '../src/lib/validate.ts';

const term={startDate:'2026-12-25',endDate:'2030-12-25',appointmentConfirmed:true};
test('台灣時區及精確任期邊界',()=>{
  assert.equal(taipeiDate(new Date('2026-12-24T15:59:59Z')),'2026-12-24');
  assert.equal(taipeiDate(new Date('2026-12-24T16:00:00Z')),'2026-12-25');
  assert.equal(officeStatus([term],'2026-12-07'),'incoming');
  assert.equal(officeStatus([term],'2026-12-25'),'current');
  assert.equal(officeStatus([term],'2030-12-25'),'current');
  assert.equal(officeStatus([term],'2030-12-26'),'none');
  assert.equal(officeStatus([{...term,appointmentConfirmed:false}],'2026-12-07'),'none');
  assert.equal(officeStatus([{...term,endDate:null}],'2027-01-01'),'none');
  assert.equal(officeStatus([term,{startDate:'2022-12-25',endDate:'2026-12-25',appointmentConfirmed:true}],'2026-12-07'),'current');
});
test('複合篩選與部分日期',()=>{
  const record={title:'測試事件',body:'fixture',politicians:['p-a','p-b'],villages:['v-a'],category:'交通',status:'planning',dates:['2024','2026-02']};
  const f={q:'',village:'',category:'',status:'',from:'',to:'',people:[]};
  assert.equal(matchesAchievement(record,{...f,people:['p-a','p-c']}),true);
  assert.equal(matchesAchievement(record,{...f,people:['p-a'],village:'v-b'}),false);
  assert.equal(matchesAchievement(record,{...f,from:'2026-02-15',to:'2026-02-28'}),true);
  assert.equal(matchesAchievement(record,{...f,from:'2026-03-01'}),false);
  assert.equal(matchesAchievement({...record,dates:[]},{...f,from:'2026-01-01'}),false);
});
test('repo base path 與自訂網域',()=>{
  assert.equal(withBase('/images/a.webp','/'),'/images/a.webp');
  assert.equal(withBase('/politicians/a/','/civic-record/'),'/civic-record/politicians/a/');
  assert.equal(withBase('/','/civic-record'),'/civic-record/');
});
test('首批資料數量、識別字、任期及關聯',async()=>{
  const dir='src/content/politicians';
  const people=await Promise.all((await readdir(dir)).filter(f=>f.endsWith('.md')).map(async f=>{
    const content=await readFile(dir+'/'+f,'utf8');
    const person=JSON.parse(content.split('---')[1]);
    assert.equal(person.id,f.slice(0,-3));
    return {...person,serviceOffices:person.serviceOffices??[],links:person.links??{}};
  }));
  people.sort((a,b)=>a.sortOrder-b.sortOrder);
  assert.deepEqual(people.map(p=>p.id),['wu-bing-rui','wu-yi-xuan','lin-bing-you','weng-zhen-zhou','chen-dai-yin','su-chiao-hui']);
  assert.deepEqual(people.map(p=>officeStatus(p.terms,'2026-12-08')),['current','incoming','current','current','incoming','current']);
  for(const id of ['wu-bing-rui','su-chiao-hui']){
    const p=people.find(person=>person.id===id);
    assert.equal(p.terms.at(-1).position,'立法委員');
    assert.equal(p.terms.at(-1).startDate,'2024-02-01');
    assert.equal(p.terms.at(-1).endDate,'2028-01-31');
    assert.equal(p.portrait,'images/politicians/'+id+'.webp');
    assert.ok(p.districtIds.includes('xinzhuang'));
  }
  const json=async p=>JSON.parse(await readFile('src/data/'+p,'utf8'));
  const geo={cities:await json('cities.json'),districts:await json('districts.json'),villages:await json('villages/new-taipei/xinzhuang.json'),parties:await json('parties.json')};
  assert.equal(geo.villages.length,84);
  assert.equal(new Set(geo.villages.map(v=>v.name)).size,84);
  assert.deepEqual(validateRelations(people,[],geo).errors,[]);
  const record={id:'fixture',title:'測試紀錄',politicians:[{id:people[0].id,roles:[]}],status:'unknown',draft:false,sources:[],milestones:[],villages:[],districtIds:[],cityIds:[]};
  const draftPeople=people.map((p,i)=>({...p,draft:i===0}));
  assert.ok(validateRelations(draftPeople,[record],geo).errors.some(e=>e.includes('公開內容引用草稿')));
  assert.ok(validateRelations(people,[{...record,politicians:[{id:'missing',roles:[]}]}],geo).errors.length);
});
