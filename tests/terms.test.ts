import {describe,it,expect} from 'vitest';
import {taipeiDate,officeStatus} from '../src/lib/terms';
const term={startDate:'2026-12-25',endDate:'2030-12-25',appointmentConfirmed:true};
describe('任期狀態',()=>{
 it('依台灣日期跨日',()=>expect(taipeiDate(new Date('2026-12-24T16:00:00Z'))).toBe('2026-12-25'));
 it('已確認當選、尚未開始：候任',()=>expect(officeStatus([term],'2026-12-07')).toBe('incoming'));
 it('開始及結束日均為現任',()=>{expect(officeStatus([term],'2026-12-25')).toBe('current');expect(officeStatus([term],'2030-12-25')).toBe('current');});
 it('已屆滿',()=>expect(officeStatus([term],'2030-12-26')).toBe('none'));
 it('現任優先',()=>expect(officeStatus([term,{startDate:'2022-12-25',endDate:'2026-12-25',appointmentConfirmed:true}],'2026-12-07')).toBe('current'));
 it('未確認當選與不完整任期不推定公職',()=>{expect(officeStatus([{...term,appointmentConfirmed:false}],'2026-12-07')).toBe('none');expect(officeStatus([{...term,endDate:null}],'2027-01-01')).toBe('none');});
});

