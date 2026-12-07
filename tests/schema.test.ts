import {describe,it,expect} from 'vitest';
import {politicianSchema,achievementSchema,day,point} from '../src/lib/schema';
import {validateRelations} from '../src/lib/validate';
const person=politicianSchema.parse({id:'person-a',name:'測試人物',draft:false,districtIds:['district-a']});
const record=achievementSchema.parse({id:'record-a',title:'測試紀錄',politicians:[{id:'person-a'}],status:'unknown'});
const geo={cities:[{id:'city-a'}],districts:[{id:'district-a',cityId:'city-a'},{id:'district-b',cityId:'city-a'}],villages:[{id:'village-a',name:'測試里',districtId:'district-a'}],parties:[]};
describe('資料驗證',()=>{
 it('人物主色選填，僅接受 HEX 六位色碼',()=>{
   expect(politicianSchema.parse({id:'a',name:'人物'}).primaryColor).toBeNull();
   for(const color of [null,'','   '])expect(politicianSchema.parse({id:'a',name:'人物',primaryColor:color}).primaryColor).toBeNull();
   expect(politicianSchema.parse({id:'a',name:'人物',primaryColor:'#EF4444'}).primaryColor).toBe('#ef4444');
   for(const color of ['red','#123','#12345678','rgb(255,0,0)','#abcdef; display:none',123])expect(politicianSchema.safeParse({id:'a',name:'人物',primaryColor:color}).success).toBe(false);
 });
 it('座標與日期檢查',()=>{expect(point.safeParse({type:'Point',coordinates:[200,24]}).success).toBe(false);expect(day.safeParse('2025-02-29').success).toBe(false);expect(day.safeParse('2024-02-29').success).toBe(true);});
 it('無圖片、座標和來源不視為錯誤',()=>expect(validateRelations([person],[record],geo).errors).toEqual([]));
 it('禁止公開政績引用草稿人物',()=>expect(validateRelations([{...person,draft:true}],[record],geo).errors).not.toEqual([]));
 it('阻止失效人物關聯及重複 ID',()=>{expect(validateRelations([],[record],geo).errors.length).toBeGreaterThan(0);expect(validateRelations([person,person],[record],geo).errors.length).toBeGreaterThan(0);});
 it('檢查里區一致性',()=>expect(validateRelations([person],[{...record,villages:['village-a'],districtIds:['district-b']}],geo).errors.length).toBeGreaterThan(0));
});

