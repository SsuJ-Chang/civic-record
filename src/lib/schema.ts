import { z } from 'zod';

export const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => {
  const d = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}, '日期無效');
export const partialDate = z.string().regex(/^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-\d{2})?)?$/)
  .refine(v => v.length !== 10 || day.safeParse(v).success, '日期無效');
const optionalDate = partialDate.nullish();
const text = z.string().trim().min(1);
const url = z.string().url().refine(v => /^https?:\/\//i.test(v), '僅接受 HTTP(S) 網址');
const assetPath = z.string().regex(/^images\/[a-zA-Z0-9_./-]+$/).refine(v => !v.split('/').includes('..'));
export const source = z.object({ type: text, title: text, url: url.nullish(), publishedDate: optionalDate, accessedDate: day.nullish() });
export const point = z.object({ type: z.literal('Point'), coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]) });
export const term = z.object({
  id, position: text, organization: text, constituency: text.nullish(), partyId: id.nullish(),
  startDate: day.nullish(), endDate: day.nullish(), appointmentConfirmed: z.boolean().default(false),
  districtIds: z.array(id).default([]), sources: z.array(source).default([]),
}).refine(t => !t.startDate || !t.endDate || t.startDate <= t.endDate, '任期起訖順序錯誤');
export const politicianSchema = z.object({
  id, name: text, sortOrder: z.number().int().nonnegative().default(9999), partyId: id.nullish(),
  primaryColor: z.string().trim().refine(value=>value===''||/^#[0-9a-fA-F]{6}$/.test(value), '主色須為 #RRGGBB 格式').nullish().transform(value=>value?value.toLowerCase():null),
  portrait: assetPath.nullish(), portraitCredit: text.nullish(), portraitLicense: text.nullish(),
  districtIds: z.array(id).default([]), terms: z.array(term).default([]),
  education: z.array(z.object({school:text, department:text.nullish(), degree:text.nullish(), graduationYear:z.number().int().nullish()})).default([]),
  experience: z.array(z.object({title:text, organization:text.nullish(), startDate:optionalDate, endDate:optionalDate})).default([]),
  serviceOffices: z.array(z.object({name:text, address:text.nullish(), phone:text.nullish(), openingHours:text.nullish(), location:point.nullish(), districtId:id.nullish()})).default([]),
  links: z.object({website:url.nullish(), facebook:url.nullish(), instagram:url.nullish(), threads:url.nullish(), youtube:url.nullish(), line:url.nullish()}).default({}),
  sources: z.array(source).default([]), draft: z.boolean().default(false),
});
export const statuses = ['proposed','assessment','planning','approved','in_progress','completed','paused','cancelled','unknown'] as const;
export const roles = ['proposal','coordination','supervision','budget_support','execution','advocacy'] as const;
export const achievementSchema = z.object({
  id, title:text, politicians:z.array(z.object({id, roles:z.array(z.enum(roles)).default([])})).min(1),
  executors:z.array(z.object({name:text,role:text.nullish(),sources:z.array(source).default([])})).default([]),
  status:z.enum(statuses), category:text.nullish(), scope:z.enum(['villages','district','city','national','unspecified']).default('unspecified'),
  villages:z.array(id).default([]), districtIds:z.array(id).default([]), cityIds:z.array(id).default([]),
  location:point.nullish(), milestones:z.array(z.object({date:optionalDate,title:text,status:z.enum(statuses),sources:z.array(source).default([])})).default([]),
  sources:z.array(source).default([]), images:z.array(z.object({path:assetPath,alt:text,credit:text,license:text,kind:z.enum(['general','before','after']).default('general')})).default([]),
  createdAt:day.nullish(), updatedAt:day.nullish(), draft:z.boolean().default(false),
});
export const citySchema = z.object({id,name:text,officialCode:text.nullish()});
export const districtSchema = citySchema.extend({cityId:id});
export const villageSchema = citySchema.extend({districtId:id});
export const partySchema = z.object({id,name:text,color:z.string().regex(/^#[0-9a-fA-F]{6}$/)});
export type Politician = z.infer<typeof politicianSchema>;
export type Achievement = z.infer<typeof achievementSchema>;
export type Term = z.infer<typeof term>;
export type Village = z.infer<typeof villageSchema>;

