import citiesJson from '../data/cities.json';
import districtsJson from '../data/districts.json';
import partiesJson from '../data/parties.json';
import villagesJson from '../data/villages/new-taipei/xinzhuang.json';
import villagesMetadata from '../data/villages/new-taipei/xinzhuang.metadata.json';
import { citySchema,districtSchema,partySchema,villageSchema } from './schema';
import { site } from '../config/site';
export const cities = citySchema.array().parse(citiesJson);
export const districts = districtSchema.array().parse(districtsJson);
export const parties = partySchema.array().parse(partiesJson);
// 區域資料註冊與通用查詢分離；目前只載入新莊。
const villageRegistry = [villagesJson];
export const villages = villageSchema.array().parse(villageRegistry.flat());
export const region = districts.find(d=>d.id===site.defaultRegion.districtId && d.cityId===site.defaultRegion.cityId);
export const regionVillages = villages.filter(v=>v.districtId===site.defaultRegion.districtId);
export const regionVillageMetadata = villagesMetadata;

