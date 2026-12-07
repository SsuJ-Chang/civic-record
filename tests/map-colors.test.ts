import {describe,it,expect} from 'vitest';
import {resolvePointColors,pointColorStroke,segmentedPointBackground} from '../src/lib/map-colors';
const colors=new Map<string,string|null>([['person-a','#EF4444'],['person-b','#2563eb'],['person-c',null],['person-d','#ef4444']]);

describe('人物主色與地圖點位',()=>{
 it('有設定時使用人物主色，無設定或未關聯時使用目前預設綠色',()=>{
  expect(resolvePointColors(['person-a'],colors)).toEqual(['#ef4444']);
  expect(resolvePointColors(['person-c'],colors)).toEqual(['#22c55e']);
  expect(resolvePointColors(['unknown'],colors)).toEqual(['#22c55e']);
  expect(resolvePointColors([],colors)).toEqual(['#22c55e']);
 });
 it('個人地圖優先使用頁面人物主色，包含未設定主色的人物',()=>{
  expect(resolvePointColors(['person-a','person-b'],colors,[],'person-b')).toEqual(['#2563eb']);
  expect(resolvePointColors(['person-a','person-c'],colors,[],'person-c')).toEqual(['#22c55e']);
 });
 it('共同政績保留與篩選相符的顏色，同色只顯示一次',()=>{
  expect(resolvePointColors(['person-a','person-b','person-c','person-d'],colors)).toEqual(['#ef4444','#2563eb','#22c55e']);
  expect(resolvePointColors(['person-a','person-b'],colors,['person-b'])).toEqual(['#2563eb']);
  expect(resolvePointColors(['person-a','person-d'],colors)).toEqual(['#ef4444']);
 });
 it('維持預設綠色外框，自訂色產生較深外框，多色圓形使用等份實色',()=>{
  expect(pointColorStroke('#22c55e')).toBe('#14532d');
  expect(pointColorStroke('#ff0000')).toBe('#730000');
  expect(segmentedPointBackground(['#ff0000','#0000ff'])).toBe('conic-gradient(#ff0000 0% 50%, #0000ff 50% 100%)');
 });
});
