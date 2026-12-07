import { site } from '../config/site';

export type PersonMapColor = {id:string; primaryColor?:string|null};
type ColorLookup = ReadonlyMap<string,string|null|undefined>;

export function resolvePointColors(people:readonly string[],colors:ColorLookup,selected:readonly string[]=[],focusPersonId?:string):string[]{
  const matching=people.filter(id=>selected.includes(id));
  const ids=focusPersonId&&people.includes(focusPersonId)?[focusPersonId]:matching.length?matching:people;
  const resolved=ids.map(id=>{
    const color=colors.get(id);
    return color&&/^#[0-9a-f]{6}$/i.test(color)?color.toLowerCase():site.map.defaultPointColor;
  });
  return resolved.length?[...new Set(resolved)]:[site.map.defaultPointColor];
}

export function pointColorStroke(fill:string):string{
  if(fill.toLowerCase()===site.map.defaultPointColor)return site.map.defaultPointStroke;
  return '#'+[1,3,5].map(offset=>Math.round(parseInt(fill.slice(offset,offset+2),16)*.45).toString(16).padStart(2,'0')).join('');
}

// 硬色階分割圓形，保留共同政績的單一點位。
export function segmentedPointBackground(colors:readonly string[]):string{
  return 'conic-gradient('+colors.map((color,index)=>color+' '+(index*100/colors.length)+'% '+((index+1)*100/colors.length)+'%').join(', ')+')';
}
