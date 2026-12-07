import { readdir, readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';
import { politicianSchema,achievementSchema } from '../src/lib/schema';
import { validateRelations } from '../src/lib/validate';
import { cities,districts,villages,parties,regionVillages,regionVillageMetadata } from '../src/lib/geography';
import { site } from '../src/config/site';
import { validateBoundaryData } from '../src/lib/boundaries';
async function readCollection<T extends z.ZodTypeAny>(name:string,schema:T):Promise<z.output<T>[]> {
  const dir=join('src','content',name);
  const files=(await readdir(dir)).filter(f=>f.endsWith('.md'));
  return Promise.all(files.map(async file=>{
    const data=schema.parse(matter(await readFile(join(dir,file),'utf8')).data);
    if(data.id!==file.slice(0,-3)) throw new Error(file+'：檔名與 ID 不同');
    return data;
  }));
}
const people=await readCollection('politicians',politicianSchema);
const records=await readCollection('achievements',achievementSchema);
const result=validateRelations(people,records,{cities,districts,villages,parties});
if(regionVillageMetadata.geometryImported){
 const {cityId,districtId}=site.defaultRegion;
 try{
  const geo=JSON.parse(await readFile(join('public','geo',cityId,districtId+'.geojson'),'utf8'));
  result.errors.push(...validateBoundaryData(geo,regionVillages));
 }catch{result.errors.push('正式里界 GeoJSON 缺漏或無法解析');}
 if(!regionVillageMetadata.geometrySource||!regionVillageMetadata.geometryVersion||!regionVillageMetadata.geometryLicense||!regionVillageMetadata.geometryProvider)result.errors.push('里界缺少來源、版本、提供機關或授權');
}
const publishedAssets=[...people.filter(x=>!x.draft).flatMap(x=>x.portrait?[x.portrait]:[]),...records.filter(x=>!x.draft).flatMap(x=>x.images.map(i=>i.path))];
for(const path of publishedAssets) { try { await access(join('public',path)); } catch { result.errors.push('資源不存在：'+path); } }
const publicSet=new Set(publishedAssets);
for(const path of [...people.filter(x=>x.draft).flatMap(x=>x.portrait?[x.portrait]:[]),...records.filter(x=>x.draft).flatMap(x=>x.images.map(i=>i.path))]) { if(!publicSet.has(path)) { try { await access(join('public',path)); result.errors.push('草稿專用資源不得放在 public：'+path); } catch {} } }
result.warnings.forEach(w=>console.warn('Warning: '+w)); result.errors.forEach(e=>console.error('Error: '+e));
if(result.errors.length) process.exitCode=1;
else console.log('資料驗證通過：'+people.length+' 位人物，'+records.length+' 筆政績'+(regionVillageMetadata.geometryImported?'，'+regionVillages.length+' 里界':''));

