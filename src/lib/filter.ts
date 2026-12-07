export type FilterRecord={title:string;body:string;politicians:string[];villages:string[];category?:string|null;status:string;dates:string[]};
export type Filters={q:string;village:string;category:string;status:string;from:string;to:string;people:string[]};
function dateRange(date:string):[string,string] {
  if(date.length===4)return [date+'-01-01',date+'-12-31'];
  if(date.length===7){const [year,month]=date.split('-').map(Number);const last=new Date(Date.UTC(year!,month!,0)).getUTCDate();return [date+'-01',date+'-'+String(last).padStart(2,'0')];}
  return [date,date];
}
export function matchesAchievement(record:FilterRecord,f:Filters) {
  if(f.q && !(record.title+' '+record.body).toLocaleLowerCase('zh-TW').includes(f.q.trim().toLocaleLowerCase('zh-TW')))return false;
  if(f.village&&!record.villages.includes(f.village))return false;
  if(f.category&&record.category!==f.category)return false;
  if(f.status&&record.status!==f.status)return false;
  if(f.people.length&&!record.politicians.some(p=>f.people.includes(p)))return false;
  if(f.from&&f.to&&f.from>f.to)return false;
  if(f.from||f.to)return record.dates.some(d=>{const [start,end]=dateRange(d);return (!f.from||end>=f.from)&&(!f.to||start<=f.to);});
  return true;
}

