import type { Term } from './schema';
export function taipeiDate(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  return ['year','month','day'].map(key => parts.find(p=>p.type===key)?.value).join('-');
}
export function officeStatus(terms: Pick<Term,'startDate'|'endDate'|'appointmentConfirmed'>[], date = taipeiDate()): 'current'|'incoming'|'none' {
  if (terms.some(t => t.startDate && t.endDate && t.startDate <= date && date <= t.endDate)) return 'current';
  if (terms.some(t => t.appointmentConfirmed && t.startDate && t.startDate > date)) return 'incoming';
  return 'none';
}

