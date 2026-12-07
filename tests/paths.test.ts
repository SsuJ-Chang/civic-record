import {describe,it,expect} from 'vitest';
import {withBase,googleMapsSearchUrl} from '../src/lib/paths';
describe('GitHub Pages 路徑',()=>{
 it('根路徑',()=>expect(withBase('/images/a.webp','/')).toBe('/images/a.webp'));
 it('repo base path',()=>expect(withBase('/politicians/a/','/civic-record/')).toBe('/civic-record/politicians/a/'));
 it('首頁',()=>expect(withBase('/','/civic-record')).toBe('/civic-record/'));
});

describe('服務處 Google Maps 地址連結',()=>{
 it('使用完整地址查詢並正確編碼中文字元',()=>{
  const address='新北市新莊區中港一街58號';
  const url=new URL(googleMapsSearchUrl(address));
  expect(url.origin).toBe('https://www.google.com');
  expect(url.pathname).toBe('/maps/search/');
  expect(url.searchParams.get('api')).toBe('1');
  expect(url.searchParams.get('query')).toBe(address);
 });
 it('不把地址中的特殊符號解析為另外的查詢參數',()=>{
  const address='新北市新莊區中正路730-6號（A & B）';
  const url=new URL(googleMapsSearchUrl(address));
  expect(url.searchParams.get('query')).toBe(address);
  expect([...url.searchParams.keys()]).toEqual(['api','query']);
 });
});

