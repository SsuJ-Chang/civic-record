import {describe,it,expect} from 'vitest';
import {matchesAchievement,type FilterRecord,type Filters} from '../src/lib/filter';
const record:FilterRecord={title:'測試事件',body:'fixture',politicians:['person-a','person-b'],villages:['village-a'],category:'交通',status:'planning',dates:['2024','2026-02']};
const f:Filters={q:'',village:'',category:'',status:'',from:'',to:'',people:[]};
describe('政績篩選',()=>{
 it('人物任一符合即可',()=>expect(matchesAchievement(record,{...f,people:['person-b','person-c']})).toBe(true));
 it('多個條件須同時符合',()=>expect(matchesAchievement(record,{...f,people:['person-a'],village:'village-b'})).toBe(false));
 it('保留部分日期精度及範圍重疊',()=>expect(matchesAchievement(record,{...f,from:'2026-02-15',to:'2026-02-28'})).toBe(true));
 it('無事件日期不符合日期篩選',()=>expect(matchesAchievement({...record,dates:[]},{...f,from:'2026-02-01'})).toBe(false));
 it('不以模糊日期冒充精確日期',()=>expect(matchesAchievement(record,{...f,from:'2026-03-01'})).toBe(false));
});

