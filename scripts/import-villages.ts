import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { site } from '../src/config/site';
import { cities,region,regionVillages } from '../src/lib/geography';
import { taipeiDate } from '../src/lib/terms';
import { validateBoundaryData } from '../src/lib/boundaries';
// 須先以 QGIS 等工具把正式 SHP 轉為 WGS84 (EPSG:4326) GeoJSON。
const [input,sourceUrl,version,license,provider='官方里界圖資']=process.argv.slice(2);
if(!input||!sourceUrl||!version||!license)throw new Error('用法：pnpm import:villages <GeoJSON> <來源URL> <圖資版本> <授權> [提供機關]');
if(!/^https?:\/\//.test(sourceUrl))throw new Error('來源須為 HTTP(S) 網址');
const geo=JSON.parse(await readFile(input,'utf8'));
if(geo.type!=='FeatureCollection'||!Array.isArray(geo.features))throw new Error('須為 GeoJSON FeatureCollection');
const byName=new Map(regionVillages.map(v=>[v.name,v]));
const city=cities.find(c=>c.id===site.defaultRegion.cityId);
const matched=new Map<string,string>();
const geometryFeatures=[];
function checkCoordinates(coords:unknown):boolean {
 if(!Array.isArray(coords)||!coords.length)return false;
 if(typeof coords[0]==='number')return coords.length>=2&&typeof coords[1]==='number'&&coords[0]>=-180&&coords[0]<=180&&coords[1]>=-90&&coords[1]<=90;
 return coords.every(checkCoordinates);
}
for(const feature of geo.features){
 const p=feature.properties||{};
 const district=p.TOWNNAME||p.townname||p.ADMIT||p.admit;
 if(district!==region?.name)continue;
 const county=p.COUNTYNAME||p.countyname;
 if(county&&county!==city?.name)continue;
 const townCode=p.TOWNCODE||p.towncode;
 if(townCode&&region?.officialCode&&String(townCode)!==region.officialCode)continue;
 const name=p.VILLNAME||p.villname||p.ADMIV||p.admiv;
 // 優先採官方全域代碼；市府資料採區內代碼，與行政區關聯使用。
 const rawCode=p.VILLCODE||p.villcode||p.ADMIV_ID||p.admiv_id;
 const village=byName.get(name);
 if(!village||rawCode===undefined||rawCode===null||String(rawCode).trim()==='')throw new Error('不明里名或缺少官方代碼：'+name);
 const code=String(rawCode);
 if(matched.has(village.id))throw new Error('重複里界：'+name);
 if(!['Polygon','MultiPolygon'].includes(feature.geometry?.type)||!checkCoordinates(feature.geometry?.coordinates))throw new Error('圖資座標/幾何不合法：'+name);
 matched.set(village.id,code);
 geometryFeatures.push({type:'Feature',properties:{id:village.id,name:village.name,officialCode:code},geometry:feature.geometry});
}
if(matched.size!==regionVillages.length)throw new Error('里界數量與名單不符：'+matched.size+'/'+regionVillages.length);
if(new Set(matched.values()).size!==matched.size)throw new Error('官方里代碼重複');
const {cityId,districtId}=site.defaultRegion;
const root='src/data/villages/'+cityId+'/'+districtId;
const previous=JSON.parse(await readFile(root+'.metadata.json','utf8'));
const {source,accessedDate}=previous;
const importedVillages=regionVillages.map(v=>({...v,officialCode:matched.get(v.id)!}));
const collection={type:'FeatureCollection',features:geometryFeatures};
const errors=validateBoundaryData(collection,importedVillages);
if(errors.length)throw new Error(errors.join('\n'));
await mkdir('public/geo/'+cityId,{recursive:true});
await writeFile(root+'.json',JSON.stringify(importedVillages,null,2)+'\n');
await writeFile('public/geo/'+cityId+'/'+districtId+'.geojson',JSON.stringify(collection));
await writeFile(root+'.metadata.json',JSON.stringify({source,accessedDate,notes:'里名稱與順序依原名單；官方代碼依匯入里界圖補齊。',geometrySource:sourceUrl,geometryProvider:provider,geometryVersion:version,geometryLicense:license,geometryAccessedDate:taipeiDate(),geometryImported:true},null,2)+'\n');
console.log('匯入 '+matched.size+' 里，來源：'+sourceUrl);

