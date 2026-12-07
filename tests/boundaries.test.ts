import { describe,expect,it } from 'vitest';
import { readFileSync } from 'node:fs';
import { regionVillages,regionVillageMetadata } from '../src/lib/geography';
import { validateBoundaryData } from '../src/lib/boundaries';

const geo=JSON.parse(readFileSync('public/geo/new-taipei/xinzhuang.geojson','utf8'));
describe('正式新莊里界圖資',()=>{
 it('84 里與正式代碼逐一相符，幾何及經緯度合法',()=>{
  expect(regionVillageMetadata.geometryImported).toBe(true);
  expect(geo.features).toHaveLength(84);
  expect(validateBoundaryData(geo,regionVillages)).toEqual([]);
  expect(regionVillages.every(v=>v.officialCode?.startsWith('65000050'))).toBe(true);
 });
 it('拒絕漏里、重複以及錯誤代碼',()=>{
  expect(validateBoundaryData({...geo,features:geo.features.slice(1)},regionVillages)).not.toEqual([]);
  expect(validateBoundaryData({...geo,features:[...geo.features,geo.features[0]]},regionVillages)).not.toEqual([]);
  const changed=structuredClone(geo);changed.features[0].properties.officialCode='incorrect';
  expect(validateBoundaryData(changed,regionVillages)).not.toEqual([]);
 });
 it('拒絕不閉合的界線或非經緯度座標',()=>{
  const notClosed=structuredClone(geo);notClosed.features[0].geometry.coordinates[0].pop();
  expect(validateBoundaryData(notClosed,regionVillages)).not.toEqual([]);
  const invalid=structuredClone(geo);invalid.features[0].geometry.coordinates[0][0]=[250000,2700000];
  expect(validateBoundaryData(invalid,regionVillages)).not.toEqual([]);
 });
});
