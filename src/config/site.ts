export const site = {
  name: 'CivicRecord',
  logo: null as string | null,
  subtitle: '新莊區政績紀錄',
  locale: 'zh-TW',
  timezone: 'Asia/Taipei',
  defaultRegion: { cityId: 'new-taipei', districtId: 'xinzhuang' },
  correctionEmail: 'loch0728@gmail.com' as string | null,
  map: {
    defaultPointColor: '#22c55e',
    defaultPointStroke: '#14532d',
    provider: '內政部國土測繪中心',
    layerName: '臺灣通用電子地圖',
    tileUrl: 'https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}' as string | null,
    tileMaxZoom: 19,
    attribution: '圖資：<a href="https://maps.nlsc.gov.tw/" target="_blank" rel="noopener noreferrer">內政部國土測繪中心</a>（臺灣通用電子地圖）' as string | null,
    termsUrl: 'https://maps.nlsc.gov.tw/pro/use_clause.jsp',
  },
} as const;

export const navigation = [
  { label: '人物', path: '/' },
  { label: '政績', path: '/achievements/' },
  { label: '里別', path: '/villages/' },
  { label: '地圖', path: '/map/' },
  { label: '時間軸', path: '/timeline/' },
  { label: '關於', path: '/about/' },
];

