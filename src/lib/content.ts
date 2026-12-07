import { getCollection } from 'astro:content';
import { site } from '../config/site';
import { validateRelations } from './validate';
import { cities,districts,villages,parties } from './geography';
export async function getPublicContent() {
  const [allPeople,allRecords] = await Promise.all([getCollection('politicians'),getCollection('achievements')]);
  const errors = validateRelations(allPeople.map(x=>x.data),allRecords.map(x=>x.data),{cities,districts,villages,parties}).errors;
  if(errors.length) throw new Error(errors.join('\n'));
  const politicians = allPeople.filter(p=>!p.data.draft && p.data.districtIds.includes(site.defaultRegion.districtId))
    .sort((a,b)=>a.data.sortOrder-b.data.sortOrder || a.data.name.localeCompare(b.data.name,'zh-Hant-TW'));
  const ids = new Set(politicians.map(p=>p.data.id));
  const achievements = allRecords.filter(a=>!a.data.draft && a.data.politicians.some(p=>ids.has(p.id)))
    .sort((a,b)=>(b.data.updatedAt||b.data.createdAt||'').localeCompare(a.data.updatedAt||a.data.createdAt||'') || a.data.title.localeCompare(b.data.title,'zh-Hant-TW'));
  return {politicians,achievements};
}

