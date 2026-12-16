// 尾声：长安夜色
import * as THREE from 'three';
import { rng, G, smooth } from '../engine.js';
import { buildCity } from './city.js';
import { glows, mist } from '../kit/props.js';
import { wheel } from './lantern.js';
export default {
  id: 'epilogue', name: '尾声', title: '开元全盛日', sub: '大唐 · 长安', big: true, titleAt: 30, titleFor: 9, near: 4, far: 60000,
  env: { sun: [150, -20], lightDir: [140, 40], sunC: '#8fa8f0', sunI: 2.0, hemiS: '#3c4e94', hemiG: '#5a4030', hemi: 1.2, env: .7, top: '#050919', mid: '#101a3e', hor: '#2b3160', glow: '#000000', haze: 0, cloud: .3, cloudC: '#3c4670', cloudLit: 0, stars: 1.6, moon: 1, moonP: [8, 24], disc: 0, fogC: '#2a2c58', fogD: .00010, fogH: 220, fogS: 200, fogSun: '#1e2348', fogA: 0, exp: 1.05, bloom: .6, bth: .9, ray: 0, sat: 1.1, con: .3, vig: .5, night: 1, ao: .6 },
  build(S) { const c = buildCity(S, { mist: false }); const r = rng(5); S.add(glows([...c.gl, ...c.gl.map((g) => [g[0] + (r() - .5) * 30, g[1], g[2] + (r() - .5) * 26, g[3]])].map((g) => [g[0], g[1] + 2, g[2], g[3] * (1.5 + r()), ['#ff9c3a', '#ffb45a', '#ff8a30'][(r() * 3) | 0]]), { i: 2.2 })); const w = wheel(6000, rng(4)); w.position.set(-1470, 0, -2480); w.scale.setScalar(1.25); S.add(w); S.add(glows([[-1470, 40, -2480, 190, '#ff9a3a'], [-1470, 20, -2480, 120, '#ffc060']], { i: .9 })); for (const z of [0]) { const s = []; for (let i = 0; i < 260; i++) for (const q of [1, -1]) s.push([q * 50, 4, 4200 - i * 20, 5, '#ffa844']); S.add(glows(s, { i: 1 })); } S.add(mist({ w: 24000, d: 22000, y: 30, n: 2, gap: 22, col: '#8a5638', a: .34 })); },
  shots: [{ d: 37, p: [[-1262, 118, -2190], [-1215, 190, -2060], [-1080, 340, -1850], [-820, 560, -1700]], l: [[-1474, 36, -2480], [-1800, 10, -2420], [-2500, 0, -2100], [-3300, 0, -1700]], f: [46, 50], sh: 2400, sc: .9, e: 'soft' }],
  caps: [
    { t: 1.6, d: 8.6, q: '戶九百六十一萬九千二百五十四/口五千二百八十八萬四百八十八', s: '《舊唐書·玄宗紀》天寶十三載' },
    { t: 10.8, d: 8.8, q: '海內富實，米斗之價錢十三/行千里不持尺兵', s: '《新唐書·食貨志》', left: 1 },
    { t: 20.2, d: 9, q: '憶昔開元全盛日/小邑猶藏萬家室', s: '杜甫《憶昔》' },
  ],
  facts: [
    { k: '户口数字', q: '戶九百六十一萬九千二百五十四……口五千二百八十八萬四百八十八。', s: '《旧唐书》卷九，天宝十三载', v: '这是官府登记数，实际人口更多。', n: '《资治通鉴》等书所记户数略有不同。' },
    { k: '物价与治安', q: '是時，海內富實，米斗之價錢十三，青、齊間斗纔三錢，絹一匹錢二百。道路列肆，具酒食以待行人，店有驛驢，行千里不持尺兵。', s: '《新唐书》卷五十一', v: '用作讲解。' },
    { k: '杜甫的原诗', q: '豈聞一絹直萬錢，有田種穀今流血。洛陽宮殿燒焚盡，宗廟新除狐兔穴。', s: '杜甫《忆昔》', v: '这首诗写在安史之乱以后，前半写全盛，后半写残破。本片只取了前半。' },
    { k: '本片主要依据', s: '原文据维基文库各本核对', v: '《唐六典》《旧唐书》《新唐书》《通典》《长安志》《唐两京城坊考》《朝野佥载》《明皇杂录》《封氏闻见记》《剧谈录》《开元天宝遗事》《贾氏谈录》、李华《含元殿赋》，以及杜甫、王维、白居易、李白、岑参、苏味道诗；考古部分见 docs/考据.md。' },
  ],
};
