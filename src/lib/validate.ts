import type { Politician,Achievement,Village } from './schema';
type Geography = { cities:{id:string}[]; districts:{id:string;cityId:string}[]; villages:Village[]; parties:{id:string}[] };
export function validateRelations(people:Politician[],records:Achievement[],geo:Geography) {
  const errors:string[]=[]; const warnings:string[]=[];
  const unique = (list:{id:string}[],label:string) => {
    const ids = new Set<string>(); for(const item of list) { if(ids.has(item.id)) errors.push(label+' 重複 ID: '+item.id); ids.add(item.id); } return ids;
  };
  const pids=unique(people,'人物'); unique(records,'政績');
  const cityIds=unique(geo.cities,'縣市'), districtIds=unique(geo.districts,'行政區'), villageIds=unique(geo.villages,'里'), partyIds=unique(geo.parties,'政黨');
  function ref(value:string|null|undefined,set:Set<string>,label:string) { if(value && !set.has(value)) errors.push(label+'：找不到 '+value); }
  geo.districts.forEach(d=>ref(d.cityId,cityIds,d.id)); geo.villages.forEach(v=>ref(v.districtId,districtIds,v.id));
  for(const p of people) {
    ref(p.partyId,partyIds,p.id); p.districtIds.forEach(d=>ref(d,districtIds,p.id)); unique(p.terms,p.id+' 任期');
    p.terms.forEach(t=>{ ref(t.partyId,partyIds,p.id); t.districtIds.forEach(d=>ref(d,districtIds,p.id)); if(t.appointmentConfirmed && !t.sources.length && !p.sources.length) errors.push(p.id+'：已確認任命/當選須有來源'); });
    p.serviceOffices.forEach(o=>ref(o.districtId,districtIds,p.id));
    if(p.portrait && (!p.portraitCredit || !p.portraitLicense)) errors.push(p.id+'：照片須有署名及授權');
    if(!p.draft && !p.sources.length) warnings.push(p.id+'：缺少來源');
  }
  for(const a of records) {
    unique(a.politicians,a.id+' 參與人物');
    for(const p of a.politicians) { ref(p.id,pids,a.id); if(!a.draft && people.find(x=>x.id===p.id)?.draft) errors.push(a.id+'：公開內容引用草稿人物 '+p.id); }
    a.cityIds.forEach(c=>ref(c,cityIds,a.id)); a.districtIds.forEach(d=>ref(d,districtIds,a.id));
    for(const v of a.villages) { ref(v,villageIds,a.id); const village=geo.villages.find(x=>x.id===v); if(village && a.districtIds.length && !a.districtIds.includes(village.districtId)) errors.push(a.id+'：里別與行政區不一致 '+v); }
    for(const d of a.districtIds) { const district=geo.districts.find(x=>x.id===d); if(district && a.cityIds.length && !a.cityIds.includes(district.cityId)) errors.push(a.id+'：行政區與縣市不一致 '+d); }
    if(!a.draft) { if(!a.sources.length) warnings.push(a.id+'：缺少來源'); if(!a.category) warnings.push(a.id+'：缺少分類'); if(a.scope==='unspecified') warnings.push(a.id+'：影響範圍未確認'); if(!a.milestones.some(m=>m.date)) warnings.push(a.id+'：缺少事件日期'); }
  }
  return {errors,warnings};
}

