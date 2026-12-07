import { z } from 'zod';
import type { Village } from './schema';

const coordinate=z.tuple([z.number().finite().min(-180).max(180),z.number().finite().min(-90).max(90)]);
const ring=z.array(coordinate).min(4).refine(points=>{
 if(points.length<4)return false;
 const first=points[0]!,last=points.at(-1)!;
 return first[0]===last[0]&&first[1]===last[1]&&new Set(points.map(p=>p.join(','))).size>=3;
},'多邊形環須閉合且至少有三個不同頂點');
const polygon=z.array(ring).min(1);
const feature=z.object({
 type:z.literal('Feature'),
 properties:z.object({id:z.string().min(1),name:z.string().min(1),officialCode:z.string().min(1)}),
 geometry:z.discriminatedUnion('type',[
   z.object({type:z.literal('Polygon'),coordinates:polygon}),
   z.object({type:z.literal('MultiPolygon'),coordinates:z.array(polygon).min(1)}),
 ]),
});
const collection=z.object({type:z.literal('FeatureCollection'),features:z.array(feature)});

export function validateBoundaryData(input:unknown,villages:Village[]):string[]{
 const parsed=collection.safeParse(input);
 if(!parsed.success)return ['里界 GeoJSON 格式不合法：'+parsed.error.issues.map(i=>i.path.join('.')+' '+i.message).join('; ')];
 const errors:string[]=[];
 const byId=new Map(villages.map(v=>[v.id,v]));
 const seen=new Set<string>(),codes=new Set<string>();
 for(const {properties:p} of parsed.data.features){
  const village=byId.get(p.id);
  if(!village||p.name!==village.name||p.officialCode!==village.officialCode)errors.push('里界與里名單不符：'+p.id);
  if(seen.has(p.id)||codes.has(p.officialCode))errors.push('里界 ID 或官方代碼重複：'+p.id);
  seen.add(p.id);codes.add(p.officialCode);
 }
 for(const v of villages)if(!seen.has(v.id))errors.push('缺少里界：'+v.id);
 return errors;
}
