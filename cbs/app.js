// Yapım aşaması · 3B masa sahnesi.
// Masa ve üstündeki eşyalar imleç yaklaşınca düşük yer çekiminde havalanır, imleç gidince yerine iner.
// Her eşya tıklanabilir. Modeller dışarıdan yüklenmez; hepsi bu dosyada basit şekillerden kurulur.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import * as CANNON from './lib/cannon-es.js';

const IZMIR = [27.14, 38.42];           // İzmir kent merkezi (yaklaşık)
const DESK_Y = 0.78;                    // masa üst yüzeyi
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Ülke adları (Türkçe). Listede olmayanlar verideki İngilizce adla görünür.
// ülke adları Türkçe (Natural Earth properties.name anahtarlı)
const TR = {
  'Afghanistan':'Afganistan','Albania':'Arnavutluk','Algeria':'Cezayir','American Samoa':'Amerikan Samoası','Andorra':'Andorra',
  'Angola':'Angola','Anguilla':'Anguilla','Antarctica':'Antarktika','Antigua and Barb.':'Antigua ve Barbuda','Argentina':'Arjantin',
  'Armenia':'Ermenistan','Aruba':'Aruba','Ashmore and Cartier Is.':'Ashmore ve Cartier Adaları','Australia':'Avustralya',
  'Austria':'Avusturya','Azerbaijan':'Azerbaycan','Bahamas':'Bahamalar','Bahrain':'Bahreyn','Bangladesh':'Bangladeş',
  'Barbados':'Barbados','Belarus':'Belarus','Belgium':'Belçika','Belize':'Belize','Benin':'Benin','Bermuda':'Bermuda',
  'Bhutan':'Butan','Bolivia':'Bolivya','Bosnia and Herz.':'Bosna-Hersek','Botswana':'Botsvana',
  'Br. Indian Ocean Ter.':'Britanya Hint Okyanusu Toprakları','Brazil':'Brezilya','British Virgin Is.':'Britanya Virjin Adaları',
  'Brunei':'Brunei','Bulgaria':'Bulgaristan','Burkina Faso':'Burkina Faso','Burundi':'Burundi','Cabo Verde':'Yeşil Burun Adaları',
  'Cambodia':'Kamboçya','Cameroon':'Kamerun','Canada':'Kanada','Cayman Is.':'Cayman Adaları',
  'Central African Rep.':'Orta Afrika Cumhuriyeti','Chad':'Çad','Chile':'Şili','China':'Çin','Colombia':'Kolombiya',
  'Comoros':'Komorlar','Congo':'Kongo','Cook Is.':'Cook Adaları','Costa Rica':'Kosta Rika','Croatia':'Hırvatistan','Cuba':'Küba',
  'Curaçao':'Curaçao','Cyprus':'Güney Kıbrıs','Czechia':'Çekya',"Côte d'Ivoire":'Fildişi Sahili',
  'Dem. Rep. Congo':'Kongo Demokratik Cumhuriyeti','Denmark':'Danimarka','Djibouti':'Cibuti','Dominica':'Dominika',
  'Dominican Rep.':'Dominik Cumhuriyeti','Ecuador':'Ekvador','Egypt':'Mısır','El Salvador':'El Salvador',
  'Eq. Guinea':'Ekvator Ginesi','Eritrea':'Eritre','Estonia':'Estonya','Ethiopia':'Etiyopya','Faeroe Is.':'Faroe Adaları',
  'Falkland Is.':'Falkland Adaları','Fiji':'Fiji','Finland':'Finlandiya','Fr. Polynesia':'Fransız Polinezyası',
  'Fr. S. Antarctic Lands':'Fransız Güney Toprakları','France':'Fransa','Gabon':'Gabon','Gambia':'Gambiya','Georgia':'Gürcistan',
  'Germany':'Almanya','Ghana':'Gana','Greece':'Yunanistan','Greenland':'Grönland','Grenada':'Grenada','Guam':'Guam',
  'Guatemala':'Guatemala','Guernsey':'Guernsey','Guinea':'Gine','Guinea-Bissau':'Gine-Bissau','Guyana':'Guyana','Haiti':'Haiti',
  'Heard I. and McDonald Is.':'Heard ve McDonald Adaları','Honduras':'Honduras','Hong Kong':'Hong Kong','Hungary':'Macaristan',
  'Iceland':'İzlanda','India':'Hindistan','Indian Ocean Ter.':'Avustralya Hint Okyanusu Toprakları','Indonesia':'Endonezya',
  'Iran':'İran','Iraq':'Irak','Ireland':'İrlanda','Isle of Man':'Man Adası','Israel':'İsrail','Italy':'İtalya',
  'Jamaica':'Jamaika','Japan':'Japonya','Jersey':'Jersey','Jordan':'Ürdün','Kazakhstan':'Kazakistan','Kenya':'Kenya',
  'Kiribati':'Kiribati','Kosovo':'Kosova','Kuwait':'Kuveyt','Kyrgyzstan':'Kırgızistan','Laos':'Laos','Latvia':'Letonya',
  'Lebanon':'Lübnan','Lesotho':'Lesotho','Liberia':'Liberya','Libya':'Libya','Liechtenstein':'Lihtenştayn',
  'Lithuania':'Litvanya','Luxembourg':'Lüksemburg','Macao':'Makao','Macedonia':'Kuzey Makedonya','Madagascar':'Madagaskar',
  'Malawi':'Malavi','Malaysia':'Malezya','Maldives':'Maldivler','Mali':'Mali','Malta':'Malta','Marshall Is.':'Marshall Adaları',
  'Mauritania':'Moritanya','Mauritius':'Mauritius','Mexico':'Meksika','Micronesia':'Mikronezya','Moldova':'Moldova',
  'Monaco':'Monako','Mongolia':'Moğolistan','Montenegro':'Karadağ','Montserrat':'Montserrat','Morocco':'Fas',
  'Mozambique':'Mozambik','Myanmar':'Myanmar','N. Cyprus':'Kuzey Kıbrıs','N. Mariana Is.':'Kuzey Mariana Adaları',
  'Namibia':'Namibya','Nauru':'Nauru','Nepal':'Nepal','Netherlands':'Hollanda','New Caledonia':'Yeni Kaledonya',
  'New Zealand':'Yeni Zelanda','Nicaragua':'Nikaragua','Niger':'Nijer','Nigeria':'Nijerya','Niue':'Niue',
  'Norfolk Island':'Norfolk Adası','North Korea':'Kuzey Kore','Norway':'Norveç','Oman':'Umman','Pakistan':'Pakistan',
  'Palau':'Palau','Palestine':'Filistin','Panama':'Panama','Papua New Guinea':'Papua Yeni Gine','Paraguay':'Paraguay',
  'Peru':'Peru','Philippines':'Filipinler','Pitcairn Is.':'Pitcairn Adaları','Poland':'Polonya','Portugal':'Portekiz',
  'Puerto Rico':'Porto Riko','Qatar':'Katar','Romania':'Romanya','Russia':'Rusya','Rwanda':'Ruanda',
  'S. Geo. and the Is.':'Güney Georgia ve Güney Sandwich Adaları','S. Sudan':'Güney Sudan','Saint Helena':'Saint Helena',
  'Saint Lucia':'Saint Lucia','Samoa':'Samoa','San Marino':'San Marino','Saudi Arabia':'Suudi Arabistan','Senegal':'Senegal',
  'Serbia':'Sırbistan','Seychelles':'Seyşeller','Siachen Glacier':'Siachen Buzulu','Sierra Leone':'Sierra Leone',
  'Singapore':'Singapur','Sint Maarten':'Sint Maarten','Slovakia':'Slovakya','Slovenia':'Slovenya',
  'Solomon Is.':'Solomon Adaları','Somalia':'Somali','Somaliland':'Somaliland','South Africa':'Güney Afrika',
  'South Korea':'Güney Kore','Spain':'İspanya','Sri Lanka':'Sri Lanka','St-Barthélemy':'Saint Barthélemy',
  'St-Martin':'Saint Martin','St. Kitts and Nevis':'Saint Kitts ve Nevis','St. Pierre and Miquelon':'Saint Pierre ve Miquelon',
  'St. Vin. and Gren.':'Saint Vincent ve Grenadinler','Sudan':'Sudan','Suriname':'Surinam','Sweden':'İsveç',
  'Switzerland':'İsviçre','Syria':'Suriye','São Tomé and Principe':'São Tomé ve Príncipe','Taiwan':'Tayvan',
  'Tajikistan':'Tacikistan','Tanzania':'Tanzanya','Thailand':'Tayland','Timor-Leste':'Doğu Timor','Togo':'Togo',
  'Tonga':'Tonga','Trinidad and Tobago':'Trinidad ve Tobago','Tunisia':'Tunus','Turkey':'Türkiye',
  'Turkmenistan':'Türkmenistan','Turks and Caicos Is.':'Turks ve Caicos Adaları','U.S. Virgin Is.':'ABD Virjin Adaları',
  'Uganda':'Uganda','Ukraine':'Ukrayna','United Arab Emirates':'Birleşik Arap Emirlikleri','United Kingdom':'Birleşik Krallık',
  'United States of America':'ABD','Uruguay':'Uruguay','Uzbekistan':'Özbekistan','Vanuatu':'Vanuatu','Vatican':'Vatikan',
  'Venezuela':'Venezuela','Vietnam':'Vietnam','W. Sahara':'Batı Sahra','Wallis and Futuna Is.':'Wallis ve Futuna',
  'Yemen':'Yemen','Zambia':'Zambiya','Zimbabwe':'Zimbabve','eSwatini':'Esvatini','Åland':'Åland Adaları'
};
const nameOf = f => TR[f.properties.name] || f.properties.name;
// Siyasi harita renkleri (okul küresi gibi); komşu ülkeler farklı renk alır.
const POLITICAL = ['#F6B8C8', '#FBE27E', '#AEE08F', '#F9C07D', '#C9B3EC', '#9FDCCB', '#F59E92'];

const $ = s => document.querySelector(s);
const bubble = $('#bubble');

// ---------------------------------------------------------------- dünya verisi
const world = await fetch('lib/countries-110m.json').then(r => r.json());
const countries = topojson.feature(world, world.objects.countries).features;
const neigh = topojson.neighbors(world.objects.countries.geometries);
const colorIdx = [];
countries.forEach((f, i) => {
  const used = new Set(neigh[i].map(j => colorIdx[j]).filter(v => v !== undefined));
  let c = (i * 3) % POLITICAL.length;
  for (let k = 0; k < POLITICAL.length && used.has(c); k++) c = (c + 1) % POLITICAL.length;
  colorIdx[i] = c;
});
countries.forEach((f, i) => { f.color = f.id === '010' ? '#F4F7F8' : POLITICAL[colorIdx[i]]; });
const turkey = countries.find(f => f.id === '792');
const [iller, komsular] = await Promise.all(['lib/tr-iller.json', 'lib/komsular.json'].map(u => fetch(u).then(r => r.json()).then(j => j.features)));   // 81 il (1:10m) ve masa haritasındaki komşular (1:50m), Natural Earth

// ---------------------------------------------------------------- dokular (tuvalde çizilir)
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.userData = { canvas: c, ctx };
  return t;
}

const globeTex = canvasTex(2048, 1024, (ctx, w, h) => {
  const proj = d3.geoEquirectangular().scale(w / (2 * Math.PI)).translate([w / 2, h / 2]);
  const path = d3.geoPath(proj, ctx);
  const sea = ctx.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, '#2F6FD3'); sea.addColorStop(.5, '#3B82E6'); sea.addColorStop(1, '#2F6FD3');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); path(d3.geoGraticule10()); ctx.stroke();
  for (const f of countries) { ctx.beginPath(); path(f); ctx.fillStyle = f.color; ctx.fill(); }
  ctx.strokeStyle = 'rgba(70,60,60,.55)'; ctx.lineWidth = 1.1;
  ctx.beginPath(); path(topojson.mesh(world, world.objects.countries, (a, b) => a !== b)); ctx.stroke();
  ctx.strokeStyle = '#1B2A44'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = 'italic 600 22px Georgia,serif'; ctx.textAlign = 'center';
  [['Atlas Okyanusu', -35, 15], ['Hint Okyanusu', 78, -25], ['Büyük Okyanus', -150, 5], ['Büyük Okyanus', 165, -10]]
    .forEach(([t, lo, la]) => { const p = proj([lo, la]); ctx.fillText(t, p[0], p[1]); });
});

const mapTex = canvasTex(1024, 724, (ctx, w, h) => {
  ctx.fillStyle = '#F3EAD3'; ctx.fillRect(0, 0, w, h);
  const m = 28, iw = w - 2 * m, ih = h - 2 * m;
  ctx.save(); ctx.beginPath(); ctx.rect(m, m, iw, ih); ctx.clip();
  ctx.fillStyle = '#BFDCE9'; ctx.fillRect(m, m, iw, ih);
  const proj = d3.geoMercator().fitExtent([[m + 70, m + 110], [w - m - 70, h - m - 110]], turkey);
  const path = d3.geoPath(proj, ctx);
  ctx.strokeStyle = 'rgba(40,80,100,.18)'; ctx.lineWidth = 1; ctx.beginPath(); path(d3.geoGraticule().step([2, 2])()); ctx.stroke();
  const tint = new Map(countries.map(f => [f.id, d3.interpolateRgb(f.color, '#EDE4CC')(.55)]));
  for (const f of komsular) {
    ctx.beginPath(); path(f);
    ctx.fillStyle = tint.get(f.id) || '#EDE4CC'; ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Türkiye illerden oluşur: dış hat illerin gerçek sınırıdır (kalın beyaz çizginin dış yarısı kalır)
  const tr = () => { ctx.beginPath(); for (const f of iller) path(f); };
  tr(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
  tr(); ctx.fillStyle = '#F2C25B'; ctx.fill();
  // il sınırları: ince düz çizgi, ayrı tuvalde; dış hatta değen kısım silinir, dış hat temiz kalır
  const dc = document.createElement('canvas'); dc.width = w; dc.height = h;
  const dx = dc.getContext('2d'), dpath = d3.geoPath(proj, dx);
  dx.beginPath(); for (const f of iller) dpath(f);
  dx.strokeStyle = 'rgba(140,95,30,.5)'; dx.lineWidth = 1; dx.lineJoin = 'round'; dx.stroke();
  dx.globalCompositeOperation = 'destination-out';
  for (const [ox, oy] of [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5], [1.8, 1.8], [-1.8, 1.8], [1.8, -1.8], [-1.8, -1.8]]) {
    dx.setTransform(1, 0, 0, 1, ox, oy);
    dx.beginPath(); dx.rect(-10, -10, w + 20, h + 20); for (const f of iller) dpath(f); dx.fill('evenodd');
  }
  ctx.drawImage(dc, 0, 0);
  const iz = proj(IZMIR);
  ctx.fillStyle = '#D9480F'; ctx.beginPath(); ctx.arc(iz[0], iz[1], 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#1B2A2C'; ctx.font = '700 26px system-ui,sans-serif'; ctx.fillText('İzmir', iz[0] + 14, iz[1] + 9);
  ctx.restore();
  ctx.strokeStyle = '#7A6A4A'; ctx.lineWidth = 3; ctx.strokeRect(m, m, iw, ih);
  ctx.fillStyle = '#3A3226'; ctx.font = '700 40px Georgia,serif'; ctx.fillText('TÜRKİYE', m + 22, h - m - 24);
});

const compassTex = canvasTex(512, 512, (ctx, w) => {
  const c = w / 2;
  ctx.fillStyle = '#FBF6EA'; ctx.beginPath(); ctx.arc(c, c, c, 0, 7); ctx.fill();
  ctx.strokeStyle = '#3A3226';
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * Math.PI * 2, r1 = i % 9 === 0 ? c - 52 : c - 34;
    ctx.lineWidth = i % 9 === 0 ? 4 : 2;
    ctx.beginPath(); ctx.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); ctx.lineTo(c + Math.sin(a) * (c - 14), c - Math.cos(a) * (c - 14)); ctx.stroke();
  }
  ctx.fillStyle = '#3A3226'; ctx.font = '700 64px Georgia,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [['K', 0], ['D', 90], ['G', 180], ['B', 270]].forEach(([t, d]) => {
    const a = d * Math.PI / 180; ctx.fillStyle = t === 'K' ? '#C0392B' : '#3A3226';
    ctx.fillText(t, c + Math.sin(a) * (c - 105), c - Math.cos(a) * (c - 105));
  });
});

// Ekran: solda kod yazılıyor, sağda sitenin önizlemesi beliriyor.
const CODE = [
  ['<!-- bakircaycbs.com -->', '#7F8C8D'],
  ['<header class="site">', '#E06C75'],
  ['  <img src="logo.png" alt="CBS">', '#E5C07B'],
  ['  <h1>Bakırçay CBS</h1>', '#E5C07B'],
  ['</header>', '#E06C75'],
  ['<section id="haritalar">', '#E06C75'],
  ['  <canvas id="kure"></canvas>', '#E5C07B'],
  ['</section>', '#E06C75'],
  ['', '#fff'],
  ['const kure = new Kure("#kure");', '#61AFEF'],
  ['kure.eksenEgimi(23.5);', '#61AFEF'],
  ['kure.projeksiyon("ortografik");', '#61AFEF'],
  ['kure.isaretle("İzmir", [27.14, 38.42]);', '#98C379'],
  ['kure.dondur();', '#61AFEF'],
  ['// yapım aşamasında…', '#7F8C8D'],
];
const TOTAL = CODE.reduce((s, l) => s + l[0].length + 1, 0);
const screenTex = canvasTex(1024, 620, () => {});
let typed = 0, typeSpeed = 22;
// ekran masadan atılınca: bağlantı koptu görüntüsü (fişi çekilmiş kablo, karıncalanma), masaya dönene kadar
function drawNoSignal(ctx, w, h, t) {
  ctx.fillStyle = '#0A0E11'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(200,225,230,${Math.random() * .09})`; ctx.fillRect(Math.random() * w, Math.random() * h, 4, 3); }
  const cy = 250, gap = 34 + Math.sin(t * 3) * 8, cx = w / 2;
  ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#4FD1DB'; ctx.fillStyle = '#4FD1DB';
  // fiş (sol) ve priz (sağ), aralarında boşluk
  ctx.beginPath(); ctx.moveTo(150, cy + 40); ctx.bezierCurveTo(260, cy + 40, 260, cy, cx - gap - 100, cy); ctx.stroke();
  ctx.fillRect(cx - gap - 100, cy - 36, 64, 72);
  ctx.fillRect(cx - gap - 36, cy - 22, 30, 10); ctx.fillRect(cx - gap - 36, cy + 12, 30, 10);
  ctx.fillRect(cx + gap, cy - 36, 64, 72);
  ctx.beginPath(); ctx.moveTo(cx + gap + 64, cy); ctx.bezierCurveTo(cx + 260, cy, cx + 250, cy - 40, w - 150, cy - 40); ctx.stroke();
  ctx.fillStyle = '#0A0E11'; ctx.fillRect(cx + gap + 8, cy - 20, 14, 8); ctx.fillRect(cx + gap + 8, cy + 12, 14, 8);
  // kıvılcım çizgileri
  ctx.strokeStyle = '#F2C25B'; ctx.lineWidth = 6;
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.beginPath(); ctx.moveTo(cx + a * 14, cy + b * 52); ctx.lineTo(cx + a * 30, cy + b * 74); ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.fillStyle = '#EAF4F4'; ctx.font = '800 50px system-ui,sans-serif'; ctx.fillText('Bağlantı koptu', cx, 400);
  ctx.fillStyle = '#9AA4AE'; ctx.font = '500 26px system-ui,sans-serif'; ctx.fillText('Sinyal aranıyor' + '.'.repeat(1 + Math.floor(t * 2) % 3), cx, 448);
  ctx.textAlign = 'left';
}
function drawScreen(t) {
  const { ctx } = screenTex.userData, w = 1024, h = 620, split = 560;
  if (screenAway()) { drawNoSignal(ctx, w, h, t); screenTex.needsUpdate = true; return; }
  ctx.fillStyle = '#1E2227'; ctx.fillRect(0, 0, split, h);
  ctx.fillStyle = '#16191D'; ctx.fillRect(0, 0, split, 40);
  ['#FF5F56', '#FFBD2E', '#27C93F'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(24 + i * 22, 20, 7, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#9AA4AE'; ctx.font = '600 17px ui-monospace,Consolas,monospace'; ctx.fillText('index.html', 100, 26);
  let left = typed, y = 78, lastX = 30, lastY = 78;
  ctx.font = '19px ui-monospace,Consolas,monospace';
  CODE.forEach(([txt, col], i) => {
    if (left <= 0) return;
    const s = txt.slice(0, Math.max(0, left)); left -= txt.length + 1;
    ctx.fillStyle = '#4B5563'; ctx.fillText(String(i + 1).padStart(2, ' '), 12, y);
    ctx.fillStyle = col; ctx.fillText(s, 50, y);
    lastX = 50 + ctx.measureText(s).width; lastY = y; y += 34;
  });
  if (Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = '#4FD1DB'; ctx.fillRect(lastX + 2, lastY - 18, 10, 22); }
  // önizleme
  const p = Math.min(1, typed / TOTAL);
  ctx.fillStyle = '#F4F7F7'; ctx.fillRect(split, 0, w - split, h);
  ctx.fillStyle = '#E1E8E9'; ctx.fillRect(split, 0, w - split, 40);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(split + 60, 10, w - split - 80, 20);
  ctx.fillStyle = '#55696C'; ctx.font = '15px system-ui,sans-serif'; ctx.fillText('bakircaycbs.com', split + 70, 25);
  if (p > .15) { ctx.fillStyle = '#0F3D42'; ctx.fillRect(split, 40, w - split, 56);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(split + 34, 68, 17, 0, 7); ctx.fill();
    ctx.font = '700 20px system-ui,sans-serif'; ctx.fillText('Bakırçay CBS', split + 62, 75); }
  if (p > .45) {
    const cx = split + (w - split) / 2, cy = 290, r = 120 * Math.min(1, (p - .45) / .25);
    ctx.fillStyle = '#3B82E6'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
    const pr = d3.geoOrthographic().scale(r).translate([cx, cy]).rotate([-30 + t * 20, -25]);
    const pa = d3.geoPath(pr, ctx);
    for (const f of countries) { ctx.beginPath(); pa(f); ctx.fillStyle = f.color; ctx.fill(); }
    ctx.restore();
  }
  if (p > .9) { ctx.fillStyle = '#0F2224'; ctx.font = '700 26px system-ui,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Yapım aşamasında', split + (w - split) / 2, 470); ctx.textAlign = 'left';
    ctx.fillStyle = '#1F7F86'; ctx.fillRect(split + 150, 500, w - split - 300, 40);
    ctx.fillStyle = '#fff'; ctx.font = '700 17px system-ui,sans-serif'; ctx.fillText('Topluluğa katıl', split + 175, 526); }
  screenTex.needsUpdate = true;
}

// ---------------------------------------------------------------- sahne
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
// telefon/tablet: dokunmatik ya da dar ekran → fizik, gölge ve çözünürlük daha hafif
const LOW = matchMedia('(pointer: coarse)').matches || innerWidth < 720;
// telefonlar da en fazla 2 katla başlar (büyük, yoğun ekranlarda harfler keskin); kare hızı düşerse döngü kademeli azaltır
const quality = { pr: Math.min(devicePixelRatio, 2), slow: 0, n: 0 };
renderer.setPixelRatio(quality.pr);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
const LOOK = new THREE.Vector3(-0.05, 0.78, 0.1);

scene.add(new THREE.HemisphereLight(0xE4F6FF, 0x22474C, 1.1));
const sun = new THREE.DirectionalLight(0xFFF0DD, 2.4);
sun.position.set(2.5, 5, 3); sun.castShadow = true;
sun.shadow.mapSize.setScalar(LOW ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 1, far: 12 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
scene.add(sun);
const rim = new THREE.DirectionalLight(0x7FE3EC, 1.2); rim.position.set(-3, 2.5, -3); scene.add(rim);

const mat = (color, roughness = .7, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
function mesh(geo, material, parent, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, material); m.position.set(...pos); m.rotation.set(...rot);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
const rbox = (w, h, d, r = .012) => new RoundedBoxGeometry(w, h, d, 3, r);

// Zemin yok: masa uzayda süzülür.

// Etkileşimli eşyalar: her biri kendi grubunda, havalanma durumu ayrı tutulur.
// Seçenekler: push (imleçten kaçar), tilt (havada eğilir), lift (yükselme çarpanı)
const items = {};
const pickables = [];
function item(name, parent, x, y, z, opt = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  items[name] = { name, group: g, baseY: y, y: 0, v: 0, rx: 0, rz: 0, vrx: 0, vrz: 0, ox: 0, oz: 0, s: 1, phase: Math.random() * 6.28,
    ax: Math.random() - .5, az: Math.random() - .5, wx: x, wz: z, push: true, tilt: 1, lift: 1, ...opt };
  return g;
}
function tag(group, name) { group.traverse(o => { if (o.isMesh) { o.userData.item = name; pickables.push(o); } }); }

// Masa (masa da havalanır; üstündekiler onunla birlikte yükselir)
const desk = item('desk', scene, 0, 0, 0, { push: false });
const wood = mat('#C8915B', .55);
mesh(rbox(2.2, .06, 1.05, .02), wood, desk, [0, DESK_Y - .03, 0]);
const legM = mat('#2A3236', .5, .3);
[[-1.03, -.45], [1.03, -.45], [-1.03, .45]].forEach(([x, z]) => mesh(rbox(.05, .72, .05, .01), legM, desk, [x, .36, z]));
// Çekmeceli dolap: gövde + öne kayan üç çekmece (kapalıyken kutular gövdenin içinde gizli kalır)
const cabM = mat('#E9E4DA', .6), trayM = mat('#D8D0C1', .8);
mesh(rbox(.46, .66, .95, .015), cabM, desk, [.8, .36, -.005]);
const TRAY_Y = -.074;                      // çekmece tabanının üst yüzü (çekmecenin kendi uzayında)
const drawers = [.575, .36, .145].map((y, i) => {
  const g = new THREE.Group(); g.position.set(.8, y, .47); desk.add(g);
  mesh(rbox(.44, .195, .022, .008), cabM, g, [0, 0, .011]);
  mesh(rbox(.02, .02, .17, .008), legM, g, [0, 0, .032], [0, Math.PI / 2, 0]);
  // kutu açılma mesafesi kadar derin: tam açıkken arkası, ön yüz kadar yüksek, tam bir duvardır
  mesh(new THREE.BoxGeometry(.4, .012, .35), trayM, g, [0, -.08, -.175]);
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(.012, .1775, .35), trayM, g, [s * .194, .00875, -.175]));   // dört kenar da aynı yükseklikte duvar
  mesh(rbox(.4, .195, .016, .006), cabM, g, [0, 0, -.342]);
  tag(g, 'drawer' + i);
  return { g, open: 0, target: 0, v: 0 };
});
const DRAWER_OUT = .36;
const DESK_HX = 1.1, DESK_HZ = .525;

// Monitör ve ekran
const mon = item('screen', desk, -.3, DESK_Y, -.3);
mon.rotation.y = .16;
const dark = mat('#1C2125', .4, .2);
mesh(rbox(.24, .014, .17, .006), dark, mon, [0, .007, 0]);
mesh(rbox(.045, .3, .03, .008), dark, mon, [0, .16, -.03]);
const bezel = mesh(rbox(.9, .55, .035, .015), dark, mon, [0, .45, 0], [-.06, 0, 0]);
const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(.86, .51), screenMat); screen.position.z = .0185; bezel.add(screen);
tag(mon, 'screen');

// Klavye (ayrı)
const kb = item('keyboard', desk, -.44, DESK_Y, .25);
kb.rotation.y = .06;
mesh(rbox(.44, .022, .15, .008), mat('#E8ECEE', .5), kb, [0, .011, 0]);
const keys = new THREE.InstancedMesh(rbox(.026, .012, .026, .004), mat('#FFFFFF', .45), 52);
keys.castShadow = true; let k = 0; const dm = new THREE.Object3D();
for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) { dm.position.set(-.198 + c * .033, .027, -.05 + r * .033); dm.updateMatrix(); keys.setMatrixAt(k++, dm.matrix); }
kb.add(keys);
tag(kb, 'keyboard');

// Mouse pad: sürüklenebilir, masa kenarından taşan kısmı kenarda kıvrılıp sarkar.
const PAD_W = .27, PAD_D = .22;
const SHEET_OUT = .14;   // kâğıt merkezi masa kenarını bu kadar geçebilir; kenarın dışında bırakılırsa masadan düşer
const padTex = canvasTex(512, 418, (ctx, w, h) => {
  // yalnızca kürenin okyanus mavisi ve beyaz ızgarası; ızgara pedin her yerini kaplar
  const sea = ctx.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, '#2F6FD3'); sea.addColorStop(.5, '#3B82E6'); sea.addColorStop(1, '#2F6FD3');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, w, h);
  const proj = d3.geoEquirectangular().fitExtent([[24, 40], [w - 24, h - 60]], { type: 'Sphere' });
  const [x0, y0] = proj([0, 0]), [x1] = proj([10, 0]), st = x1 - x0;
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.2; ctx.beginPath();
  for (let x = x0 % st; x <= w; x += st) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
  for (let y = y0 % st; y <= h; y += st) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();
});
const padGeo = new THREE.PlaneGeometry(PAD_W, PAD_D, 30, 24); padGeo.rotateX(-Math.PI / 2);
const pad = item('pad', desk, -.02, DESK_Y + .003, .27, { push: false, tilt: 0, lift: .35 });
mesh(padGeo, mat('#FFFFFF', .85, 0, { map: padTex }), pad).castShadow = true;
mesh(padGeo, mat('#151A1C', .95, 0, { side: THREE.BackSide }), pad, [0, -.002, 0]);
tag(pad, 'pad');
// Mouse: pedden bağımsız, ayrı tutulup taşınır. Pedin üstündeyse ped kalınlığı kadar yukarıda durur.
const ms = item('mouse', desk, .01, DESK_Y, .28, { push: false, tilt: 0, lift: .35 });
const mouseG = new THREE.Group(); ms.add(mouseG);
const mouseBody = mesh(new THREE.SphereGeometry(.032, 32, 20), mat('#F4F6F7', .35), mouseG, [0, .012, 0]); mouseBody.scale.set(1, .48, 1.55);
mesh(new THREE.CylinderGeometry(.006, .006, .008, 12), mat('#2A3236', .4), mouseG, [0, .026, -.022], [0, 0, Math.PI / 2]);
tag(ms, 'mouse');
// Sürüklenen eşyaların gitmek istediği yer (bırakınca da oraya kayarak varır) ve masada kalabilecekleri sınır
const goals = {
  pad: { x: items.pad.wx, z: items.pad.wz, vx: 0, vz: 0, hx: DESK_HX + SHEET_OUT, hz: DESK_HZ + SHEET_OUT },
  mouse: { x: items.mouse.wx, z: items.mouse.wz, vx: 0, vz: 0, hx: DESK_HX - .04, hz: DESK_HZ - .06 },
};
function mouseOnPad() {
  const p = items.pad, m = items.mouse;
  return p.mode !== 'drawer' && Math.abs(m.wx - p.wx) < PAD_W / 2 && Math.abs(m.wz - p.wz) < PAD_D / 2;
}

// Kâğıtlar (ped, harita, not): her köşesi masa kenarını geçince yuvarlanarak aşağı sarkar (yarıçap r, sonra düşey iner).
// Kâğıt dönükse kenar hesabı masanın uzayında yapılır. Masadan atılınca (bendK → 0) düzleşip uzayda süzülür.
function bendAxis(c, half, r) {
  const s = Math.abs(c) - half; if (s <= 0) return [c, 0];
  const sg = Math.sign(c), arc = r * Math.PI / 2;
  if (s < arc) return [sg * (half + r * Math.sin(s / r)), -r * (1 - Math.cos(s / r))];
  return [sg * (half + r), -r - (s - arc)];
}
const sheets = [];
function sheet(it, geo, r) {
  const base = geo.attributes.position.array.slice(); let hw = 0, hd = 0;
  for (let i = 0; i < base.length; i += 3) { hw = Math.max(hw, Math.abs(base[i])); hd = Math.max(hd, Math.abs(base[i + 2])); }
  sheets.push({ it, geo, r, base, key: '' }); Object.assign(it, { bendK: 1, sheetR: r, hw, hd });
}
function updateSheets() {
  for (const sh of sheets) {
    const { it, geo, base, r } = sh, g = it.group, k = it.bendK, cx = g.position.x, cz = g.position.z, ry = g.rotation.y;
    const key = `${cx.toFixed(4)},${cz.toFixed(4)},${ry.toFixed(4)},${k.toFixed(3)}`;
    if (key === sh.key) continue;   // yeri değişmediyse yeniden bükmeye gerek yok
    sh.key = key;
    const c = Math.cos(ry), s = Math.sin(ry), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2];
      if (k <= 0) { pos.setXYZ(i, x, 0, z); continue; }
      const [nx, yx] = bendAxis(cx + x * c + z * s, DESK_HX, r), [nz, yz] = bendAxis(cz - x * s + z * c, DESK_HZ, r);
      const y = Math.min(yx, yz) + (yx < 0 && yz < 0 ? Math.max(yx, yz) : 0), dx = nx - cx, dz = nz - cz;
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      pos.setXYZ(i, x + (lx - x) * k, y * k, z + (lz - z) * k);
    }
    pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  }
}
sheet(items.pad, padGeo, .035);

// Dünya küresi (okul küresi: siyah ayak, yarım meridyen halkası, 23,5° eğik eksen)
const gl = item('globe', desk, .66, DESK_Y, -.2);
const black = mat('#141618', .35, .4);
mesh(new THREE.CylinderGeometry(.1, .115, .028, 48), black, gl, [0, .014, 0]);
mesh(new THREE.CylinderGeometry(.018, .05, .12, 32), black, gl, [0, .088, 0]);
const TILT = 0.41, R = .15;
const pedTop = new THREE.Vector3(0, .148, 0);
const tiltG = new THREE.Group(); tiltG.position.set(pedTop.x - Math.sin(TILT) * (R + .02), pedTop.y + Math.cos(TILT) * (R + .02), 0);
tiltG.rotation.z = TILT; gl.add(tiltG);
mesh(new THREE.TorusGeometry(R + .02, .007, 10, 64, Math.PI), black, tiltG, [0, 0, 0], [0, 0, -Math.PI / 2]);
mesh(new THREE.CylinderGeometry(.005, .005, 2 * R + .05, 8), mat('#8C8F93', .3, .9), tiltG);
const spinner = new THREE.Group(); spinner.name = 'spinner'; tiltG.add(spinner); spinner.rotation.y = -1.5;
mesh(new THREE.SphereGeometry(R, 64, 48), mat('#FFFFFF', .32, 0, { map: globeTex }), spinner);
tag(gl, 'globe');

// Kağıt Türkiye haritası (mouse pedinden ayrı, sağda)
const mp = item('map', desk, .4, DESK_Y, .12, { tilt: .15 });   // az eğilir: üstündekilerle iç içe girmesin
mp.rotation.y = -.2;
const mapGeo = new THREE.PlaneGeometry(.4, .28, 26, 18); mapGeo.rotateX(-Math.PI / 2);
mesh(mapGeo, mat('#FFFFFF', .85, 0, { map: mapTex }), mp, [0, .003, 0]);
mesh(mapGeo, mat('#E6DCC4', .9, 0, { side: THREE.BackSide }), mp, [0, .0022, 0]);
tag(mp, 'map');
sheet(items.map, mapGeo, .014);

// "Biz kimiz?" notu: masanın sağ önünde, haritanın yanında bir kâğıt; tıklanınca topluluğu tanıtır
const noteTex = canvasTex(560, 720, (ctx, w, h) => {
  ctx.fillStyle = '#FBF7EC'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(31,127,134,.2)'; ctx.lineWidth = 3;                      // defter çizgileri
  for (let y = 120; y < h - 30; y += 64) { ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(w - 30, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(208,83,63,.4)'; ctx.beginPath(); ctx.moveTo(62, 0); ctx.lineTo(62, h); ctx.stroke();   // kenar çizgisi
  ctx.fillStyle = '#12383C'; ctx.textAlign = 'center';
  ctx.font = '900 150px system-ui, "Segoe UI", Roboto, Arial, sans-serif'; ctx.fillText('Biz', w / 2 + 14, 250);
  ctx.font = '900 128px system-ui, "Segoe UI", Roboto, Arial, sans-serif'; ctx.fillText('kimiz?', w / 2 + 14, 400);
  // "tıkla" ve sağında fare imleci (klasik ok imleç: siyah gövde, beyaz kenar)
  ctx.font = '800 84px system-ui, "Segoe UI", Roboto, Arial, sans-serif'; const tw = ctx.measureText('tıkla').width, cw = 64, gap = 24, nx = 16, ny = -24;   // imleç yazının biraz sağ üstünde
  const x0 = w / 2 + 14 - (tw + gap + cw) / 2;
  ctx.textAlign = 'left'; ctx.fillStyle = '#D0533F'; ctx.fillText('tıkla', x0, 610);
  const P = [[0, 0], [0, 17], [4, 13], [7, 20], [9.4, 19], [6.4, 12.2], [12, 12.2]], k = 5.3, cx = x0 + tw + gap + nx, cy = 548 + ny;
  ctx.beginPath(); P.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](cx + px * k, cy + py * k)); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
  ctx.fillStyle = '#12383C'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#12383C'; ctx.stroke();
});
const nt = item('note', desk, .85, DESK_Y, .29, { tilt: .15 });
nt.rotation.y = .45;   // yazı kameradan düz okunsun
const noteGeo = new THREE.PlaneGeometry(.19, .245, 14, 18); noteGeo.rotateX(-Math.PI / 2);
mesh(noteGeo, mat('#FFFFFF', .9, 0, { map: noteTex }), nt, [0, .003, 0]);
mesh(noteGeo, mat('#EDE7D8', .95, 0, { side: THREE.BackSide }), nt, [0, .0022, 0]);
tag(nt, 'note');
sheet(items.note, noteGeo, .014);

// Pusula: üst çekmecede başlar. Gövdesinden tutulup taşınır, kuzeydeki tutamaktan tutulup çevrilir;
// iğne hep kuzeyi (−z) gösterir. Masanın ya da açık çekmecenin dışına bırakılırsa uzayda süzülüp kaybolur.
const cp = item('compass', desk, .82, DESK_Y, .33, { push: false, tilt: .4, off: true });
const brass = mat('#C9A24A', .32, .85);
mesh(new THREE.CylinderGeometry(.075, .078, .03, 48), brass, cp, [0, .015, 0]);
mesh(new THREE.TorusGeometry(.072, .006, 8, 48), brass, cp, [0, .031, 0], [Math.PI / 2, 0, 0]);
mesh(new THREE.CircleGeometry(.066, 48), mat('#FFFFFF', .6, 0, { map: compassTex }), cp, [0, .0305, 0], [-Math.PI / 2, 0, 0]);
const knob = mesh(new THREE.SphereGeometry(.016, 16, 12), brass, cp, [0, .02, -.086]);   // kuzeydeki tutamak
const needle = new THREE.Group(); needle.position.y = .037; cp.add(needle);
const nN = mesh(new THREE.ConeGeometry(.011, .055, 4), mat('#C0392B', .4), needle, [0, 0, -.0275], [-Math.PI / 2, 0, 0]); nN.scale.z = .35;
const nS = mesh(new THREE.ConeGeometry(.011, .055, 4), mat('#F4F1EA', .4), needle, [0, 0, .0275], [Math.PI / 2, 0, 0]); nS.scale.z = .35;
mesh(new THREE.CylinderGeometry(.006, .006, .008, 16), brass, needle);
tag(cp, 'compass');
knob.userData.part = 'handle';
// başlangıçta üst çekmecenin içinde, ön tarafa yakın
drawers[0].g.add(cp); cp.position.set(.04, TRAY_Y, -.13); cp.rotation.y = .3;
let cpDrawer = 0;                           // pusula hangi çekmecede (0 üst, 1 orta, 2 alt)
const DRAWER_NAMES = ['üst', 'orta', 'alt'];
let cpState = 'drawer';                    // drawer | desk | held | falling | lost | homing
const carry = { target: new THREE.Vector3(), v: new THREE.Vector3(), prev: new THREE.Vector3() };
const fall = { vy: 0, ty: 0, dest: 'desk' };
const lost = { v: new THREE.Vector3(), t: 0 };
const homing = { t: 0, p0: new THREE.Vector3(), q0: new THREE.Quaternion() };
const CP_HOME = new THREE.Vector3(.6, DESK_Y + .06, .38), CP_HOME_Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, .3, 0));   // uzaydan dönünce indiği yer

// Kupa
const mg = item('mug', desk, .0, DESK_Y, .095);   // mouse pad ile ekran arasında
const mugM = mat('#1F7F86', .35);
mesh(new THREE.CylinderGeometry(.045, .042, .1, 36, 1, true), mugM, mg, [0, .05, 0]).material.side = THREE.DoubleSide;
mesh(new THREE.CircleGeometry(.042, 32), mugM, mg, [0, .002, 0], [-Math.PI / 2, 0, 0]);
mesh(new THREE.CircleGeometry(.043, 32), mat('#1A0E07', .92), mg, [0, .085, 0], [-Math.PI / 2, 0, 0]);
mesh(new THREE.TorusGeometry(.028, .008, 10, 24, Math.PI * 1.2), mugM, mg, [.045, .052, 0], [0, 0, -Math.PI * .6]);
tag(mg, 'mug');

// Atlas kitabı (arka sol köşe): tek, kalın bir atlas
const bk = item('books', desk, -.93, DESK_Y, -.3);
{ const b = mesh(rbox(.26, .06, .19, .006), mat('#2F5D8A', .7), bk, [0, .03, 0], [0, .02, 0]);
  mesh(new THREE.BoxGeometry(.25, .046, .185), mat('#F3EAD3', .8), b, [.008, 0, 0]); }
tag(bk, 'books');

// Masa lambası (ön sol köşe; ekranın önünden klavyeye bakar)
const lp = item('lamp', desk, -.98, DESK_Y, .14);
const lampM = mat('#E2A93B', .45, .2);
mesh(new THREE.CylinderGeometry(.075, .085, .022, 36), lampM, lp, [0, .011, 0]);
lp.rotation.y = -.12;
const arm1 = new THREE.Group(); arm1.position.y = .02; arm1.rotation.z = -.22; lp.add(arm1);
mesh(new THREE.CylinderGeometry(.01, .01, .46, 12), lampM, arm1, [0, .23, 0]);
const arm2 = new THREE.Group(); arm2.position.y = .46; arm2.rotation.z = -1.8; arm1.add(arm2);
mesh(new THREE.SphereGeometry(.018, 16, 12), lampM, arm2);
mesh(new THREE.CylinderGeometry(.009, .009, .3, 12), lampM, arm2, [0, .15, 0]);
const head = new THREE.Group(); head.position.y = .3; head.rotation.z = 1.7; arm2.add(head);
mesh(new THREE.ConeGeometry(.07, .11, 32, 1, true), lampM, head, [0, -.03, 0]).material.side = THREE.DoubleSide;
const bulb = new THREE.Mesh(new THREE.SphereGeometry(.03, 16, 12), new THREE.MeshBasicMaterial({ color: '#FFF4D6' }));
bulb.position.y = -.07; head.add(bulb);
const lampLight = new THREE.SpotLight(0xFFD9A0, 0, 2.5, .8, .6, 1.2); lampLight.position.y = -.07; head.add(lampLight);
lampLight.target.position.set(-.45, DESK_Y, .25); desk.add(lampLight.target);   // lamba taşınınca ışığı da önüne düşer
let lampOn = true;
tag(lp, 'lamp');

// ---------------------------------------------------------------- sandalye ve tasarımcı
const gc = item('girl', scene, -.38, 0, .68, { push: false, tilt: .25 });   // az eğilir: dizler masanın altına değmesin
gc.rotation.y = .08;
const chairM = mat('#24383B', .6, .1);
mesh(rbox(.42, .05, .4, .015), chairM, gc, [0, .5, 0]);
mesh(rbox(.42, .42, .05, .015), chairM, gc, [0, .8, .22], [-.08, 0, 0]);
mesh(new THREE.CylinderGeometry(.022, .022, .42, 12), mat('#8C8F93', .3, .8), gc, [0, .27, 0]);
for (let i = 0; i < 5; i++) {
  const a = i / 5 * Math.PI * 2;
  mesh(rbox(.24, .02, .03, .008), chairM, gc, [Math.sin(a) * .12, .05, Math.cos(a) * .12], [0, a + Math.PI / 2, 0]);
  mesh(new THREE.SphereGeometry(.018, 10, 8), dark, gc, [Math.sin(a) * .23, .02, Math.cos(a) * .23]);
}

// İki nokta arasına sivrilen bir uzuv (ekleme yerleri küreyle yumuşatılır)
function limb(parent, a, b, r1, r2, m) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const c = mesh(new THREE.CylinderGeometry(r2, r1, A.distanceTo(B), 24, 1, true), m, parent);
  c.position.copy(A).add(B).multiplyScalar(.5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  mesh(new THREE.SphereGeometry(r1, 24, 16), m, parent, a);
  mesh(new THREE.SphereGeometry(r2, 24, 16), m, parent, b);
}
// Stilize karakter: Ayşe. Koyu küt saç ve mavi saç bandı, esmer ten, yeşil tişört (beyaz yaka), gri kemer, mavi şort, açık renk spor ayakkabı
const skin = new THREE.MeshPhysicalMaterial({ color: '#E38A4C', roughness: .55, sheen: .5, sheenColor: new THREE.Color('#F7B07A'), sheenRoughness: .8 });
const hairM = new THREE.MeshPhysicalMaterial({ color: '#2F2C31', roughness: .45, sheen: 1, sheenColor: new THREE.Color('#77727E'), sheenRoughness: .4, clearcoat: .2, clearcoatRoughness: .5 });
const cloth = (c, r = .88) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, sheen: .7, sheenColor: new THREE.Color('#FFFFFF'), sheenRoughness: .8 });
const shirtM = cloth('#2BB673'), shortsM = cloth('#6F7CE3'), collarM = cloth('#EEF3EF', .7), beltM = cloth('#4A4D55', .6);
const shoeM = cloth('#CDD9E6', .7), soleM = cloth('#F6F8FA', .6), bandM = cloth('#5EA9DF', .55);

const girl = new THREE.Group(); girl.position.y = .525; gc.add(girl);
// kalça ve bacaklar (oturur): şort, çıplak diz ve baldır, spor ayakkabı
const knees = [];
const pelvis = mesh(new THREE.SphereGeometry(.14, 32, 20), shortsM, girl, [0, .075, 0]); pelvis.scale.set(1, .55, .85);
[-1, 1].forEach(s => {
  limb(girl, [s * .075, .075, -.02], [s * .081, .08, -.2], .07, .062, shortsM);                    // şort paçası
  mesh(new THREE.TorusGeometry(.061, .007, 8, 28), shortsM, girl, [s * .081, .08, -.2]);
  limb(girl, [s * .081, .08, -.2], [s * .085, .085, -.36], .052, .047, skin);                      // diz üstü
  // dizden aşağısı ayrı bir grupta: sandalye hızlanıp yavaşlayınca bacaklar dizden hafifçe sallanır
  const kn = new THREE.Group(); kn.position.set(s * .085, .085, -.36); girl.add(kn); knees.push(kn);
  limb(kn, [0, 0, 0], [s * .003, -.465, -.03], .046, .036, skin);                                       // baldır
  const sh = mesh(new THREE.SphereGeometry(.06, 28, 18), shoeM, kn, [s * .003, -.5, -.07]); sh.scale.set(.82, .62, 1.45);
  const so = mesh(new THREE.CylinderGeometry(.05, .05, .016, 24), soleM, kn, [s * .003, -.533, -.075]); so.scale.set(1, 1, 1.75);
  mesh(new THREE.TorusGeometry(.036, .008, 8, 24), soleM, kn, [s * .003, -.47, -.04], [Math.PI / 2 - .15, 0, 0]);   // ayakkabı ağzı
});
// gövde: yeşil tişört, beyaz bisiklet yaka, belde gri kemer
const torso = new THREE.Group(); torso.position.y = .1; torso.rotation.x = -.1; girl.add(torso);
const prof = [[0, 0], [.125, .01], [.134, .07], [.116, .16], [.124, .24], [.142, .3], [.136, .345], [.095, .385], [.045, .405], [0, .41]]
  .map(([r, y]) => new THREE.Vector2(r, y));
mesh(new THREE.LatheGeometry(prof, 48), shirtM, torso).scale.z = .74;
mesh(new THREE.TorusGeometry(.05, .012, 10, 32), collarM, torso, [0, .398, .002], [Math.PI / 2 - .15, 0, 0]).scale.set(1.05, .85, .7);
mesh(new THREE.TorusGeometry(.128, .016, 10, 48), beltM, torso, [0, .012, 0], [Math.PI / 2, 0, 0]).scale.set(1, .76, 1);
mesh(new THREE.CylinderGeometry(.036, .04, .07, 20), skin, torso, [0, .44, 0]);   // boyun
// kafa
const headG = new THREE.Group(); headG.position.y = .54; headG.scale.setScalar(.92); torso.add(headG);   // gerçekçi orana yakın: kafa gövdeye göre küçük
mesh(new THREE.SphereGeometry(.1, 48, 36), skin, headG).scale.set(.96, 1, .98);
mesh(new THREE.SphereGeometry(.082, 40, 30), skin, headG, [0, -.038, -.018]).scale.set(.92, .82, .96);   // yanak ve çene
const eyes = [], brows = [];
const eyeWhite = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: .15, clearcoat: 1 });
const eyeIris = new THREE.MeshPhysicalMaterial({ color: '#2B1D15', roughness: .2, clearcoat: 1 });
const eyeDark = new THREE.MeshPhysicalMaterial({ color: '#141010', roughness: .2, clearcoat: 1 });
const eyeShine = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
const blushM = new THREE.MeshBasicMaterial({ color: '#FF8C80', transparent: true, opacity: .35, depthWrite: false });
[-1, 1].forEach(s => {
  const eye = new THREE.Group(); eye.position.set(s * .036, -.004, -.081); eye.scale.setScalar(.92); headG.add(eye); eyes.push(eye);
  const ball = new THREE.Group(); eye.add(ball); eye.userData.ball = ball;   // iris, gözbebeği ve parıltı birlikte bakış yönüne döner
  mesh(new THREE.SphereGeometry(.021, 24, 18), eyeWhite, eye);
  mesh(new THREE.SphereGeometry(.0145, 24, 16), eyeIris, ball, [0, 0, -.0172]).scale.z = .38;
  mesh(new THREE.SphereGeometry(.008, 16, 12), eyeDark, ball, [0, 0, -.0212]).scale.z = .38;
  mesh(new THREE.SphereGeometry(.0036, 10, 8), eyeShine, ball, [.004, .005, -.0232]);
  mesh(new THREE.SphereGeometry(.0018, 8, 6), eyeShine, ball, [-.004, -.004, -.0232]);
  mesh(new THREE.SphereGeometry(.0224, 24, 12, 0, Math.PI * 2, 0, Math.PI * .16), skin, eye, [0, 0, 0], [.05, 0, 0]);   // üst göz kapağı
  mesh(new THREE.TorusGeometry(.0218, .0018, 6, 20, Math.PI), eyeDark, eye, [0, .002, -.006], [-.3, 0, 0]);               // kirpik
  mesh(new THREE.TorusGeometry(.0055, .0022, 6, 8, Math.PI * .6), eyeDark, eye, [s * .021, .012, -.006], [0, 0, s > 0 ? .2 : Math.PI * .4]);   // dış kirpik ucu
  const brow = mesh(new THREE.CapsuleGeometry(.0032, .018, 4, 8), hairM, headG, [s * .038, .036, -.091], [.25, 0, Math.PI / 2 - s * .1]);
  brow.userData.y0 = brow.position.y; brow.userData.rz0 = brow.rotation.z; brows.push(brow);
  const b = mesh(new THREE.CircleGeometry(.014, 20), blushM, headG, [s * .056, -.03, -.08], [0, Math.PI + s * .55, 0]);
});
mesh(new THREE.SphereGeometry(.011, 14, 10), skin, headG, [0, -.022, -.1]).scale.set(1, .85, .9);       // burun
const smile = mesh(new THREE.TorusGeometry(.016, .0026, 6, 20, Math.PI * .8), mat('#B4564A', .5), headG, [0, -.036, -.099], [.15, 0, Math.PI * 1.1]);   // gülümseme
// saç: omuza inen küt kesim, alnı örten düz kâkül, tepede mavi saç bandı; kulaklar saçın arasından görünür
[-1, 1].forEach(s => mesh(new THREE.SphereGeometry(.019, 16, 12), skin, headG, [s * .097, -.012, -.004]).scale.set(.55, 1, .8));
const shellR = .108;
mesh(new THREE.SphereGeometry(shellR, 48, 24, 0, Math.PI * 2, 0, Math.PI * .32), hairM, headG, [0, .004, .004]).scale.set(.98, 1.04, 1);
const back = mesh(new THREE.SphereGeometry(shellR, 48, 32, -Math.PI / 2 + 1.12, Math.PI * 2 - 2.24, 0, Math.PI * .62), hairM, headG, [0, .004, .008]); back.scale.set(1.02, 1.04, 1.02);
// arkadan ve yandan omza inen saç perdesi (küt uçlar); önde yüz açık kalır (açıklık −z yönünde, yarı açı HG)
const HG = 1.32;
// saç perdesi, küt uçları ve yandaki tutamlar başın tepesinden asılı bir grupta: baş dönünce ya da sandalye hızlanınca hafifçe sallanır
const hairSw = new THREE.Group(); hairSw.position.set(0, .004, .01); headG.add(hairSw);
mesh(new THREE.CylinderGeometry(shellR * 1.0, shellR * 1.1, .12, 48, 1, true, Math.PI + HG, Math.PI * 2 - 2 * HG), hairM, hairSw, [0, -.062, 0]); hairM.side = THREE.DoubleSide;
const tipG = new THREE.Group(); tipG.position.set(0, -.122, 0); tipG.rotation.y = Math.PI / 2 - HG; hairSw.add(tipG);
mesh(new THREE.TorusGeometry(shellR * 1.1, .006, 6, 48, Math.PI * 2 - 2 * HG), hairM, tipG, [0, 0, 0], [Math.PI / 2, 0, 0]);
[-1, 1].forEach(s => { const lock = mesh(new THREE.SphereGeometry(.03, 20, 14), hairM, hairSw, [s * .094, -.074, -.04], [.05, 0, s * .08]); lock.scale.set(.42, 2, .72); });   // yüzün yanındaki tutamlar
// kâkül: alnın üstünde düz kesim
const fr = mesh(new THREE.SphereGeometry(shellR * 1.01, 40, 12, -Math.PI / 2 - .85, 1.7, Math.PI * .2, Math.PI * .17), hairM, headG, [0, .004, .004]); fr.scale.set(.98, 1.04, 1);
// saç bandı: kulaktan kulağa tepeden geçer, kâkülün hemen arkasında
mesh(new THREE.TorusGeometry(shellR * 1.07, .0115, 10, 48, Math.PI + .3), bandM, headG, [0, .006, .004], [-.42, 0, -.15]).scale.set(.99, 1.04, 1);
mesh(new THREE.CapsuleGeometry(.0042, .013, 4, 8), mat('#FFFFFF', .3), headG, [0, -.0415, -.0975], [0, 0, Math.PI / 2]);   // gülerken görünen dişler
// kollar: omuz → dirsek → bilek → el; konumları her karede ters kinematikle hesaplanır
const L1 = .24, L2 = .235;
const arms = [-1, 1].map(side => {
  const sh = new THREE.Group(); sh.position.set(side * .145, .315, 0); torso.add(sh);
  mesh(new THREE.SphereGeometry(.05, 24, 16), shirtM, sh);
  limb(sh, [0, 0, 0], [0, -.11, 0], .05, .047, shirtM);                                           // kısa kollu tişört
  mesh(new THREE.TorusGeometry(.046, .007, 8, 24), shirtM, sh, [0, -.11, 0], [Math.PI / 2, 0, 0]);
  limb(sh, [0, -.11, 0], [0, -L1, 0], .036, .031, skin);
  const el = new THREE.Group(); el.position.y = -L1; sh.add(el);
  limb(el, [0, 0, 0], [0, -.205, 0], .031, .021, skin);                                          // çıplak önkol
  // bilek: el önkoldan bağımsız dönebilir (kupayı tutarken avuç kulpa döner). Avuç içi yerel −z, parmaklar −y yönünde.
  const wr = new THREE.Group(); wr.position.y = -.205; el.add(wr);
  const palm = mesh(new THREE.CapsuleGeometry(.0185, .02, 6, 14), skin, wr, [0, -.03, -.002]); palm.scale.set(1.12, 1, .56);   // avuç
  // dört parmak, ikişer boğum (işaret parmağı başparmak tarafında); kıvrılma iki boğuma dağılır
  const fingers = [-.0135, -.0045, .0045, .0135].map((x, i) => {
    const len = [.019, .022, .021, .016][i];
    const f1 = new THREE.Group(); f1.position.set(-x * side, -.052, -.002); wr.add(f1);
    mesh(new THREE.CapsuleGeometry(.0056, len * .55, 4, 8), skin, f1, [0, -len * .275 - .003, 0]);
    const f2 = new THREE.Group(); f2.position.y = -len * .55 - .006; f1.add(f2);
    mesh(new THREE.CapsuleGeometry(.005, len * .42, 4, 8), skin, f2, [0, -len * .21 - .003, 0]);
    f1.rotation.x = .35; f2.rotation.x = .3; f1.userData.f2 = f2; return f1;
  });
  // başparmak: sağ elde +x yanında (avuç −z'ye bakarken), iki boğum
  const th = new THREE.Group(); th.position.set(side * .02, -.016, -.008); th.rotation.set(.35, 0, side * .55); wr.add(th);
  mesh(new THREE.CapsuleGeometry(.0075, .012, 4, 8), skin, th, [0, -.011, 0]);
  const th2 = new THREE.Group(); th2.position.y = -.022; th.add(th2);
  mesh(new THREE.CapsuleGeometry(.0066, .009, 4, 8), skin, th2, [0, -.008, 0]);
  return { sh, el, wr, th, th2, side, fingers, q: new THREE.Quaternion(), e: 1.4, wg: 0 };
});
tag(gc, 'girl');
// İkincil hareket (abartısız): saç, dizden aşağısı ve kucaktaki eller, hızlanınca geride kalıp hafifçe sallanan sönümlü yaylardır.
// Her yay, ölçülen ivmenin tersine yer değiştirir (eylemsizlik), yerine dönerken birkaç kez salınıp durur.
const sway = {
  legs: [{ x: 0, vx: 0, z: 0, vz: 0, k: 50, c: 3.6, g: 1 }, { x: 0, vx: 0, z: 0, vz: 0, k: 63, c: 4.6, g: .85 }],   // her bacak ayrı: farklı ritimde sallanır
  hair: { x: 0, vx: 0, z: 0, vz: 0 }, arm: { x: 0, vx: 0, z: 0, vz: 0 },
  gp: null, gv: new THREE.Vector3(), ga: new THREE.Vector3(), hp: null, hv: new THREE.Vector3(), ha: new THREE.Vector3(),
  armOff: new THREE.Vector3(),
};
const _sw = new THREE.Vector3(), _sq = new THREE.Quaternion(), _sa = new THREE.Vector3();
function measureAcc(p, prev, v, a, dt) {   // konumdan hız ve yumuşatılmış ivme (ışınlanma sıçramaları kırpılır)
  if (!prev) return p.clone();
  _sa.subVectors(p, prev).divideScalar(dt);
  if (_sa.lengthSq() > 64) _sa.setLength(8);
  const acc = _sa.clone().sub(v).divideScalar(dt); if (acc.lengthSq() > 900) acc.setLength(30);
  v.copy(_sa); a.lerp(acc, Math.min(1, dt * 18));
  return prev.copy(p);
}
function springTick(s, ax, az, dt, k, c, lim) {
  s.vx += (-k * s.x - c * s.vx - ax) * dt; s.vz += (-k * s.z - c * s.vz - az) * dt;
  s.x = clamp(s.x + s.vx * dt, -lim, lim); s.z = clamp(s.z + s.vz * dt, -lim, lim);
  if (Math.abs(s.x) === lim) s.vx *= .5; if (Math.abs(s.z) === lim) s.vz *= .5;
}
function swayTick(dt) {
  if (!(dt > 0)) return; dt = Math.min(dt, 1 / 30);
  // sandalyenin ivmesi (Ayşe'nin kendi yönünde): bacaklar ve kucaktaki eller
  girl.getWorldPosition(_sw); sway.gp = measureAcc(_sw, sway.gp, sway.gv, sway.ga, dt);
  girl.getWorldQuaternion(_sq).invert(); const gl = sway.ga.clone().applyQuaternion(_sq);
  // sandalyenin dönüş ivmesi (yaw): sandalye döndürülünce bacaklar birbirine ters sallanır
  const yaw = gc.rotation.y, yv = sway.py === undefined ? 0 : Math.atan2(Math.sin(yaw - sway.py), Math.cos(yaw - sway.py)) / dt;
  sway.yawAcc = clamp(((yv - (sway.yv || 0)) / dt) * .1, -20, 20); sway.yv = yv; sway.py = yaw;
  knees.forEach((kn, i) => {
    const L = sway.legs[i], side = i ? 1 : -1;
    // yana ivmede dışta kalan bacak biraz daha savrulur; dönerken (sandalyenin kendi ekseninde) bacaklar ters yönde ileri-geri gider
    springTick(L, gl.x * L.g * (1 + .35 * side * Math.sign(gl.x)), gl.z * L.g + side * sway.yawAcc * .25, dt, L.k, L.c, .3);
    kn.rotation.x = clamp(-L.z * .6, -.16, .16); kn.rotation.z = clamp(L.x * .45, -.1, .1);
  });
  springTick(sway.arm, sway.ga.x, sway.ga.z, dt, 50, 5, .3);
  sway.armOff.set(sway.arm.x * .12, 0, sway.arm.z * .12);
  // başın altındaki noktanın ivmesi (başın kendi yönünde): saç, baş dönünce de sallanır
  headG.localToWorld(_sw.set(0, -.1, .02)); sway.hp = measureAcc(_sw, sway.hp, sway.hv, sway.ha, dt);
  headG.getWorldQuaternion(_sq).invert(); const hl = sway.ha.clone().applyQuaternion(_sq);
  springTick(sway.hair, hl.x, hl.z, dt, 42, 3.2, .28);
  hairSw.rotation.x = clamp(-sway.hair.z, -.17, .17); hairSw.rotation.z = clamp(sway.hair.x, -.17, .17);
}
// Sandalye sürüklenir: masanın önünde serbest, masanın altına giremez (zmin); bırakınca kayarak durur
goals.girl = { x: items.girl.wx, z: items.girl.wz, vx: 0, vz: 0, hx: 1.35, hz: 1.3, zmin: DESK_HZ + .1 };
goals.map = { x: items.map.wx, z: items.map.wz, vx: 0, vz: 0, hx: DESK_HX + SHEET_OUT, hz: DESK_HZ + SHEET_OUT };
goals.note = { x: items.note.wx, z: items.note.wz, vx: 0, vz: 0, hx: DESK_HX + SHEET_OUT, hz: DESK_HZ + SHEET_OUT };
const SHEETS = ['pad', 'map', 'note'];
for (const n of SHEETS) { const it = items[n]; it.homeS = { x: it.wx, z: it.wz, ry: it.group.rotation.y }; }
// Sandalye ve bacaklar masa ayaklarına ve çekmeceli dolaba girmesin: engeller masanın XZ düzleminde kutular
// [x0, x1, z0, z1]; dolabın önü açık çekmeceler kadar uzar. Örnek noktalar sandalyenin kendi uzayında [x, z, yarıçap].
const CHAIR_PTS = [[0, 0, .22], [-.085, -.36, .06], [.085, -.36, .06], [-.088, -.47, .055], [.088, -.47, .055], [-.088, -.53, .03], [.088, -.53, .03], [-.08, -.2, .065], [.08, -.2, .065]];
function chairObstacles() {
  const open = Math.max(...drawers.map(d => d.open));
  return [[-1.055, -1.005, .425, .475], [-1.055, -1.005, -.475, -.425], [1.005, 1.055, -.475, -.425], [.57, 1.03, -.48, .49 + open + .02]];
}
function resolveChair(pos, yaw) {
  const c = Math.cos(yaw), sn = Math.sin(yaw), obs = chairObstacles();
  for (let iter = 0; iter < 4; iter++) {
    let moved = false;
    for (const [lx, lz, r0] of CHAIR_PTS) {
      const r = r0 + .015;   // küçük pay: kayan çekmece bir kare geride kalsa da bacağa girmez
      const px = pos.x + lx * c + lz * sn, pz = pos.z - lx * sn + lz * c;
      for (const [x0, x1, z0, z1] of obs) {
        if (px > x0 - r && px < x1 + r && pz > z0 - r && pz < z1 + r) {
          // en kısa yoldan dışarı it
          const dl = px - (x0 - r), dr = (x1 + r) - px, db = pz - (z0 - r), df = (z1 + r) - pz, m = Math.min(dl, dr, db, df);
          if (m === dl) pos.x -= dl; else if (m === dr) pos.x += dr; else if (m === db) pos.z -= db; else pos.z += df;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  return pos;
}

// ---------------------------------------------------------------- masa fiziği (cannon-es)
// Masadaki eşyalar gerçek katı cisimlerdir: ağırlık merkezi, sürtünme, çarpışma, devrilme. Fizik dünyası masanın kendi
// uzayındadır (1 birim = 1 m, gerçek yer çekimi); masa havalanınca eşyalar onunla gelir. Düz olanlar (ped, harita)
// kinematiktir: sürüklenince üstlerindekini sürtünmeyle taşırlar. İmleç yaklaşınca eşyaları havalandıran kuvvet,
// imleç gidince kesilir: eşyalar düşer, sekip durulur. Masadan düşen uzaya gider, sonra yerine uçarak döner;
// devrilip kalan bir süre sonra kendiliğinden doğrulur.
const dphys = new CANNON.World({ allowSleep: true, gravity: new CANNON.Vec3(0, -9.81, 0) });
dphys.broadphase = new CANNON.SAPBroadphase(dphys);
dphys.solver.iterations = 14;
dphys.defaultContactMaterial.friction = .42; dphys.defaultContactMaterial.restitution = .16;
const V3 = (x, y, z) => new CANNON.Vec3(x, y, z);
const qE = (x, y, z) => new CANNON.Quaternion().setFromEuler(x, y, z);
const cyl = (r, h, n = 16) => new CANNON.Cylinder(r, r, h, n);
const deskBody = new CANNON.Body({ mass: 0, shape: new CANNON.Box(V3(DESK_HX, .03, DESK_HZ)), position: V3(0, DESK_Y - .03, 0) });
const cabBody = new CANNON.Body({ mass: 0, shape: new CANNON.Box(V3(.23, .33, .475)), position: V3(.8, .36, -.005) });
dphys.addBody(deskBody); dphys.addBody(cabBody);
// masaya (ya da dolaba) o anda değen cisimler: son fizik adımının temaslarından
const onFurniture = new Set();
function readContacts() {
  onFurniture.clear();
  for (const c of dphys.contacts) {
    if (c.bi === deskBody || c.bi === cabBody || c.bi.isDrawer) onFurniture.add(c.bj);
    else if (c.bj === deskBody || c.bj === cabBody || c.bj.isDrawer) onFurniture.add(c.bi);
  }
}
// lamba kolunun eklem yerleri (lambanın kendi uzayında)
desk.updateMatrixWorld(true);
const lampLocal = o => lp.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
const L_BASE = new THREE.Vector3(0, .02, 0), L_ELB = lampLocal(arm2), L_HEAD = lampLocal(head);
const lampArm = [];
for (let i = 1; i <= 4; i++) lampArm.push([new CANNON.Sphere(.016), L_BASE.clone().lerp(L_ELB, i / 4).toArray()]);
for (let i = 1; i <= 3; i++) lampArm.push([new CANNON.Sphere(.014), L_ELB.clone().lerp(L_HEAD, i / 4).toArray()]);
// [kütle kg, ağırlık merkezinin yüksekliği, şekiller: [şekil, konum, dönüş]]
const BODY = {
  screen: [4, .2, [[new CANNON.Box(V3(.12, .007, .085)), [0, .007, 0]], [new CANNON.Box(V3(.0225, .15, .015)), [0, .16, -.03]], [new CANNON.Box(V3(.45, .275, .0175)), [0, .45, 0], [-.06, 0, 0]]]],
  keyboard: [.7, .015, [[new CANNON.Box(V3(.22, .017, .075)), [0, .017, 0]]]],
  mouse: [.1, .012, [[new CANNON.Box(V3(.03, .012, .048)), [0, .012, 0]]]],
  globe: [1.2, .1, [[cyl(.105, .028, 20), [0, .014, 0]], [cyl(.03, .12, 10), [0, .088, 0]], [new CANNON.Sphere(R), [tiltG.position.x, tiltG.position.y, 0]]]],
  mug: [.35, .045, [[cyl(.045, .1, 18), [0, .05, 0]], [new CANNON.Box(V3(.012, .03, .008)), [.07, .052, 0]]]],
  books: [.8, .03, [[new CANNON.Box(V3(.13, .03, .095)), [0, .03, 0], [0, .02, 0]]]],
  lamp: [1.3, .05, [[cyl(.085, .022, 20), [0, .011, 0]], ...lampArm, [new CANNON.Sphere(.06), L_HEAD.toArray()]]],
};
const physItems = [];
// dinlenme yeri: havalanan eşyanın döneceği yatay konum ve yön
function setRest(it) { it.rest = { p: it.body.position.clone(), q: it.body.quaternion.clone() }; }
const _bq = new THREE.Quaternion(), _bv = new THREE.Vector3();
// grubun yeri/yönü → cismin yeri (cismin merkezi grubun tabanından ağırlık merkezi kadar yukarıda)
function bodyFromGroup(it) {
  const g = it.group, b = it.body;
  b.quaternion.set(g.quaternion.x, g.quaternion.y, g.quaternion.z, g.quaternion.w);
  const o = b.quaternion.vmult(V3(0, it.com, 0));
  b.position.set(g.position.x + o.x, g.position.y + o.y, g.position.z + o.z);
}
for (const [n, [m, com, shapes]] of Object.entries(BODY)) {
  const it = items[n];
  const b = new CANNON.Body({ mass: m, linearDamping: .03, angularDamping: .1, sleepSpeedLimit: .04, sleepTimeLimit: .6 });
  for (const [sh, p, r] of shapes) b.addShape(sh, V3(p[0], p[1] - com, p[2]), r ? qE(...r) : undefined);
  Object.assign(it, { body: b, com, mode: 'phys', tipT: 0, wasOff: false });
  bodyFromGroup(it);
  it.home = { p: b.position.clone(), q: b.quaternion.clone() };
  setRest(it);
  // çekmeceye sığdırmak için eşyanın kutusu (masa uzayında, kök tabana göre)
  const bb = new THREE.Box3().setFromObject(it.group), gp = it.group.position;
  it.dim = { w: bb.max.x - bb.min.x, h: bb.max.y - bb.min.y, d: bb.max.z - bb.min.z, cx: (bb.min.x + bb.max.x) / 2 - gp.x, cz: (bb.min.z + bb.max.z) / 2 - gp.z, by: bb.min.y - gp.y };
  b.sleep(); dphys.addBody(b); physItems.push(it);
}
// düz eşyalar ve masadaki pusula: kinematik (onları kod taşır; fizik yalnızca çarpışır)
const kin = (shape, off) => { const b = new CANNON.Body({ type: CANNON.Body.KINEMATIC }); b.addShape(shape, off); b.allowSleep = false; dphys.addBody(b); return b; };
items.pad.kbody = kin(new CANNON.Box(V3(PAD_W / 2, .002, PAD_D / 2)), V3(0, 0, 0));
items.map.kbody = kin(new CANNON.Box(V3(.2, .002, .14)), V3(0, .001, 0));
items.compass.kbody = kin(cyl(.078, .03, 16), V3(0, .015, 0));
items.note.kbody = kin(new CANNON.Box(V3(.095, .002, .122)), V3(0, .001, 0));
for (const n of ['pad', 'map', 'compass', 'note']) { const b = items[n].kbody, g = items[n].group; b.position.set(g.position.x, g.position.y, g.position.z); }
// çekmeceler katıdır: taban ve dört duvar (ön, arka, iki yan) eşyaları tutar, hiçbiri içinden geçemez
for (const d of drawers) {
  const b = kin(new CANNON.Box(V3(.2, .006, .175)), V3(0, -.08, -.175));
  [-1, 1].forEach(s => b.addShape(new CANNON.Box(V3(.006, .08875, .175)), V3(s * .194, .00875, -.175)));
  b.addShape(new CANNON.Box(V3(.22, .0975, .011)), V3(0, 0, .011));
  b.addShape(new CANNON.Box(V3(.2, .0975, .008)), V3(0, 0, -.342));
  b.isDrawer = true; b.position.set(d.g.position.x, d.g.position.y, d.g.position.z); d.body = b;
}

const clampV = v => clamp(v, -3.5, 3.5);
// cismi dik tutan açısal hız: yalnızca kendi ekseni etrafındaki dönüşü (yönünü) korur
function uprightSpin(b, k) {
  const f = b.quaternion.vmult(V3(0, 0, 1)), yaw = Math.atan2(f.x, f.z);
  const qt = qE(0, yaw, 0), e = qt.mult(b.quaternion.conjugate());
  if (e.w < 0) { e.x = -e.x; e.y = -e.y; e.z = -e.z; e.w = -e.w; }
  b.angularVelocity.set(e.x * 2 * k, 0, e.z * 2 * k);
}
// masaya dönüş yolu masanın içinden geçmez: (altındaysa önce yatayca en yakın kenardan çıkar) kenarın dışında yükselir,
// masanın (ve ekranın) üstünden geçer, yerine yukarıdan iner
function returnPath(p0, home) {
  const m = .3, hi = DESK_Y + .9, ex = DESK_HX + m, ez = DESK_HZ + m, V = THREE.Vector3;
  const pts = [p0.clone()];
  const onTop = p0.y > DESK_Y + .05 && Math.abs(p0.x) < DESK_HX && Math.abs(p0.z) < DESK_HZ;
  if (!onTop) {
    if (Math.abs(p0.x) < ex && Math.abs(p0.z) < ez) {
      const dx = ex - Math.abs(p0.x), dz = ez - Math.abs(p0.z);
      const w = dx < dz ? new V(Math.sign(p0.x || 1) * ex, p0.y, p0.z) : new V(p0.x, p0.y, Math.sign(p0.z || 1) * ez);
      pts.push(w, new V(w.x, Math.max(hi, p0.y), w.z));
    } else pts.push(new V(clamp(p0.x, -ex, ex), Math.max(hi, p0.y), clamp(p0.z, -ez, ez)));
  }
  pts.push(new V(home.x, Math.max(hi, home.y + .3), home.z), home.clone());
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
}
const needsPath = p => Math.abs(p.x) > DESK_HX || Math.abs(p.z) > DESK_HZ || p.y < DESK_Y;
const pathDur = c => clamp(c.getLength() / 2.6, .8, 1.6);   // hızlı ama yolu uzunsa biraz daha uzun sürer
function startReturn(it, p, q, dur = 1.1) {
  const b = it.body, fp = b.position.clone();
  const path = needsPath(fp) ? returnPath(new THREE.Vector3(fp.x, fp.y, fp.z), new THREE.Vector3(p.x, p.y, p.z)) : null;
  Object.assign(it, { mode: 'ret', rt: 0, rdur: path ? pathDur(path) : dur, path, fp, fq: b.quaternion.clone(), tp: p, tq: q });
  b.type = CANNON.Body.KINEMATIC; b.collisionResponse = false; b.velocity.setZero(); b.angularVelocity.setZero();
}
const _dq0 = new THREE.Quaternion(), _dq1 = new THREE.Quaternion();
function syncKin(b, g, dt) {
  // uzaktan (gizlendiği yerden) geliyorsa ışınlanır: tek karede büyük hızla geçip yoldaki eşyaları fırlatmasın
  if (Math.abs(g.position.y - b.position.y) > .5) { b.position.set(g.position.x, g.position.y, g.position.z); b.velocity.setZero(); }
  else b.velocity.set((g.position.x - b.position.x) / dt, (g.position.y - b.position.y) / dt, (g.position.z - b.position.z) / dt);
  b.quaternion.set(g.quaternion.x, g.quaternion.y, g.quaternion.z, g.quaternion.w);
}
// ---- uzay: masanın dışına çıkan eşya için yer çekimi azalır, eşya yavaşça dönerek süzülür (pusuladaki gibi);
// ekranın dışına çıkınca (ya da uzun süre ekranda kalırsa) hızla süzülerek masadaki yerine döner
const G_SPACE = .22, SPACE_MAX_T = 9, BACK_DUR = .85;
const _os = new THREE.Vector3();
function offScreen(x, y, z) {
  _os.set(x, y, z); desk.localToWorld(_os); _os.project(camera);
  return Math.abs(_os.x) > 1.08 || Math.abs(_os.y) > 1.08 || _os.z > 1;
}
const serious = { pending: false, done: false, t: -1 };   // ekran ilk kez atılınca Ayşe kameraya "cidden mi?" diye bakar
const sk0 = () => serious.t >= 0 ? smooth(.15, .6, serious.t) * (1 - smooth(2.4, 3, serious.t)) : 0;   // bakışın gücü (0–1)
function enterSpace(it) {
  if (it.name === 'screen' && !serious.done) { serious.done = true; serious.pending = true; }
}
const screenAway = () => { const s = items.screen; return !!(s.space || (s.mode === 'ret' && s.fromSpace)); };
// kâğıtlar betikle düşer: masanın kenarından kayar (sarkan kısmı ağırlaştıkça hızlanır, kenarda kıvrılır),
// tamamen kenarı geçince dikey sarkık hâliyle düşmeye başlar; uzayda yer çekimi azalır, hava direnciyle süzülür
const _qa = new THREE.Quaternion(), _ax = new THREE.Vector3();
function sheetExt(it, ax) {   // kâğıdın masa eksenindeki yarı uzunluğu (dönüklüğüyle)
  const ry = it.group.rotation.y, c = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry));
  return ax === 'x' ? it.hw * c + it.hd * sn : it.hw * sn + it.hd * c;
}
function launchSheet(it) {
  const g = it.group, gl = goals[it.name];
  const ox = Math.abs(g.position.x) - DESK_HX, oz = Math.abs(g.position.z) - DESK_HZ, ax = ox >= oz ? 'x' : 'z';
  const sg = Math.sign(g.position[ax]) || 1;
  g.rotation.set(0, g.rotation.y, 0); g.position.y = it.baseY;
  it.fly = { phase: 'slide', ax, sg, t: 0, ret: null, u: Math.max(.08, sg * gl['v' + ax] * .5), v: new THREE.Vector3(), w: new THREE.Vector3() };
  if (it.name === 'pad') for (const m of physItems) if (m.name === 'mouse') m.body.wakeUp();
  enterSpace(it);
}
function flySheet(it, dt, t) {
  const f = it.fly, g = it.group;
  if (f.ret) {
    const h = it.homeS, r = f.ret;
    r.t = Math.min(1, r.t + dt / r.dur); const e = ease(r.t);
    g.position.copy(r.path.getPointAt(e));
    g.quaternion.slerpQuaternions(r.q0, _dq0.setFromEuler(new THREE.Euler(0, h.ry, 0)), e);
    if (r.t >= 1) {
      g.rotation.set(0, h.ry, 0);
      Object.assign(it, { wx: h.x, wz: h.z, y: 0, v: 0, rx: 0, rz: 0, vrx: 0, vrz: 0, ox: 0, oz: 0, bendK: 1, fly: null });
      Object.assign(goals[it.name], { x: h.x, z: h.z, vx: 0, vz: 0 });
    }
    return;
  }
  f.t += dt;
  const E = f.ax === 'x' ? DESK_HX : DESK_HZ, ext = sheetExt(it, f.ax);
  if (f.phase === 'slide') {
    // kenardan kayma: sarkan pay arttıkça yer çekimi onu daha çok çeker
    const over = Math.abs(g.position[f.ax]) - E, hang = clamp((over + ext) / (2 * ext), 0, 1);
    f.u += (9.81 * .35 * hang - .6 * f.u) * dt;
    g.position[f.ax] += f.sg * f.u * dt;
    it.bendK = 1;
    if (Math.abs(g.position[f.ax]) - ext > E) {
      // tamamen kenarı geçti: kıvrık şeklin aynısı olan dikey sarkık duruşa geç (bükülme yerine katı dönüş), düşmeye başla
      const r = it.sheetR, sc = Math.abs(g.position[f.ax]) - E;
      g.position[f.ax] = f.sg * (E + r); g.position.y = it.baseY - r - (sc - r * Math.PI / 2);
      if (f.ax === 'x') _qa.setFromAxisAngle(_ax.set(0, 0, 1), -f.sg * Math.PI / 2); else _qa.setFromAxisAngle(_ax.set(1, 0, 0), f.sg * Math.PI / 2);
      g.quaternion.premultiply(_qa); it.bendK = 0;
      f.phase = 'fall';
      f.v.set(0, -f.u, 0); f.v[f.ax] = f.sg * .06;
      f.w.set((Math.random() - .5) * .8, (Math.random() - .5) * .5, (Math.random() - .5) * .8);
    }
  } else {
    // uzayda: düşük yer çekimi, kâğıda uygun güçlü hava direnci; yavaşça döner, hafifçe dalgalanır
    f.v.y -= G_SPACE * dt; f.v.multiplyScalar(1 - .7 * dt);
    g.position.addScaledVector(f.v, dt);
    const wl = f.w.length();
    if (wl > 1e-4) { _qa.setFromAxisAngle(_ax.copy(f.w).divideScalar(wl), (wl + Math.sin(t * 2.1 + it.phase) * .15) * dt); g.quaternion.premultiply(_qa); }
  }
  if (f.phase === 'fall' && (offScreen(g.position.x, g.position.y, g.position.z) || f.t > SPACE_MAX_T)) {
    const path = returnPath(g.position, new THREE.Vector3(it.homeS.x, it.baseY, it.homeS.z));
    f.ret = { t: 0, path, dur: pathDur(path), q0: g.quaternion.clone() };
  }
}
// eşyanın altında ne var: önce başka bir katı eşya (üstüne konmuşsa), yoksa kâğıtlardan biri (ped, harita, not)
function supportOf(it) {
  const r = it.rest; if (!r) return null;
  const bottom = r.p.y - it.com, rad = Math.max(it.dim.w, it.dim.d) / 2 * .7;
  for (const q of physItems) {
    if (q === it || q.mode !== 'phys' || q.off || !q.rest) continue;
    const top = q.rest.p.y - q.com + q.dim.h;
    if (bottom > DESK_Y + .015 && Math.abs(bottom - top) < .04 &&
        Math.abs(r.p.x - q.rest.p.x) < q.dim.w / 2 + .02 && Math.abs(r.p.z - q.rest.p.z) < q.dim.d / 2 + .02) {
      q.carrying = true; return { lift: q.liftNow || 0 };
    }
  }
  let best = null;
  for (const n of SHEETS) {
    const sh = items[n]; if (sh.fly || sh.mode === 'drawer') continue;
    const dx = r.p.x - sh.wx, dz = r.p.z - sh.wz, ry = sh.group.rotation.y, c = Math.cos(ry), sn = Math.sin(ry);
    const lx = dx * c - dz * sn, lz = dx * sn + dz * c;
    if (Math.abs(lx) < sh.hw + rad && Math.abs(lz) < sh.hd + rad && (!best || sh.y > best.lift)) best = { lift: sh.y };
  }
  return best;
}
function deskPhysics(dt, t) {
  if (dt <= 0) return;
  for (const it of physItems) it.carrying = false;
  for (const it of physItems) if (it.mode === 'phys' && !it.off) supportOf(it);   // kim kimi taşıyor (sallanmayı kapatmak için)
  if (drag?.pending && performance.now() - drag.t0 > HOLD_MS) drag.pending = false;   // basılı tutuldu: taşıma başlar
  for (const n of SHEETS) {
    const it = items[n];
    if (it.fly || it.mode === 'drawer') { it.kbody.position.set(0, -50, 0); it.kbody.velocity.setZero(); }   // uzaydaki ya da çekmecedeki kâğıt masadakilere çarpmaz
    else syncKin(it.kbody, it.group, dt);
  }
  for (const d of drawers) syncKin(d.body, d.g, dt);
  if (cpState === 'desk') syncKin(items.compass.kbody, cp, dt);
  else { items.compass.kbody.position.set(0, -50, 0); items.compass.kbody.velocity.setZero(); }
  for (const it of physItems) {
    const b = it.body, n = it.name;
    if (it.mode === 'drawer') {                    // çekmecede: fizik dışı, çekmeceyle birlikte kayar; konarken tablaya süzülür
      const st = it.st, g = it.group;
      if (st.t < 1) {
        st.t = Math.min(1, st.t + dt / .45); const e = ease(st.t);
        g.position.lerpVectors(st.p0, st.p1, e); g.position.y += Math.sin(Math.PI * e) * .04;
        g.quaternion.slerpQuaternions(st.q0, st.q1, e); g.scale.setScalar(st.s0 + (st.s1 - st.s0) * e);
      }
      continue;
    }
    if (it.off) {                                  // elde (kahve molasındaki kupa): fizik dışı
      if (!it.wasOff) { it.wasOff = true; b.type = CANNON.Body.KINEMATIC; b.collisionResponse = false; b.velocity.setZero(); b.angularVelocity.setZero(); }
      b.position.set(0, -50, 0); continue;
    }
    if (it.wasOff) {                               // masaya bırakıldı: bıraktığı yerden fizik devralır
      it.wasOff = false; bodyFromGroup(it); b.type = CANNON.Body.DYNAMIC; b.collisionResponse = true; b.velocity.setZero(); b.angularVelocity.setZero(); b.wakeUp();
    }
    if (it.mode === 'ret') {                       // yerine uçarak döner, sonra fizik devralır
      it.rt = Math.min(1, it.rt + dt / (it.rdur || 1.1)); const e = ease(it.rt);
      if (it.path) { const P = it.path.getPointAt(e); b.position.set(P.x, P.y, P.z); }
      else b.position.set(it.fp.x + (it.tp.x - it.fp.x) * e, it.fp.y + (it.tp.y - it.fp.y) * e + Math.sin(Math.PI * e) * .25, it.fp.z + (it.tp.z - it.fp.z) * e);
      _dq0.set(it.fq.x, it.fq.y, it.fq.z, it.fq.w); _dq1.set(it.tq.x, it.tq.y, it.tq.z, it.tq.w); _dq0.slerp(_dq1, e);
      b.quaternion.set(_dq0.x, _dq0.y, _dq0.z, _dq0.w);
      if (it.rt >= 1) { b.type = CANNON.Body.DYNAMIC; b.collisionResponse = true; b.velocity.setZero(); b.angularVelocity.setZero(); b.wakeUp(); it.mode = 'phys'; it.tipT = 0; it.fromSpace = false; }
      continue;
    }
    const held = drag?.type === n && drag.target && !drag.pending;
    const onDesk = Math.abs(b.position.x) < DESK_HX - .02 && Math.abs(b.position.z) < DESK_HZ - .02 && b.position.y > DESK_Y - .03;
    // havalanma isteniyor mu (imleç masada, eşya tutulmuyor, başka bir eşya sürüklenmiyor)
    // bırakılan eşya önce yerine oturur (havalanma beklemeye alınır); oturduğu yer yeni dinlenme yeri olur,
    // yoksa havalanma onu eski yerine taşırdı
    if (it.settleT > 0 && !held && !it.floating && b.type === CANNON.Body.DYNAMIC) {   // havadayken dinlenme yeri kaydedilmez
      it.settleT -= dt;
      const upright = b.quaternion.vmult(V3(0, 1, 0)).y > .9;
      if (onDesk && upright && (b.sleepState === CANNON.Body.SLEEPING || it.settleT <= 0 || (b.velocity.length() < .02 && b.angularVelocity.length() < .05))) { setRest(it); it.settleT = 0; }
      else if (it.settleT <= 0 && !(onDesk && upright)) it.settleT = 0;
    }
    const want = !held && !(drag?.target && !drag.pending) && onDesk && it.mode === 'phys' && H > .01 && !(it.settleT > 0) && !(n === 'mug' && sip.t >= 0);
    // bir şeyin üstünde duran eşya (pedin üstündeki fare, haritanın üstündeki kupa, kitabın üstündeki küre…) onunla
    // birlikte kalkar: alttakinin yüksekliği onun tabanı olur, birbirlerinin içine girmezler
    const sup = held ? null : supportOf(it);
    const padY = sup ? Math.max(0, sup.lift) : 0, onPad = !!sup;
    const floatOn = !held && it.mode === 'phys' && (want || (it.floating && (it.fh > .0015 || padY > .0015)));
    if (it.floating && !floatOn) {                 // havalanma bitti: dinlenme yerine tam oturur, fizik devralır
      it.floating = false; b.type = CANNON.Body.DYNAMIC; b.collisionResponse = true;
      b.position.copy(it.rest.p); b.quaternion.copy(it.rest.q); b.velocity.setZero(); b.angularVelocity.setZero(); b.sleep();
    }
    if (held) {
      // tutulan eşya imlecin altına (masadan biraz yukarıda) gider; çarptığını iter, bırakınca hızıyla savrulur
      b.wakeUp();
      if (it.rising && b.position.y > DESK_Y + it.com - .005) { it.rising = false; b.collisionResponse = true; }   // çekmeceden çıktı, artık çarpışır
      b.velocity.set(clampV((drag.target.x - b.position.x) * 14), clampV(((drag.lowY ?? DESK_Y + it.com + .05) - b.position.y) * 14), clampV((drag.target.z - b.position.z) * 14));
      uprightSpin(b, 9);
    } else if (floatOn) {
      // havalanma fizik kuvvetiyle değil, betikle yapılır: eşya dinlenme yerinin tam üstünde dik yükselir,
      // hafifçe salınır ve imleç gidince aynı yere iner; hiçbir zaman kaymaz ya da devrilmez
      if (!it.floating) { it.floating = true; it.fh = 0; b.type = CANNON.Body.KINEMATIC; b.collisionResponse = false; b.angularVelocity.setZero(); }
      const r = it.rest, prox = mouseXZ ? 1 - smooth(0, PROX_R, Math.hypot(mouseXZ.x - r.p.x, mouseXZ.z - r.p.z)) : 0;
      const hT = want ? Math.max(0, H * (.03 + .08 * prox) * it.lift + H * .006 * (reduce ? .3 : 1) * Math.sin(t * 1.3 + it.phase)) : 0;
      it.fh += (hT - it.fh) * Math.min(1, dt * (want ? 6 : 5)); const h = it.fh + padY;
      it.liftNow = h;
      // üst üste duranlar ve üstünde bir şey taşıyanlar sallanmaz (yoksa kenarları birbirine girer)
      const wob = onPad || it.carrying ? 0 : (reduce ? .3 : 1) * (.012 + .03 * prox) * Math.min(1, h / .03);
      b.velocity.set((r.p.x - b.position.x) / dt, (r.p.y + h - b.position.y) / dt, (r.p.z - b.position.z) / dt);
      b.quaternion.copy(qE(Math.sin(t * .9 + it.phase) * wob, 0, Math.cos(t * .8 + it.phase) * wob).mult(r.q));
      b.wakeUp();
    }
    if (!it.floating) it.liftNow = 0;
    // havalanma yokken masada dik durulan yer (sürüklenip bırakıldığı ya da itildiği yer) yeni dinlenme yeri olur
    if (!held && !it.floating && onDesk && b.sleepState === CANNON.Body.SLEEPING && b.quaternion.vmult(V3(0, 1, 0)).y > .95) setRest(it);
    // masanın dışında (uzayda): yer çekimi azalır, yavaşça dönerek masadan uzaklaşır; ekrandan çıkınca hızla yerine süzülür
    // masaya hâlâ değiyorsa (kenardan devriliyor, kayıyor) gerçek fizik sürer; masayla teması kesilip kenarın dışına
    // (ya da altına) geçince uzay başlar
    if (!held && !it.floating && !it.rising && it.mode === 'phys') {
      const di = drawerUnder(b.position.x, b.position.z);
      if (di >= 0 && b.position.y < drawers[di].g.position.y + .16 + it.com && storeItem(it, di)) continue;
    }
    const clear = !held && !it.floating && !it.rising && !onFurniture.has(b) &&
      (Math.abs(b.position.x) > DESK_HX || Math.abs(b.position.z) > DESK_HZ || b.position.y < DESK_Y - .06);
    if (clear) {
      if (!it.space) { it.space = { t: 0, k: 0 }; enterSpace(it); }
      const sp = it.space; sp.t += dt; sp.k = Math.min(1, sp.k + dt / .25); b.wakeUp();
      // yer çekimi birden kesilmez, kısa sürede azalır: düşüş hızı korunur, ivme düşer. Uzayın "yoğun" ortamı ilk anda
      // hızı yumuşakça emer (düşen eşya frenlenip süzülmeye geçer), sonra yalnızca hafif bir direnç kalır
      b.velocity.y += (9.81 - G_SPACE) * sp.k * dt;
      const c = (.35 + .9 * Math.max(0, 1 - sp.t)) * sp.k;
      b.velocity.scale(Math.max(0, 1 - c * dt), b.velocity); b.angularVelocity.scale(1 - .12 * sp.k * dt, b.angularVelocity);
      if (offScreen(b.position.x, b.position.y, b.position.z) || sp.t > SPACE_MAX_T) {
        it.space = null; it.fromSpace = true; startReturn(it, it.home.p, it.home.q, BACK_DUR); continue;
      }
    } else if (it.space) it.space = null;   // tutuldu ya da yeniden masaya değdi: gerçek yer çekimi döner
    // güvenlik: çok aşağı düştüyse yerine uçar
    if (b.position.y < DESK_Y - 4) startReturn(it, it.home.p, it.home.q);
    // devrilip kaldıysa doğrulur (masadaysa olduğu yerde, değilse evinde)
    const upY = b.quaternion.vmult(V3(0, 1, 0)).y;
    if (!held && upY < .8 && b.sleepState === CANNON.Body.SLEEPING) {
      if ((it.tipT += dt) > 3.5) {
        const f = b.quaternion.vmult(V3(0, 0, 1)), q = qE(0, Math.atan2(f.x, f.z), 0);
        startReturn(it, onDesk ? V3(b.position.x, DESK_Y + it.com + .003, b.position.z) : it.home.p, onDesk ? q : it.home.q);
      }
    } else it.tipT = 0;
  }
  dphys.step(1 / 120, dt, 8);
  readContacts();
  for (const it of physItems) {
    if (it.off || it.mode === 'drawer') continue;
    const b = it.body, g = it.group;
    if (g.scale.x < 1) g.scale.setScalar(Math.min(1, g.scale.x + dt * 3));   // çekmeceden çıkınca eski boyuna büyür
    g.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
    const o = b.quaternion.vmult(V3(0, it.com, 0));
    g.position.set(b.position.x - o.x, b.position.y - o.y, b.position.z - o.z);
    it.wx = g.position.x; it.wz = g.position.z;
  }
}
// ---- eşyaları çekmeceye koy / çıkar: açık bir çekmecenin üstünde bırakılan eşya tablaya iner (sığmayan küçülür),
// çekmeceyle birlikte kapanır; çekmeceden tutup çekilince eski boyuna büyüyerek çıkar
const TRAY_HW = .185, TRAY_FRONT = -.025, TRAY_BACK = -.33, TRAY_H = .12;
function drawerUnder(x, z) {                     // masa uzayındaki noktanın altındaki açık çekmece (üst üste açıksa en üstteki)
  for (let i = 0; i < drawers.length; i++) {
    const d = drawers[i];
    if (d.open > .12 && Math.abs(x - d.g.position.x) < .23 && z > DESK_HZ - .01 && z < d.g.position.z + .06) return i;
  }
  return -1;
}
function storeItem(it, di) {
  const d = drawers[di], D = it.dim, swap = D.w > TRAY_HW * 2 && D.d < D.w;
  const w = swap ? D.d : D.w, dep = swap ? D.w : D.d;
  const sc = Math.min(1, TRAY_H / D.h, TRAY_HW * 2 / w, .3 / dep), hd = dep * sc / 2, hw = w * sc / 2;
  // bırakılan noktaya en yakın boş yer: öndekiyle çakışırsa arkaya kayar
  const occ = (d.items ||= []).map(o => [o.z - o.hd, o.z + o.hd]);
  if (cpState === 'drawer' && cpDrawer === di) occ.push([cp.position.z - .085, cp.position.z + .085]);
  const hits = z => occ.find(([a, b]) => z + hd > a && z - hd < b);
  let z = clamp(it.body.position.z - d.g.position.z, TRAY_BACK + hd, TRAY_FRONT - hd);
  for (let k = 0; k < 10 && hits(z); k++) z = hits(z)[0] - hd - .005;
  if (z - hd < TRAY_BACK || hits(z)) return false;
  const x = clamp(it.body.position.x - d.g.position.x, -TRAY_HW + hw, TRAY_HW - hw);
  d.items.push({ it, z, hd });
  const b = it.body; b.type = CANNON.Body.KINEMATIC; b.collisionResponse = false; b.velocity.setZero(); b.angularVelocity.setZero(); b.position.set(0, -50, 0);
  const g = it.group; d.g.attach(g);
  const ox = swap ? D.cz : D.cx, oz = swap ? -D.cx : D.cz;   // kutu merkezinin kökten kayması (dönüş ve ölçekle)
  const q1 = new THREE.Quaternion(it.home.q.x, it.home.q.y, it.home.q.z, it.home.q.w);
  if (swap) q1.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2));
  Object.assign(it, { mode: 'drawer', drawer: di, rising: false, floating: false, st: { t: 0, p0: g.position.clone(), q0: g.quaternion.clone(), s0: g.scale.x,
    p1: new THREE.Vector3(x - ox * sc, TRAY_Y - D.by * sc + .001, z - oz * sc), q1, s1: sc } });
  if (it.name === 'lamp' && lampOn) { lampOn = false; bulb.material.color.set('#6B6558'); }
  return true;
}
function takeOut(it) {
  const d = drawers[it.drawer]; d.items = d.items.filter(o => o.it !== it);
  desk.attach(it.group); bodyFromGroup(it);
  const b = it.body; b.type = CANNON.Body.DYNAMIC; b.collisionResponse = false; b.velocity.setZero(); b.angularVelocity.setZero(); b.wakeUp();
  Object.assign(it, { mode: 'phys', rising: true, floating: false, tipT: 0 });
}
// kâğıtlar (ped, harita, not): çekmecenin tabanına düz yatar, sığmazsa küçülür; üst üste konabilir
const TRAY_W = TRAY_HW * 2, TRAY_D = TRAY_FRONT - TRAY_BACK;
function storeSheet(it, di) {
  const d = drawers[di], g = it.group, fit = (a, b) => Math.min(1, TRAY_W / (2 * a), TRAY_D / (2 * b));
  const s0 = fit(it.hw, it.hd), s1 = fit(it.hd, it.hw), turn = s1 > s0, sc = Math.max(s0, s1);
  const ex = (turn ? it.hd : it.hw) * sc, ez = (turn ? it.hw : it.hd) * sc;
  d.sheets ||= [];
  const x = clamp(goals[it.name].x - d.g.position.x, -TRAY_HW + ex, TRAY_HW - ex);
  const z = clamp(goals[it.name].z - d.g.position.z, TRAY_BACK + ez, TRAY_FRONT - ez);
  d.sheets.push(it); d.g.attach(g);
  Object.assign(it, { mode: 'drawer', drawer: di, low: 0, toss: false, bendK: 0, y: 0, v: 0, rx: 0, rz: 0, vrx: 0, vrz: 0, ox: 0, oz: 0, catchFrom: null,
    st: { t: 0, p0: g.position.clone(), q0: g.quaternion.clone(), s0: g.scale.x,
      p1: new THREE.Vector3(x, TRAY_Y + .002 + .004 * (d.sheets.length - 1), z), q1: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn ? Math.PI / 2 : 0, 0)), s1: sc } });
}
// çekmeceden tutulan kâğıt: çekmecenin yüksekliğinde (alçakta) elde kalır, imleç masaya gelince masaya çıkar
function takeOutSheet(it) {
  const d = drawers[it.drawer], g = it.group; d.sheets = d.sheets.filter(o => o !== it);
  desk.attach(g);
  const e = new THREE.Euler().setFromQuaternion(g.quaternion, 'YXZ'); g.rotation.set(0, e.y, 0);
  const low = Math.min(-.05, g.position.y - it.baseY);
  Object.assign(it, { mode: undefined, drawer: -1, st: null, low, y: low, v: 0, s: g.scale.x, bendK: 0, wx: g.position.x, wz: g.position.z });
  keepOut(it); Object.assign(goals[it.name], { x: it.wx, z: it.wz, vx: 0, vz: 0 });
}
function animSheetIn(it, dt) {   // çekmeceye konan kâğıt tabana süzülür
  const st = it.st, g = it.group; if (!st || st.t >= 1) return;
  st.t = Math.min(1, st.t + dt / .45); const e = ease(st.t);
  g.position.lerpVectors(st.p0, st.p1, e); g.position.y += Math.sin(Math.PI * e) * .04;
  g.quaternion.slerpQuaternions(st.q0, st.q1, e); g.scale.setScalar(st.s0 + (st.s1 - st.s0) * e);
}
function bumpItem(it, v) {
  const b = it.body; if (!b || it.mode !== 'phys' || it.off) return false;
  b.wakeUp(); b.velocity.y += v; b.angularVelocity.x += (Math.random() - .5) * v * 3; b.angularVelocity.z += (Math.random() - .5) * v * 3;
  return true;
}

bulb.castShadow = false; screen.castShadow = false;

// Tıklama için tüm katı nesneler: öndeki nesne arkadakini örter (kapalı çekmecedeki pusula dolabın içinden tutulamaz)
const solids = [];
scene.traverse(o => { if (o.isMesh) solids.push(o); });
function pick() {
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(solids, false)[0];
  return hit ? { name: hit.object.userData.item || null, part: hit.object.userData.part || null } : { name: null, part: null };
}

// İki kemikli ters kinematik: eli verilen dünya noktasına götürür (gövdenin kendi uzayında çözülür).
const _m4 = new THREE.Matrix4(), _v = new THREE.Vector3();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function solveArm(arm, targetWorld, poleL = null) {
  const T = torso.worldToLocal(targetWorld.clone()), S = arm.sh.position;
  const d = T.sub(S), reach = d.length(); let D = clamp(reach, .1, L1 + L2 - .002);
  const dn = d.normalize();
  const pole = poleL ? poleL.clone() : new THREE.Vector3(arm.side * .7, -.5, .45);   // dirseğin gideceği yön (gövde uzayında)
  const p = pole.sub(dn.clone().multiplyScalar(pole.dot(dn))).normalize();
  const a = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
  const u = dn.clone().multiplyScalar(Math.cos(a)).add(p.clone().multiplyScalar(Math.sin(a)));
  const E = u.clone().multiplyScalar(L1), H2 = dn.clone().multiplyScalar(D);
  const f = H2.sub(E).normalize();
  let w = f.clone().sub(u.clone().multiplyScalar(f.dot(u)));
  if (w.lengthSq() < 1e-8) w = p.clone(); w.normalize();
  const Y = u.clone().negate(), Z = w.clone().negate(), X = new THREE.Vector3().crossVectors(Y, Z);
  _m4.makeBasis(X, Y, Z);
  return { q: new THREE.Quaternion().setFromRotationMatrix(_m4), e: Math.acos(clamp(u.dot(f), -1, 1)), reach };
}

// Uzay tozu
const dust = (() => {
  const n = 500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * 14; pos[i * 3 + 1] = Math.random() * 8 - 3; pos[i * 3 + 2] = (Math.random() - .5) * 14; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xBFEFF3, size: .025, transparent: true, opacity: .7, depthWrite: false }));
  scene.add(p); return p;
})();

// Kahve buharı
const steam = [];
const puffTex = canvasTex(64, 64, (ctx) => { const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); });
// kupa dik dururken kahveden ince, sürekli bir buhar yükselir
let steamAcc = 0;
function steamTick(dt) {
  if (reduce || steam.length > 14) return;
  const up = mg.getWorldQuaternion(new THREE.Quaternion()); if (new THREE.Vector3(0, 1, 0).applyQuaternion(up).y < .85) return;
  if ((steamAcc += dt) < .22) return; steamAcc = 0;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, opacity: 0, depthWrite: false, color: 0xF4F8F8 }));
  s.position.set((Math.random() - .5) * .02, .13, (Math.random() - .5) * .02); s.scale.setScalar(.03);
  s.userData = { t: 0, vx: (Math.random() - .5) * .02, soft: true }; mg.add(s); steam.push(s);
}
function puff() {
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, opacity: 0, depthWrite: false }));
    s.position.set((Math.random() - .5) * .03, .1, (Math.random() - .5) * .03); s.scale.setScalar(.04);
    s.userData = { t: -i * .18, vx: (Math.random() - .5) * .03 }; mg.add(s); steam.push(s);
  }
}

// ---------------------------------------------------------------- kamera, boyut
const camBase = new THREE.Vector3();
function resize() {
  const w = innerWidth, h = innerHeight, narrow = w / h < 1;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const dist = narrow ? 6.0 + 2.3 / Math.max(.45, w / h) : 6.0;
  camera.position.copy(LOOK).add(new THREE.Vector3(.62, .52, .6).normalize().multiplyScalar(dist));
  camera.lookAt(LOOK);
  // Masayı yazılardan uzağa kaydır: geniş ekranda sağa, dar ekranda yukarı.
  if (narrow) camera.setViewOffset(w, h, 0, h * .13, w, h); else camera.setViewOffset(w, h, -w * .19, h * .02, w, h);
  camera.updateProjectionMatrix();
  camBase.copy(camera.position);
}
addEventListener('resize', resize); resize();

// ---------------------------------------------------------------- 3B başlık
// "Yapım aşamasında" (iki satır), sandalyenin durduğu görünmez zeminde ayakta duran
// kalın, mat harf bloklarıdır. Her harf gerçek bir katı cisimdir (cannon-es): yer çekimi, sürtünme, birbirine çarpma,
// devrilme, yuvarlanma. Sandalye hareketli bir cisimdir; hızıyla orantılı iter. Harfler durulduktan bir süre sonra
// (sandalye uzaktaysa) havalanıp yerine döner. Birim: 1 = yazı boyu. Yerini ve boyunu layoutTitle() ayarlar.
const titleG = new THREE.Group(); scene.add(titleG);
const TFONT = 480, TDEPTH = .42;   // TFONT: harfin izlendiği tuvaldeki yazı boyu (büyük = daha düzgün kenar)
const FONT3D = `800 ${TFONT}px system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;
const letterM = mat('#EEF3F1', .78);
const gcv = document.createElement('canvas'), gctx = gcv.getContext('2d', { willReadFrequently: true });
function traceLoops(a, W, Hh) {
  const v = (x, y) => (x < 0 || y < 0 || x >= W || y >= Hh) ? 0 : a[(y * W + x) * 4 + 3] / 255;
  const pts = new Map(), segs = [], at = new Map();
  const P = (id, x, y) => { if (!pts.has(id)) pts.set(id, [x, y]); return id; };
  const lerp = (p, q) => (.5 - p) / (q - p);
  for (let y = -1; y < Hh; y++) for (let x = -1; x < W; x++) {
    const tl = v(x, y), tr = v(x + 1, y), br = v(x + 1, y + 1), bl = v(x, y + 1);
    const i = (tl >= .5) | (tr >= .5) << 1 | (br >= .5) << 2 | (bl >= .5) << 3;
    if (i === 0 || i === 15) continue;
    const T = () => P('h' + x + ',' + y, x + lerp(tl, tr), y), B = () => P('h' + x + ',' + (y + 1), x + lerp(bl, br), y + 1);
    const L = () => P('v' + x + ',' + y, x, y + lerp(tl, bl)), R = () => P('v' + (x + 1) + ',' + y, x + 1, y + lerp(tr, br));
    const add = (p, q) => { const k = segs.length; segs.push([p, q]); for (const e of [p, q]) { if (!at.has(e)) at.set(e, []); at.get(e).push(k); } };
    const c = (tl + tr + br + bl) / 4 >= .5;
    switch (i) {
      case 1: case 14: add(L(), T()); break;
      case 2: case 13: add(T(), R()); break;
      case 3: case 12: add(L(), R()); break;
      case 4: case 11: add(R(), B()); break;
      case 6: case 9: add(T(), B()); break;
      case 7: case 8: add(L(), B()); break;
      case 5: if (c) { add(L(), B()); add(T(), R()); } else { add(L(), T()); add(R(), B()); } break;
      case 10: if (c) { add(L(), T()); add(R(), B()); } else { add(L(), B()); add(T(), R()); } break;
    }
  }
  const used = new Uint8Array(segs.length), loops = [];
  for (let k = 0; k < segs.length; k++) {
    if (used[k]) continue;
    const loop = []; let cur = segs[k][0], s = k;
    while (s !== undefined && !used[s]) {
      used[s] = 1; loop.push(pts.get(cur));
      cur = segs[s][0] === cur ? segs[s][1] : segs[s][0];
      s = at.get(cur).find(j => !used[j]);
    }
    if (loop.length > 4) loops.push(simplify(loop, .7));
  }
  return loops;
}
function simplify(loop, eps) {      // Ramer–Douglas–Peucker, kapalı çizgi için
  const keep = new Uint8Array(loop.length); keep[0] = 1;
  let far = 0, fd = -1; loop.forEach((p, i) => { const d = (p[0] - loop[0][0]) ** 2 + (p[1] - loop[0][1]) ** 2; if (d > fd) { fd = d; far = i; } });
  keep[far] = 1;
  const rdp = (i, j) => {
    const [ax, ay] = loop[i], [bx, by] = loop[j % loop.length], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    let m = -1, md = eps;
    for (let k = i + 1; k < j; k++) { const d = Math.abs((loop[k][0] - ax) * dy - (loop[k][1] - ay) * dx) / len; if (d > md) { md = d; m = k; } }
    if (m > 0) { keep[m] = 1; rdp(i, m); rdp(m, j); }
  };
  rdp(0, far); rdp(far, loop.length);
  return loop.filter((_, i) => keep[i]);
}
// yumuşak gölgelendirme: aynı noktadaki yüzlerin normalleri, aralarındaki açı küçükse ortalanır (eğriler ve pahlar pürüzsüz,
// keskin köşeler keskin kalır). ExtrudeGeometry dizinsizdir: her üçgenin kendi köşeleri vardır
function creaseNormals(geo, ang) {
  const pos = geo.attributes.position, n = pos.count, cosA = Math.cos(ang), fn = new Float32Array(n), groups = new Map();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let t = 0; t < n; t += 3) {
    a.fromBufferAttribute(pos, t); b.fromBufferAttribute(pos, t + 1); c.fromBufferAttribute(pos, t + 2);
    c.sub(b); a.sub(b); c.cross(a);                                      // üçgenin normali (alanıyla ağırlıklı); üçgenin 3 yuvasına yazılır
    fn[t] = c.x; fn[t + 1] = c.y; fn[t + 2] = c.z;
    for (let k = 0; k < 3; k++) {
      const key = Math.round(pos.getX(t + k) * 1e4) + ',' + Math.round(pos.getY(t + k) * 1e4) + ',' + Math.round(pos.getZ(t + k) * 1e4);
      let g = groups.get(key); if (!g) groups.set(key, g = []); g.push(t + k);
    }
  }
  const nor = new Float32Array(n * 3), u = new THREE.Vector3(), w = new THREE.Vector3();
  const tri = v => v - v % 3, fnorm = (v, out) => { const t = tri(v); return out.set(fn[t], fn[t + 1], fn[t + 2]); };
  for (const g of groups.values()) for (const v of g) {
    fnorm(v, u); const un = u.clone().normalize(), sum = new THREE.Vector3();
    for (const o of g) { fnorm(o, w); if (w.clone().normalize().dot(un) >= cosA) sum.add(w); }
    sum.normalize(); nor[v * 3] = sum.x; nor[v * 3 + 1] = sum.y; nor[v * 3 + 2] = sum.z;
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
}
// harfi tuvale yazar, kenarını yarım piksel hassas çizgiye çevirir, sonra pahlı (bevel) blok olarak kalınlaştırır
function glyph(ch) {
  gctx.font = FONT3D; const adv = gctx.measureText(ch).width;
  const W = Math.ceil(adv + TFONT * .4), Hh = Math.ceil(TFONT * 1.35), ox = TFONT * .2, base = TFONT * 1.02;
  gcv.width = W; gcv.height = Hh; gctx.font = FONT3D; gctx.fillStyle = '#fff'; gctx.fillText(ch, ox, base);
  const img = gctx.getImageData(0, 0, W, Hh).data;
  const loops = traceLoops(img, W, Hh)
    .map(l => l.map(([x, y]) => new THREE.Vector2((x - ox) / TFONT, (base - y) / TFONT)));
  // dış çizgi ve delikler: bir çizgi kaç çizginin içinde kalıyorsa (tekse delik)
  const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const A = poly[i], B = poly[j]; if ((A.y > p.y) !== (B.y > p.y) && p.x < (B.x - A.x) * (p.y - A.y) / (B.y - A.y) + A.x) c = !c; } return c; };
  const depth = loops.map((l, i) => loops.reduce((n, o, j) => n + (j !== i && inside(l[0], o) ? 1 : 0), 0));
  const shapes = [];
  loops.forEach((l, i) => { if (depth[i] % 2 === 0) shapes.push({ s: new THREE.Shape(l), l, d: depth[i] }); });
  loops.forEach((l, i) => {
    if (depth[i] % 2 === 0) return;
    const host = shapes.filter(o => o.d === depth[i] - 1 && inside(l[0], o.l))[0];
    if (host) host.s.holes.push(new THREE.Path(l));
  });
  const bev = .045;
  const geo = new THREE.ExtrudeGeometry(shapes.map(o => o.s), { depth: TDEPTH - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * .8, bevelOffset: -bev * .8, bevelSegments: 6, curveSegments: 4 });
  creaseNormals(geo, .6);
  geo.computeBoundingBox();
  const bb = geo.boundingBox, cx = (bb.min.x + bb.max.x) / 2;
  geo.translate(-cx, 0, -TDEPTH / 2 + bev);
  // çarpışma: harfin kendi biçimi. Piksel maskesi küçük hücrelere bölünür, dolu hücreler satır satır birleştirilip kutu olur
  const C = Math.round(12 * TFONT / 200), nx = Math.ceil(W / C), ny = Math.ceil(Hh / C), full = [];
  for (let j = 0; j < ny; j++) { full.push([]); for (let i = 0; i < nx; i++) {
    let n = 0, t = 0;
    for (let y = j * C; y < Math.min(Hh, j * C + C); y++) for (let x = i * C; x < Math.min(W, i * C + C); x++) { t++; if (img[(y * W + x) * 4 + 3] > 127) n++; }
    full[j].push(n / t >= .45); } }
  let rects = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (!full[j][i] || (i && full[j][i - 1])) continue;
    let i1 = i; while (i1 + 1 < nx && full[j][i1 + 1]) i1++;
    const prev = rects.find(r => r.i0 === i && r.i1 === i1 && r.j1 === j - 1);
    if (prev) prev.j1 = j; else rects.push({ i0: i, i1, j0: j, j1: j });
  }
  rects = rects.map(r => { const x0 = (r.i0 * C - ox) / TFONT - cx, x1 = ((r.i1 + 1) * C - ox) / TFONT - cx, y1 = (base - r.j0 * C) / TFONT, y0 = (base - (r.j1 + 1) * C) / TFONT;
    return { x: (x0 + x1) / 2, y: (Math.max(0, y0) + y1) / 2, hw: (x1 - x0) / 2, hh: (y1 - Math.max(0, y0)) / 2 }; }).filter(r => r.hh > .005);
  return { geo, adv: adv / TFONT, cx, hw: (bb.max.x - bb.min.x) / 2, top: bb.max.y, rects };
}
// harfin cismi: biçim kutuları, ekrandaki eğiklik (shear) kadar kaydırılmış (çizim ile çarpışma aynı yerde)
function letterShapes(p, sh = 0) {
  const b = p.body; while (b.shapes.length) b.removeShape(b.shapes[0]);
  for (const r of p.rects) { const y = r.y - p.top / 2; b.addShape(new CANNON.Box(new CANNON.Vec3(r.hw, r.hh, p.ht)), new CANNON.Vec3(r.x + sh * y, y, 0)); }
  b.updateMassProperties(); b.aabbNeedsUpdate = true;
}
const pieces = [];
// fizik dünyası titleG'nin kendi uzayındadır (1 = yazı boyu); yer çekimi ölçeğe göre ayarlanır (gerçek 9,81 m/s²)
const phys = new CANNON.World({ allowSleep: true });
phys.broadphase = new CANNON.SAPBroadphase(phys);
phys.solver.iterations = LOW ? 8 : 12;
phys.defaultContactMaterial.friction = .45; phys.defaultContactMaterial.restitution = .12;
phys.addBody(new CANNON.Body({ mass: 0, shape: new CANNON.Plane(), quaternion: new CANNON.Quaternion().setFromEuler(-Math.PI / 2, 0, 0) }));
const chairBody = new CANNON.Body({ type: CANNON.Body.KINEMATIC });
chairBody.allowSleep = false; chairBody.sleepSpeedLimit = 0;   // en yavaş itişte bile uyuyan harfi uyandırır (yoksa harf ayağın içine girer)
phys.addBody(chairBody);
// sandalyenin çarpışma parçaları çizimle birebir aynı ölçülerde (metre, sandalyenin kendi uzayında; cismin merkezi zeminde)
function buildChairShapes(sc) {
  const b = chairBody, u = 1 / sc;
  while (b.shapes.length) b.removeShape(b.shapes[0]);
  const V = (x, y, z) => new CANNON.Vec3(x * u, y * u, z * u);
  for (let i = 0; i < 5; i++) {                         // görseldeki ayaklarla aynı açılar
    const a = i / 5 * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a);
    const q = new CANNON.Quaternion().setFromEuler(0, a + Math.PI / 2, 0);
    b.addShape(new CANNON.Box(V(.12, .01, .015)), V(sn * .12, .05, cs * .12), q);    // ayak kolu: rbox(.24, .02, .03)
    b.addShape(new CANNON.Sphere(.018 * u), V(sn * .23, .02, cs * .23));             // tekerlek: küre .018
  }
  b.addShape(new CANNON.Cylinder(.022 * u, .022 * u, .42 * u, 12), V(0, .27, 0));    // mil
  b.addShape(new CANNON.Box(V(.21, .025, .2)), V(0, .5, 0));                         // oturak: rbox(.42, .05, .4)
  b.addShape(new CANNON.Box(V(.21, .21, .025)), V(0, .8, .22), new CANNON.Quaternion().setFromEuler(-.08, 0, 0));   // sırtlık
  // Ayşe'nin öne uzanan bacakları: yavaş yaklaşınca harflerin içinden geçmesin (uyluk, baldır, ayakkabı; iki bacak birlikte)
  b.addShape(new CANNON.Box(V(.14, .055, .17)), V(0, .6, -.2));      // uyluklar
  b.addShape(new CANNON.Box(V(.135, .235, .045)), V(0, .37, -.375)); // baldırlar
  b.addShape(new CANNON.Box(V(.14, .045, .09)), V(0, .095, -.43));   // ayakkabılar
  b.cr = .55 * u; b.updateBoundingRadius(); b.aabbNeedsUpdate = true;
}
// root: cismin merkezi (fizikten gelir) · shear: ekranda dik görünme düzeltmesi · obj: harfin kendisi
function addPiece(obj, x, z, hw, ht, top, line, mass = 1, build = null, damp = [.05, .08]) {
  const root = new THREE.Group(), shear = new THREE.Group();
  shear.matrixAutoUpdate = false; shear.add(obj); root.add(shear); titleG.add(root);
  obj.position.y = -top / 2;
  obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const body = new CANNON.Body({ mass, linearDamping: damp[0], angularDamping: damp[1], sleepSpeedLimit: .15, sleepTimeLimit: .4 });
  if (build) build(body); else body.addShape(new CANNON.Box(new CANNON.Vec3(hw, top / 2, ht)));
  phys.addBody(body);
  pieces.push({ root, shear, obj, body, hx0: x, hx: x, hz: z, hw, ht, top, line, mode: 'phys', away: 0, t: 0, i: pieces.length });
}
function addLine(text, z, line) {
  let pen = 0;
  for (const ch of text) {
    if (ch === ' ') { pen += .26; continue; }
    const g = glyph(ch);
    addPiece(new THREE.Mesh(g.geo, letterM), pen + g.cx, z, g.hw, TDEPTH / 2, g.top, line);
    const p = pieces[pieces.length - 1]; p.rects = g.rects; letterShapes(p);
    pen += g.adv - .01;
  }
  return pen;
}
// satırlar derinlikte dizilir: arkadaki kamera açısından yukarıda görünür
const LINE_GAP = 2.2;
let lineGap = LINE_GAP;   // telefonda daha sık (layoutTitle ayarlar)
const line2W = addLine('aşamasında', 0, 2);
const line1W = addLine('Yapım', -LINE_GAP, 1);
// yazı canlı: birkaç saniyede bir harfler soldan sağa sırayla küçük bir zıplama yapar (dalga). Zıplama fiziğin kendisiyle:
// harfe yalnızca yukarı hız verilir, yer çekimiyle yerine iner; sandalye yakındaysa ya da harf yerinde değilse atlanır
const titleWave = { t: 2, n: 0, every: 4.5, h: .32 };
pieces.slice().sort((a, b) => a.line - b.line || a.hx0 - b.hx0).forEach((p, k) => { p.wd = k * .085; p.wn = 0; });
// gölge yakalayıcı: zemin görünmez, yalnızca harflerin (ve sandalyenin) gölgesi düşer
const titleFloor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: .32 }));
titleFloor.material.onBeforeCompile = sh => {   // zeminin kenarı görünmesin: gölge kenarlara doğru söner
  sh.vertexShader = 'varying vec2 vFP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFP = position.xy;');
  sh.fragmentShader = 'varying vec2 vFP;\n' + sh.fragmentShader.replace('#include <fog_fragment>',
    'gl_FragColor.a *= (1.0 - smoothstep(.38, .5, abs(vFP.x))) * (1.0 - smoothstep(.38, .5, abs(vFP.y)));\n#include <fog_fragment>');
};
titleFloor.rotation.x = -Math.PI / 2; titleFloor.receiveShadow = true; titleFloor.position.y = .001; titleG.add(titleFloor);

const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), titleRay = new THREE.Raycaster();
const lineOff = [0, 0, 0];
function titleBox() {     // başlığın titleG içindeki kapsayıcı köşeleri
  const x0 = Math.min(0, lineOff[1]) - .1, x1 = Math.max(line2W, line1W + lineOff[1]) + .1;
  const z0 = -lineGap - TDEPTH, z1 = TDEPTH / 2 + .05, out = [];
  for (const x of [x0, x1]) for (const z of [z0, z1]) for (const y of [0, 1]) out.push(new THREE.Vector3(x, y, z));
  return out;
}
const TITLE_GAP_N = 1.45, TITLE_TILT_N = -.24;   // telefon: satır aralığı (harf boyu cinsinden) ve dikleşme açısı
function layoutTitle() {
  const w = innerWidth, h = innerHeight, narrow = w < 720;
  // telefonda: satırlar birbirine yakın, harfler kameraya doğru biraz dik; yazı alttaki bilgi satırının üstünde biter
  const foot = document.querySelector('.bottom')?.getBoundingClientRect().top || h - 104;
  // bilgisayarda: eski alanın 1,25 katı genişlikte, tabanı biraz yukarıda (masadan geriye doğru); sol alttan başlar
  // geniş ve alçak ekranda (ör. 1920×900) yazı yalnızca genişliğe göre büyürse sahneye göre devleşir ve sandalyeye uzanır: yüksekliğe göre de sınırlı
  const dl = Math.max(36, w * .025), dw = Math.min((w * .47 - Math.max(64, w * .036)) * 1.25, w * .66 - dl, h * .85);
  // telefonda yazı masaya yaklaşsın diye yukarı alınır; bilgisayarda alttaki bilgi satırından biraz uzak durur
  const up = narrow ? h * .075 : 0;
  const R = narrow ? { l: 22, r: w - 22, t: h * .6 - up, b: Math.min(h - 104, foot - 18) - up } : { l: dl, r: dl + dw, t: h * .22, b: Math.min(h * .93, foot - 46) };
  lineGap = narrow ? TITLE_GAP_N : LINE_GAP;
  const tilt = narrow ? TITLE_TILT_N : 0, ct = Math.cos(tilt), st = Math.sin(tilt);
  for (const p of pieces) if (p.line === 1) p.hz = -lineGap;
  camera.updateMatrixWorld();
  const sp = p => { const q = p.clone().project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
  const L = (x, y, z) => sp(titleG.localToWorld(new THREE.Vector3(x, y, z)));
  const at = (x, y) => { titleRay.setFromCamera(new THREE.Vector2(x / w * 2 - 1, 1 - y / h * 2), camera); return titleRay.ray.intersectPlane(floorPlane, new THREE.Vector3()); };
  let P = at(R.l + 40, R.b - 20) || new THREE.Vector3(-2, 0, 2), sc = .35;
  for (let k = 0; k < 8; k++) {
    // başlık kameraya döner (yazı kameradan bakınca düz okunur); arkadaki satırlar ekranda sola hizalanır
    // yazının tabanı ekranda yatay kalsın diye açı aranır (kameraya dönük açının ±22° yakınında, yazı okunur kalsın)
    const face = Math.atan2(camera.position.x - P.x, camera.position.z - P.z);
    let yaw = face, best = 1e9;
    for (let a = face - .38; a <= face + .38; a += .01) {
      const [x0, y0] = sp(P), [x1, y1] = sp(P.clone().add(new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(sc * 3)));
      const sl = x1 > x0 ? Math.abs((y1 - y0) / (x1 - x0)) : 1e9;
      if (sl < best) { best = sl; yaw = a; }
    }
    titleG.rotation.y = yaw;
    titleG.position.set(P.x, 0, P.z); titleG.scale.setScalar(sc); titleG.updateMatrixWorld(true);
    // ekranda: satır başları aynı hizada, harflerin dikleri dik (kamera aşağı baktığı için kenarda yatık görünürler)
    for (let j = 0; j < 3; j++) {
      const ppx = L(1, 0, 0)[0] - L(0, 0, 0)[0], x2 = L(0, 0, 0)[0];
      lineOff[1] += (x2 - L(lineOff[1], 0, -lineGap)[0]) / ppx;
    }
    for (const p of pieces) p.hx = p.hx0 + lineOff[p.line];
    let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
    for (const p of pieces) for (const c of [[-1, 0, 1], [-1, 1, 1], [1, 0, 1], [1, 1, -1], [-1, 1, -1]]) {
      const dy = c[1] * p.top, dz = c[2] * p.ht;   // dikleştirilmiş harfin köşesi
      const [x, y] = L(p.hx + c[0] * p.hw, dy * ct - dz * st, p.hz + dy * st + dz * ct); bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
    const f = Math.min((R.r - R.l) / (bx1 - bx0), (R.b - R.t) / (by1 - by0));
    if (k < 7) sc *= clamp(f, .6, 1.6);
    const a = sp(P), Q = at(a[0] + (R.l - bx0) * (k < 7 ? f : 1), a[1] + (R.b - by1) * (k < 7 ? f : 1));
    if (Q) P = Q;
  }
  titleG.position.set(P.x, 0, P.z); titleG.updateMatrixWorld(true);
  { const c = [line2W / 2, 0, -lineGap / 2], a = L(...c), u = L(c[0], 1, c[2]), r = L(c[0] + 1, 0, c[2]);
    const k = -(u[0] - a[0]) / (r[0] - a[0]); const M = new THREE.Matrix4().set(1, k * .5, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    // telefonda kamera yukarıdan bakar, harfler basık görünür: tabanlarından kameraya doğru biraz dikleşirler
    const _t = new THREE.Matrix4();
    for (const p of pieces) {
      p.shear.matrix.copy(M);
      if (tilt) p.shear.matrix.multiply(_t.makeTranslation(0, -p.top / 2, 0)).multiply(_t.makeRotationX(tilt)).multiply(_t.makeTranslation(0, p.top / 2, 0));
      if (p.rects) letterShapes(p, k * .5);
    } }
  // fizik: gerçek yer çekimi bu ölçekte, harfler yerlerine; sandalye cismi sandalyenin boyunda
  phys.gravity.set(0, -9.81 / sc, 0);
  for (const p of pieces) placeHome(p);
  // sandalye cismi parçalı: beş ayağın her biri (kol + tekerlek) ayrı, ortada mil ve oturak; cisim sandalyeyle birlikte döner
  buildChairShapes(sc);
  // sandalye başlığa kadar (ve biraz ötesine) gidebilsin
  const bx = titleBox();
  const g = goals.girl; g.hx = 1.35; g.hz = 1.3;
  for (const c of bx) { const q = titleG.localToWorld(c.clone()); g.hx = Math.max(g.hx, Math.abs(q.x) + .35); g.hz = Math.max(g.hz, q.z + .35); }
  // gölge zemini başlığı ve sandalyenin gidebildiği her yeri kapsar, kenarlarda yumuşakça söner; güneşin gölge alanı da öyle
  const cs = [...bx], pad = .8;
  for (const x of [-g.hx - pad, g.hx + pad]) for (const z of [g.zmin - pad, g.hz + pad]) cs.push(titleG.worldToLocal(new THREE.Vector3(x, 0, z)));
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const c of cs) { x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); z0 = Math.min(z0, c.z); z1 = Math.max(z1, c.z); }
  titleFloor.scale.set(x1 - x0, z1 - z0, 1); titleFloor.position.set((x0 + x1) / 2, .001, (z0 + z1) / 2);
  const lc = new THREE.Object3D(); lc.position.copy(sun.position); lc.lookAt(sun.target.position); lc.updateMatrixWorld();
  let ext = 2.4; for (const c of cs) { const q = lc.worldToLocal(titleG.localToWorld(c.clone())); ext = Math.max(ext, Math.abs(q.x) + .3, Math.abs(q.y) + .3); }
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 20 }); sun.shadow.camera.updateProjectionMatrix();
}
addEventListener('resize', layoutTitle); layoutTitle();

function placeHome(p) {
  const b = p.body;
  b.type = CANNON.Body.DYNAMIC; b.mass = b.mass || 1; b.updateMassProperties();
  b.position.set(p.hx, p.top / 2 + .002, p.hz); b.quaternion.set(0, 0, 0, 1);
  b.velocity.setZero(); b.angularVelocity.setZero(); b.sleep();
  p.mode = 'phys'; p.away = 0;
}
const _cl = new THREE.Vector3(), _hq = new CANNON.Quaternion(), _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion();
let chairPrev = null;
function updateTitle(dt) {
  titleG.position.y = items.desk.y;                              // masa ile birlikte süzülür
  titleG.updateMatrixWorld();
  // sandalye: konumu her karede sandalyeden gelir, hızı da verilir ki çarptığı harfe gerçekten itme aktarsın
  gc.getWorldPosition(_cl); _cl.y = titleG.position.y; titleG.worldToLocal(_cl);
  const cb = chairBody, yaw = gc.rotation.y - titleG.rotation.y;   // başlığın kendi uzayında
  if (!chairPrev || dt <= 0) { cb.position.set(_cl.x, 0, _cl.z); cb.velocity.setZero(); cb.quaternion.setFromEuler(0, yaw, 0); cb.angularVelocity.setZero(); }
  else {
    cb.velocity.set((_cl.x - cb.position.x) / dt, 0, (_cl.z - cb.position.z) / dt);
    let dy = yaw - chairPrev.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    cb.angularVelocity.set(0, dy / dt, 0);                       // dönerken ayaklar da harfleri iter
  }
  chairPrev = { yaw };
  if (dt > 0) { if (LOW) phys.step(1 / 120, dt, 4); else phys.step(1 / 240, dt, 12); }
  if ((titleWave.t += dt) > titleWave.every) { titleWave.t = 0; titleWave.n++; }
  cb.position.y = 0; cb.quaternion.setFromEuler(0, yaw, 0);
  const cr = cb.cr || 1;
  for (const p of pieces) {
    const b = p.body;
    if (p.mode === 'phys') {
      // yerinden oynadı mı, duruldu mu, sandalye uzakta mı → bir süre sonra yerine dön
      const off = Math.hypot(b.position.x - p.hx, b.position.z - p.hz, b.position.y - p.top / 2) + (1 - Math.abs(b.quaternion.w)) * 4;
      const still = b.sleepState === CANNON.Body.SLEEPING || (b.velocity.length() < .2 && b.angularVelocity.length() < .3);
      const chairFar = Math.hypot(cb.position.x - p.hx, cb.position.z - p.hz) > cr + p.hw + .8 && Math.hypot(cb.position.x - b.position.x, cb.position.z - b.position.z) > cr + p.hw + .3;
      if (off > .03 && still && chairFar) p.away += dt; else if (off <= .03) p.away = 0;
      if (!reduce && titleWave.t >= p.wd && p.wn !== titleWave.n) {
        p.wn = titleWave.n;
        if (off <= .03 && still && chairFar) { b.wakeUp(); b.velocity.set(0, Math.sqrt(2 * -phys.gravity.y * titleWave.h), 0); b.angularVelocity.setZero(); }
      }
      if (b.position.y < -5 || p.away > 3.5 + p.i * .05) {
        p.mode = 'ret'; p.t = 0; p.from = b.position.clone(); _q0.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w); p.fq = _q0.clone();
        b.type = CANNON.Body.KINEMATIC; b.velocity.setZero(); b.angularVelocity.setZero(); b.wakeUp();
      }
    } else {
      // dönüş: hafif bir yay çizerek havalanır, dönerek ayağa kalkar, yerine konar
      p.t = Math.min(1, p.t + dt / 1.1);
      const e = p.t * p.t * (3 - 2 * p.t);
      b.position.set(p.from.x + (p.hx - p.from.x) * e, p.from.y + (p.top / 2 + .002 - p.from.y) * e + Math.sin(Math.PI * e) * .9, p.from.z + (p.hz - p.from.z) * e);
      _q1.copy(p.fq).slerp(_q0.identity(), e); b.quaternion.set(_q1.x, _q1.y, _q1.z, _q1.w);
      if (p.t >= 1) placeHome(p);
    }
    p.root.position.set(b.position.x, b.position.y, b.position.z);
    p.root.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
  }
}

// ---------------------------------------------------------------- imleç, sürükleme, havalanma
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9);
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DESK_Y);
const hitP = new THREE.Vector3();
let pointerIn = false, hoverName = null, H = 0, down = null, mouseXZ = null, px = 0, py = 0, drag = null;

const setNdc = e => { px = e.clientX; py = e.clientY; ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); };
// imlecin masa yüzeyindeki noktası, masanın kendi (yerel) uzayında
// y: düzlemin yüksekliği (varsayılan masa yüzeyi; sandalye zeminde sürüklenir: başlığa gerçekten varabilsin)
function deskPoint(y = DESK_Y) {
  ray.setFromCamera(ndc, camera);
  desk.updateWorldMatrix(true, false);
  plane.constant = -(y + items.desk.y);
  if (!ray.ray.intersectPlane(plane, hitP)) return null;
  return desk.worldToLocal(hitP.clone());
}
// imleç açık bir çekmecenin tablasının üstündeyse: o çekmece ve tabla hizasındaki nokta (masa uzayında)
function drawerPoint() {
  for (let i = 0; i < drawers.length; i++) {
    const d = drawers[i]; if (d.open < .12) continue;
    const p = deskPoint(d.g.position.y + TRAY_Y + .06); if (!p) continue;
    const lx = p.x - d.g.position.x, lz = p.z - d.g.position.z;
    if (Math.abs(lx) < .2 && lz < .03 && lz > -d.open - .02) return { i, p };
  }
  return null;
}
const angleTo = (cx, cz, p) => Math.atan2(-(p.x - cx), -(p.z - cz));   // yerel −z (kuzey) bu yöne bakarsa açı

// pusulanın merkezi, masanın yerel uzayında (çekmecede de, masada da)
const _cpw = new THREE.Vector3();
function cpCenter() { cp.getWorldPosition(_cpw); return desk.worldToLocal(_cpw.clone()); }
// taşınan pusula imlecin altındaki yüzeyin (masa, çekmece, kitap…) biraz üstünde gezer;
// imleç boşluğa çıkınca masa yüksekliğinin biraz üstündeki düzlemde kalır
const carryPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let cpMeshes = null;
function carryPoint(out) {
  ray.setFromCamera(ndc, camera);
  if (!cpMeshes) { cpMeshes = new Set(); cp.traverse(o => { if (o.isMesh) cpMeshes.add(o); }); }
  const hit = ray.intersectObjects(solids, false).find(h => !cpMeshes.has(h.object) && h.face && h.face.normal.y > .5);
  if (hit) return out.copy(hit.point).add(new THREE.Vector3(0, .1, 0));
  carryPlane.constant = -(DESK_Y + items.desk.y + .12);
  return ray.ray.intersectPlane(carryPlane, out);
}

const HOLD_MS = 220;
canvas.addEventListener('pointermove', e => {
  if (insp.name) { inspMove(e); return; }   // yakın bakış: eşyayı çevir
  pointerIn = true; setNdc(e);
  if (!drag) return;
  if (drag.pending && down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) drag.pending = false;
  if (drag.type === 'carry') { carryPoint(carry.target); return; }
  if (drag.sheetIn) { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 10) return; drag.sheetIn = false; takeOutSheet(items[drag.type]); }
  if (SHEETS.includes(drag.type)) {   // kâğıt açık çekmecenin üstüne geldi: kenarda bükülmez, düz olarak çekmecenin ağzına iner
    const sp = drag.sp = drawerPoint(), it = items[drag.type];
    if (sp && !it.low) { it.low = drawers[sp.i].g.position.y + TRAY_Y + .03 - it.baseY; it.bendK = 0; }
  }
  const p = deskPoint(drag.type === 'girl' ? 0 : items[drag.type]?.low ? DESK_Y + items[drag.type].y : DESK_Y); if (!p) return;
  if (drag.type === 'girl') {   // tutulan nokta yavaşça sandalyenin zemindeki merkezine kayar: imleç nereye giderse sandalye oraya varır
    const now = performance.now(), k = Math.exp(-(now - (drag.t ?? now)) / 450); drag.t = now; drag.dx *= k; drag.dz *= k;
  }
  const dp = drag.target && items[drag.type]?.body ? drawerPoint() : null;
  drag.lowY = dp ? drawers[dp.i].g.position.y + .12 + items[drag.type].com : null;   // çekmecenin ağzına iner
  if (dp) drag.target.set(dp.p.x, 0, dp.p.z);
  else if (drag.target) {
    drag.target.set(clamp(p.x + drag.dx, -DESK_HX - .9, DESK_HX + .9), 0, clamp(p.z + drag.dz, -DESK_HZ - .9, DESK_HZ + .9));   // masanın dışına da taşınabilir: orada bırakılan uzayda süzülür
  } else if (goals[drag.type]) {
    const g = goals[drag.type], lo = items[drag.type].low ? .9 : 0;   // alçakta tutulan kâğıt masanın dışında da gezer
    g.x = clamp(p.x + drag.dx, -(lo ? DESK_HX + lo : g.hx), lo ? DESK_HX + lo : g.hx); g.z = clamp(p.z + drag.dz, lo ? -DESK_HZ - lo : g.zmin ?? -g.hz, lo ? DESK_HZ + lo : g.hz);
    if (drag.sp) { g.x = drag.sp.p.x; g.z = drag.sp.p.z; }   // çekmecenin üstünde: imlecin altındaki tabla noktası
  } else if (drag.type === 'compass') {
    const c = cpCenter(), a = angleTo(c.x, c.z, p);
    let d = a - drag.last; d = Math.atan2(Math.sin(d), Math.cos(d)); drag.last = a; drag.yaw += d;
  }
});
canvas.addEventListener('pointerleave', () => { if (!drag && !insp.name) { pointerIn = false; ndc.set(9, 9); setHover(null); } });
// alçaktaki kâğıt masanın (ve altındaki dolabın) dış çizgisinin dışında kalır
function keepOut(it) {
  const ex = sheetExt(it, 'x') + .01, ez = sheetExt(it, 'z') + .01, px = DESK_HX + ex - Math.abs(it.wx), pz = DESK_HZ + ez - Math.abs(it.wz);
  if (px <= 0 || pz <= 0) return;
  if (px < pz) it.wx = (Math.sign(it.wx) || 1) * (DESK_HX + ex); else it.wz = (Math.sign(it.wz) || 1) * (DESK_HZ + ez);
}
// alçakta bırakılan kâğıt olduğu yerden düşmeye devam eder (masanın üstüne ışınlanmaz)
function dropLow(it) {
  const g = it.group, ax = Math.abs(g.position.x) - DESK_HX >= Math.abs(g.position.z) - DESK_HZ ? 'x' : 'z';
  it.low = 0; it.bendK = 0; it.toss = false;
  it.fly = { phase: 'fall', ax, sg: Math.sign(g.position[ax]) || 1, t: 0, ret: null, u: 0, v: new THREE.Vector3(0, -.05, 0),
    w: new THREE.Vector3((Math.random() - .5) * .6, (Math.random() - .5) * .4, (Math.random() - .5) * .6) };
  enterSpace(it);
}
function catchInAir(it) {
  if (!it) return false;
  if (it.body && it.mode === 'ret' && it.fromSpace) {             // yerine dönerken yakalandı: fizik geri gelir
    const b = it.body; it.mode = 'phys'; it.fromSpace = false; it.tipT = 0;
    b.type = CANNON.Body.DYNAMIC; b.velocity.setZero(); b.angularVelocity.setZero(); b.wakeUp();
    it.rising = b.position.y < DESK_Y + it.com;                     // masanın altındaysa üstüne çıkana dek çarpışmaz
    b.collisionResponse = !it.rising;
  } else if (it.body && it.mode === 'phys' && it.space) {
    it.space = null; it.body.velocity.setZero(); it.body.angularVelocity.scale(.3, it.body.angularVelocity);
  } else if (it.fly) {                                               // uçan kâğıt: olduğu yerden masaya doğru ele gelir
    const g = it.group, w = a => Math.atan2(Math.sin(a), Math.cos(a)), gl = goals[it.name];
    const e = new THREE.Euler().setFromQuaternion(g.quaternion, 'YXZ');
    g.rotation.set(0, e.y, 0);
    Object.assign(it, { fly: null, toss: false, catchFrom: g.position.clone(), catchT: 0, rx: w(e.x), rz: w(e.z), vrx: 0, vrz: 0, v: 0, ox: 0, oz: 0,
      y: Math.max(0, g.position.y - it.baseY), wx: clamp(g.position.x, -gl.hx, gl.hx), wz: clamp(g.position.z, -gl.hz, gl.hz) });
    const low = g.position.y - it.baseY;
    if (low < -.03) {   // masanın altında yakalandı: olduğu yükseklikte, mobilyaya girmeden elde kalır
      Object.assign(it, { low, y: low, bendK: 0, wx: g.position.x, wz: g.position.z }); keepOut(it);
    }
    Object.assign(gl, { x: it.wx, z: it.wz, vx: 0, vz: 0 });
  } else return false;
  return true;
}
canvas.addEventListener('pointerdown', e => {
  if (insp.name) { inspDown(e); return; }
  setNdc(e); pointerIn = true; down = [e.clientX, e.clientY];
  const { name, part } = pick();
  const p = deskPoint();
  // havada yakala: uzayda süzülen ya da yerine dönen eşya tutulunca hemen ele gelir
  const caught = name && catchInAir(items[name]);
  if (items[name]?.mode === 'drawer' && SHEETS.includes(name)) {   // çekmecedeki kâğıt: sürüklenince çıkar, tıklanınca yakından bakılır
    drag = { type: name, dx: 0, dz: 0, sheetIn: true };
  } else if (items[name]?.mode === 'drawer') {          // çekmecedeki eşya: tutulup çıkarılır
    const it = items[name]; takeOut(it); const b = it.body;
    drag = { type: name, dx: 0, dz: 0, target: new THREE.Vector3(b.position.x, 0, b.position.z), fromDrawer: true };
  } else if (p && items[name]?.body && items[name].mode === 'phys' && !items[name].off) {   // katı cisim: yakalanır, taşınır, fırlatılır
    // taşıma kısa bir basılı tutmadan (ya da belirgin bir sürüklemeden) sonra başlar; hemen bırakılırsa yalnızca tıklamadır
    const b = items[name].body; drag = { type: name, dx: b.position.x - p.x, dz: b.position.z - p.z, target: new THREE.Vector3(b.position.x, 0, b.position.z), pending: !caught, t0: performance.now() };
  } else if (p && goals[name] && !items[name].fly && !(name === 'mug' && sip.t >= 0)) {   // kahve molasındaki kupa elden alınmaz
    const q = name === 'girl' ? deskPoint(0) || p : items[name].low ? deskPoint(DESK_Y + items[name].y) || p : p;
    const it = items[name]; drag = { type: name, dx: it.wx - q.x, dz: it.wz - q.z };
  } else if (name === 'compass' && (cpState === 'lost' || cpState === 'homing')) {
    pickUpCompass();   // uzaya süzülürken yakalandı
  } else if (name === 'compass' && (cpState === 'desk' || cpState === 'drawer')) {
    if (part === 'handle' && p) { const c = cpCenter(); drag = { type: 'compass', last: angleTo(c.x, c.z, p), yaw: cp.rotation.y }; }
    else pickUpCompass();
  }
  if (drag) { canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
});
canvas.addEventListener('pointerup', e => {
  if (insp.name) { inspUp(e); return; }
  const moved = down ? Math.hypot(e.clientX - down[0], e.clientY - down[1]) : 99;
  const wasDrag = drag; drag = null; canvas.style.cursor = hoverName ? 'grab' : '';
  if (wasDrag) {
    const it = wasDrag.target && items[wasDrag.type];
    if (wasDrag.pending) { if (moved < 8) act(wasDrag.type); return; }   // basılı tutulmadan bırakıldı: tıklama
    if (it?.body && it.mode === 'phys') it.settleT = 3;   // bırakıldığı yere otursun
    if (it?.body && it.mode === 'phys') {        // açık çekmecenin üstünde bırakıldı: çekmeceye konur
      const b = it.body, di = drawerUnder(b.position.x, b.position.z);
      if (di >= 0 && storeItem(it, di)) return;
      if (di >= 0) say('girl', 'Bu çekmecede yer kalmadı.', 2200);
      if (it.rising) { it.rising = false; b.collisionResponse = true; startReturn(it, it.home.p, it.home.q); return; }   // çekmeceden çıkmadan bırakıldı: yerine uçar
      if (wasDrag.fromDrawer) return;
    }
    if (wasDrag.sheetIn) { act(wasDrag.type); return; }   // çekmecedeki kâğıda yalnızca tıklandı
    if (SHEETS.includes(wasDrag.type) && moved >= 8) {     // açık çekmecenin üstünde bırakılan kâğıt çekmeceye konur
      const gl = goals[wasDrag.type], di = wasDrag.sp ? wasDrag.sp.i : drawerUnder(gl.x, gl.z);
      if (di >= 0) { storeSheet(items[wasDrag.type], di); return; }
    }
    if (items[wasDrag.type]?.low) { dropLow(items[wasDrag.type]); return; }
    if (SHEETS.includes(wasDrag.type)) { const g = goals[wasDrag.type]; items[wasDrag.type].toss = Math.abs(g.x) > DESK_HX || Math.abs(g.z) > DESK_HZ; }
    if (goals[wasDrag.type] && !wasDrag.target && moved < 8) act(wasDrag.type);   // sürüklenmeden bırakıldı: tıklama sayılır
    if (wasDrag.type === 'carry') dropCompass(moved < 8);
    return;
  }
  if (moved > 8) return;
  const { name } = pick();
  if (name) act(name);
  if (e.pointerType !== 'mouse') setTimeout(() => { if (!drag) { pointerIn = false; setHover(null); } }, 1400);
});

// ---- pusulayı al, taşı, bırak
function setCompassOpacity(o) {
  cp.traverse(m => { if (m.isMesh) { m.material.transparent = o < 1; m.material.opacity = o; m.castShadow = o > .5; } });
}
const origin = { parent: null, pos: new THREE.Vector3(), rotY: 0, state: 'drawer' };
function pickUpCompass() {
  Object.assign(origin, { parent: cp.parent, state: cpState, rotY: cp.rotation.y }); origin.pos.copy(cp.position);
  cpState = 'held'; items.compass.off = true;
  scene.attach(cp);
  carry.target.copy(cp.position).add(new THREE.Vector3(0, .1, 0));   // önce olduğu yerden hafifçe kalkar
  carry.v.set(0, 0, 0); carry.prev.copy(cp.position);
  drag = { type: 'carry' };
}
function dropCompass(justClicked) {
  if (justClicked && (origin.state === 'lost' || origin.state === 'homing')) {   // süzülürken tıklayıp yakaladın: en yakın masa kenarına iner
    desk.attach(cp);
    cp.position.x = clamp(cp.position.x, -DESK_HX + .12, DESK_HX - .12);
    cp.position.z = clamp(cp.position.z, -DESK_HZ + .12, DESK_HZ - .12);
    cp.position.y = Math.max(cp.position.y, DESK_Y + .05);
    Object.assign(fall, { vy: 0, ty: DESK_Y, dest: 'desk' });
    cpState = 'falling';
    return;
  }
  if (justClicked) {   // yalnızca tıklandı: aldığı yere geri iner
    origin.parent.attach(cp);
    Object.assign(fall, { vy: 0, ty: origin.pos.y, dest: origin.state === 'desk' ? 'desk' : 'drawer' });
    cp.position.x = origin.pos.x; cp.position.z = origin.pos.z;
    cpState = 'falling';
    return;
  }
  const w = cp.getWorldPosition(new THREE.Vector3());
  desk.updateWorldMatrix(true, true);
  const dl = desk.worldToLocal(w.clone());
  // açık çekmecelerden pusulanın tam üstünde durduğu tabla (üst üste açıksa, yüksekliği en yakın olan)
  let inDrawer = -1, best = Infinity;
  drawers.forEach((d, i) => {
    if (d.open < .15) return;
    const l = d.g.worldToLocal(w.clone());
    if (Math.abs(l.x) < .15 && l.z < -.08 && l.z > -d.open - .02) {
      const dy = Math.abs(l.y - TRAY_Y - .1); if (dy < best) { best = dy; inDrawer = i; }
    }
  });
  if (Math.abs(dl.x) < DESK_HX - .06 && Math.abs(dl.z) < DESK_HZ - .06) {
    desk.attach(cp); Object.assign(fall, { vy: 0, ty: DESK_Y, dest: 'desk' });
  } else if (inDrawer >= 0) {
    drawers[inDrawer].g.attach(cp); cpDrawer = inDrawer; Object.assign(fall, { vy: 0, ty: TRAY_Y, dest: 'drawer' });
  } else {
    // masanın dışı: uzay. Fırlatıldığı yöne süzülüp kaybolur (sayfa yenilenene kadar).
    cpState = 'lost'; lost.t = 0;
    lost.v.copy(carry.v).multiplyScalar(.45).add(new THREE.Vector3(0, .06, 0));
    if (lost.v.length() < .12) lost.v.add(w.clone().sub(new THREE.Vector3(0, w.y, 0)).normalize().multiplyScalar(.12));
    setCompassOpacity(1);
    return;
  }
  cpState = 'falling';
}
function updateCompass(dt) {
  if (cpState === 'held') {
    // imleci biraz geriden, ağırlıklı izler; hızına göre sallanır
    carry.v.addScaledVector(carry.target.clone().sub(cp.position).multiplyScalar(60).sub(carry.v.clone().multiplyScalar(12)), dt);
    cp.position.addScaledVector(carry.v, dt);
    cp.rotation.x += ((-carry.v.z * .9) - cp.rotation.x) * Math.min(1, dt * 8);
    cp.rotation.z += ((carry.v.x * .9) - cp.rotation.z) * Math.min(1, dt * 8);
  } else if (cpState === 'falling') {
    // diğer eşyalarla aynı yer çekimiyle iner, bir iki küçük sekmeyle oturur
    fall.vy -= 9.81 * dt; cp.position.y += fall.vy * dt;
    cp.rotation.x *= 1 - Math.min(1, dt * 6); cp.rotation.z *= 1 - Math.min(1, dt * 6);
    if (cp.position.y <= fall.ty) {
      cp.position.y = fall.ty;
      if (fall.vy < -.2) fall.vy = -fall.vy * .3;
      else {
        cp.rotation.x = cp.rotation.z = 0;
        if (fall.dest === 'desk') {
          const it = items.compass; Object.assign(it, { wx: cp.position.x, wz: cp.position.z, baseY: DESK_Y, y: 0, v: 0, rx: 0, rz: 0, vrx: 0, vrz: 0, ox: 0, oz: 0, off: false });
          cpState = 'desk';
        } else cpState = 'drawer';
      }
    }
  } else if (cpState === 'lost') {
    lost.t += dt;
    lost.v.y -= G_SPACE * dt;   // uzayda diğer eşyalarla aynı (azalmış) yer çekimi
    cp.position.addScaledVector(lost.v, dt);
    cp.rotation.x += dt * .7; cp.rotation.z += dt * .45; cp.rotation.y += dt * .3;
    // ekranın dışına çıkana kadar sahnede kalır ve yakalanabilir; çıkınca hızla süzülerek masaya döner
    const sp = cp.getWorldPosition(new THREE.Vector3()).project(camera);
    if (Math.abs(sp.x) > 1.08 || Math.abs(sp.y) > 1.08 || sp.z > 1 || lost.t > SPACE_MAX_T) {
      desk.attach(cp); cpState = 'homing';
      const path = returnPath(cp.position, CP_HOME);
      Object.assign(homing, { t: 0, path, dur: pathDur(path), q0: cp.quaternion.clone() });
    }
  } else if (cpState === 'homing') {
    homing.t = Math.min(1, homing.t + dt / homing.dur); const e = ease(homing.t);
    cp.position.copy(homing.path.getPointAt(e));
    cp.quaternion.slerpQuaternions(homing.q0, CP_HOME_Q, e);
    if (homing.t >= 1) { Object.assign(fall, { vy: 0, ty: DESK_Y, dest: 'desk' }); cpState = 'falling'; }
  }
}

const DRAGGABLE = new Set(['pad', 'mouse', 'compass', 'girl', 'keyboard', 'screen', 'globe', 'map', 'mug', 'books', 'lamp', 'note']);
function setHover(name) {
  if (hoverName === name) return;
  hoverName = name; if (!drag) canvas.style.cursor = name ? (DRAGGABLE.has(name) ? 'grab' : 'pointer') : '';
}

function updatePointer() {
  if (!pointerIn) { mouseXZ = null; return; }
  mouseXZ = deskPoint();
  if (!drag) setHover(pick().name);
}

const PROX_R = .45;   // imlecin eşyaları etkilediği yarıçap (m)
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function physics(dt, t) {
  // H: imleç masanın çevresindeyse 1, uzaktaysa 0 (yavaşça değişir)
  const over = drag || (mouseXZ && Math.abs(mouseXZ.x) < 1.3 && Math.abs(mouseXZ.z) < .95);
  H += ((over ? 1 : 0) - H) * Math.min(1, dt * (over ? 2.2 : 1.4));
  const bob = reduce ? .3 : 1;

  // sürüklenen ped: imleci biraz geriden, ağırlıklı izler
  for (const [name, g] of Object.entries(goals)) {
    const it = items[name];
    if (it.fly || it.mode === 'drawer') continue;
    g.vx += ((g.x - it.wx) * 70 - g.vx * 13) * dt; g.vz += ((g.z - it.wz) * 70 - g.vz * 13) * dt;
    const lo = it.low ? .9 : 0;
    it.wx = clamp(it.wx + g.vx * dt, -(lo ? DESK_HX + lo : g.hx), lo ? DESK_HX + lo : g.hx); it.wz = clamp(it.wz + g.vz * dt, lo ? -DESK_HZ - lo : g.zmin ?? -g.hz, lo ? DESK_HZ + lo : g.hz);
  }
  // sandalye döner: tasarımcı hep klavyeye bakar
  { const k = items.keyboard, c = items.girl, yaw = clamp(Math.atan2(-(k.wx - c.wx), -(k.wz - c.wz)), -1.3, 1.3);
    gc.rotation.y += (yaw - gc.rotation.y) * Math.min(1, dt * 4);
    // bacaklar ve sandalye masa ayağına ya da dolaba girmez; sürüklerken hedef de dışarıda tutulur
    const g = goals.girl, r1 = resolveChair({ x: c.wx, z: c.wz }, gc.rotation.y), r2 = resolveChair({ x: g.x, z: g.z }, gc.rotation.y);
    if (r1.x !== c.wx || r1.z !== c.wz) { c.wx = r1.x; c.wz = r1.z; g.vx *= .5; g.vz *= .5; }
    g.x = r2.x; g.z = clamp(r2.z, g.zmin, g.hz); }
  lampLight.target.position.set(lp.position.x + .53, DESK_Y, lp.position.z + .11);
  if (drag?.type === 'compass') cp.rotation.y += (drag.yaw - cp.rotation.y) * Math.min(1, dt * 14);

  for (const it of Object.values(items)) {
    if (it.mode === 'drawer' && !it.body) { animSheetIn(it, dt); continue; }   // çekmecedeki kâğıt
    if (it.off || it.body) continue;    // masada değil (çekmecede, elde ya da uzayda) ya da katı cisim (deskPhysics)
    if (it.fly) { flySheet(it, dt, t); continue; }   // masadan atılan kâğıt uzayda
    // kenarın dışında bırakılan kâğıt, merkezi kenarı geçince masadan kayıp uzaya süzülür
    if (it.low && drag?.type !== it.name) { dropLow(it); flySheet(it, dt, t); continue; }   // elden kaçtıysa düşmeye devam
    if (SHEETS.includes(it.name) && drag?.type !== it.name) {   // dolabın üstündeki ön kenardan sarkmaz (çekmecelere girer): masaya geri kayar
      const ex = sheetExt(it, 'x'), ez = sheetExt(it, 'z');
      if (Math.abs(it.wx - .8) < .23 + ex && it.wz + ez > DESK_HZ - .005) { const gl = goals[it.name]; gl.z = Math.min(gl.z, DESK_HZ - ez - .01); it.toss = false; }
    }
    if (it.toss && drag?.type !== it.name && (Math.abs(it.wx) > DESK_HX || Math.abs(it.wz) > DESK_HZ)) { it.toss = false; launchSheet(it); flySheet(it, dt, t); continue; }
    let prox = 0;
    if (mouseXZ && it.name !== 'desk') prox = 1 - smooth(0, PROX_R, Math.hypot(mouseXZ.x - it.wx, mouseXZ.z - it.wz));
    const held = drag && drag.type === it.name;
    let target;
    if (it.name === 'desk') target = H * .3;
    else if (it.name === 'girl') target = H * (.02 + .015 * prox);   // masaya göre; tabla altına (tavana) değmeyecek kadar az
    else target = held ? 0 : H * (.045 + .16 * prox) * it.lift;
    target += H * .014 * bob * Math.sin(t * 1.3 + it.phase) * (held ? 0 : 1);
    // düşük yer çekimi: çıkarken yumuşak ve salınımlı; inerken daha çok sönümlenir ki hedefi aşıp masaya gömülmesin
    if (it.low) {
      // alçakta tutulan kâğıt: imleç masanın üstüne gelince kenarın dışından masa yüksekliğine çıkar, sonra masaya kayar
      const gl = goals[it.name], up = Math.abs(gl.x) < DESK_HX && Math.abs(gl.z) < DESK_HZ;
      it.y += ((up ? 0 : it.low) - it.y) * Math.min(1, dt * (up ? 7 : 10)); it.v = 0;
      if (it.y > -.004) { it.y = 0; it.low = 0; gl.x = clamp(gl.x, -gl.hx, gl.hx); gl.z = clamp(gl.z, gl.zmin ?? -gl.hz, gl.hz); }
      else keepOut(it);
    } else {
    const falling = target < it.y;
    it.v += ((target - it.y) * 9 - it.v * (falling ? 5.5 : 2.4)) * dt; it.y += it.v * dt;
    // masa yüzeyi bir zemin: altına inemez, hafifçe sekerek durur
    if (it.name !== 'desk' && it.y < 0) { it.y = 0; it.v = it.v < -.05 ? -it.v * .2 : 0; }
    }
    // masanın alt yüzü bir tavan: dizler masanın altındayken karakter zıplayınca bacakları masaya çarpar, geri düşer
    // (uyluğun üstü sandalyede .668 m, tabla altı .72 m); sert çarpma masayı ve üstündekileri hafifçe sarsar
    if (it.name === 'girl') {
      const r = gc.rotation.y, kx = it.wx - .41 * Math.sin(r), kz = it.wz - .41 * Math.cos(r);
      const ceil = DESK_Y - .06 - .668 - .004;
      if (Math.abs(kx) < DESK_HX + .03 && kz < DESK_HZ && it.y > ceil) {
        it.y = ceil;
        if (it.v > 0) {
          if (it.v > .25) {
            items.desk.v += it.v * .12;
            for (const q of physItems) if (q.mode === 'phys' && !q.off && !q.floating) { q.body.wakeUp(); q.body.velocity.y += it.v * .35; }
          }
          it.v = -it.v * .3;
        }
      }
    }
    // havadayken eğilir; masaya yaklaştıkça düzleşir, kenarları masaya batmaz
    const air = it.name === 'desk' ? 1 : clamp(it.y / .06, 0, 1);
    const tilt = held ? 0 : H * (.1 + .3 * prox) * (it.name === 'desk' ? .1 : .5) * it.tilt;
    const wob = it.name === 'desk' || held ? 0 : .04 * H * bob * it.tilt;
    const trx = it.ax * tilt + Math.sin(t * .9 + it.phase) * wob, trz = it.az * tilt + Math.cos(t * .8 + it.phase) * wob;
    it.vrx += ((trx - it.rx) * 7 - it.vrx * 2.2) * dt; it.rx += it.vrx * dt;
    it.vrz += ((trz - it.rz) * 7 - it.vrz * 2.2) * dt; it.rz += it.vrz * dt;
    // imleçten hafifçe uzaklaşır ama dağılmaz
    let tox = 0, toz = 0;
    if (mouseXZ && it.push && !held) { const dx = it.wx - mouseXZ.x, dz = it.wz - mouseXZ.z, d = Math.hypot(dx, dz) || 1; tox = dx / d * .015 * prox * H; toz = dz / d * .015 * prox * H; }
    it.ox += (tox - it.ox) * Math.min(1, dt * 3); it.oz += (toz - it.oz) * Math.min(1, dt * 3);
    const ts = hoverName === it.name && !DRAGGABLE.has(it.name) ? 1.05 : 1; it.s += (ts - it.s) * Math.min(1, dt * 10);
    const g = it.group;
    // sandalye masayla birlikte hareket eder (ikisi ayrı salınıp birbirinin içine girmesin)
    const follow = it.name === 'girl' ? items.desk.y : 0;
    g.position.set(it.wx + it.ox, it.baseY + follow + it.y, it.wz + it.oz);
    if (it.catchFrom) {                                            // havada yakalanan kâğıt elde yumuşakça yerine oturur
      it.catchT = Math.min(1, it.catchT + dt / .3); g.position.lerpVectors(it.catchFrom, g.position, ease(it.catchT));
      if (it.catchT >= 1) it.catchFrom = null;
    }
    if (it.bendK !== undefined && it.bendK < 1 && !it.low) it.bendK = Math.min(1, it.bendK + dt * 3);   // yeniden kenarda kıvrılabilir
    g.rotation.x = it.rx * air; g.rotation.z = it.rz * air;
    g.scale.setScalar(it.s);
  }
  deskPhysics(dt, t);
  updateSheets();
  // çekmeceler: yaylı kızakta kayar, sonunda hafifçe geri teper
  for (const d of drawers) {
    d.v += ((d.target - d.open) * 90 - d.v * 14) * dt; d.open = clamp(d.open + d.v * dt, 0, DRAWER_OUT + .01);
    d.g.position.z = .47 + d.open;
  }
  updateCompass(dt);
  updateTitle(dt);
}

// ---------------------------------------------------------------- tıklama davranışları
let needleW = 0, needleV = 0, lastYaw = 0, waveT = -1, wave = 0, turbo = 0, bubbleTimer = 0;
const GIRL_CD = 3600; let girlNext = 0;
// Ayşe'ye her tıklanışta sıradaki mesaj (el sallarken söyler)
const GIRL_MSG = [
  'Merhaba, ben Ayşe! Sitemizi hazırlıyorum, çok heyecanlıyım. Sen de heyecanlı mısın? Takipte kal!',
  'Her satırı özenle yazıyorum. Site açılınca ilk sen gör!',
  'Az kaldı! Bu arada bizi Instagram’dan takip etmeyi unutma.',
];
let girlMsg = 0;   // tasarımcıya tıklama arası (ms): el sallama + kolun inişi + kısa bir ara; arka arkaya tıklamak eli kaldırtmaz
function say(name, text, ms = 2800) {
  const it = items[name]; const p = new THREE.Vector3();
  it.group.getWorldPosition(p); p.y += name === 'girl' ? 1.5 : .32; p.project(camera);
  bubble.textContent = text;
  bubble.style.left = (p.x * .5 + .5) * innerWidth + 'px'; bubble.style.top = (-p.y * .5 + .5) * innerHeight + 'px';
  bubble.classList.add('on'); clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => bubble.classList.remove('on'), ms);
}
function kick(name, v = 1.1) { const it = items[name]; if (!it) return; if (!bumpItem(it, v * .9)) it.v += v; }

function act(name) {
  if (items[name]?.mode === 'drawer') return;   // çekmecedeki eşya tıklanınca bir şey yapmaz
  if (INSPECT.has(name)) openInspect(name);   // pencere yok: eşya kameranın önüne süzülür
  else if (name.startsWith('drawer')) {
    const i = +name.slice(6), d = drawers[i]; d.target = d.target > 0 ? 0 : DRAWER_OUT;
  }
  else if (name === 'compass') {   // düğmeyle: çekmecedeyse çekmeceyi aç, masadaysa çevir
    if (cpState === 'drawer' && drawers[cpDrawer].target === 0) act('drawer' + cpDrawer);
    else if (cpState === 'desk' || cpState === 'drawer') cp.rotation.y += Math.PI / 2;
  }
  else if (name === 'keyboard') { kick(name, .6); turbo = 4; say('girl', 'Hızlı mod! Kodlar uçuşuyor.'); }
  else if (name === 'girl') { if (sip.t >= 0 || waveT >= 0 || performance.now() < girlNext) return; girlNext = performance.now() + GIRL_CD; kick(name); waveT = 0; say('girl', GIRL_MSG[girlMsg++ % GIRL_MSG.length], 4200); }
  else if (name === 'lamp') { lampOn = !lampOn; bulb.material.color.set(lampOn ? '#FFF4D6' : '#6B6558'); }
  else if (name === 'mug') {   // tasarımcı kupayı alır, bir yudum içer, yerine koyup işine döner
    if (sip.t >= 0 || waveT >= 0 || items.mug.mode !== 'phys' || items.mug.off) return;
    if (arms[1].sh.getWorldPosition(new THREE.Vector3()).distanceTo(mg.getWorldPosition(new THREE.Vector3())) > .66) { puff(); return; }   // kupa uzakta: uzanamaz
    sip.t = 0; sip.held = false; sip.close = false; sip.wait = 0; puff(); say('girl', 'Bir yudum kahve, sonra devam.', 3000);
  }
  else if (name === 'books') kick('books', 2.2);
}
document.querySelectorAll('[data-item]').forEach(b => b.addEventListener('click', () => act(b.dataset.item)));

// ---------------------------------------------------------------- yakın bakış
// Küre, harita, not ve ekran tıklanınca pencere açılmaz: eşyanın kendisi kameranın önüne süzülür.
// Arka sahne çalışmaya devam eder (donmaz), yalnızca hafifçe kararır. Boşluğa dokun, ✕ ya da Esc: yerine döner.
const IG = 'https://www.instagram.com/bakircaycbs/', LI = 'https://www.linkedin.com/in/izmir-bak%C4%B1r%C3%A7ay-cbs-toplulu%C4%9Fu-49ba323bb/';
const fmt = (v, pos, neg) => { const a = Math.abs(v), d = Math.floor(a), m = Math.round((a - d) * 60); return `${d}° ${String(m % 60).padStart(2, '0')}′ ${v >= 0 ? pos : neg}`; };
const km = ll => Math.round(d3.geoDistance(IZMIR, ll) * 6371).toLocaleString('tr-TR');
const READ = `<div class="read"><div><span>Ülke</span><output data-o="c">—</output></div><div><span>Konum</span><output data-o="p">—</output></div><div><span>İzmir'e uzaklık</span><output data-o="d">Bir yere dokun</output></div></div>`;
const BTNS = `<div class="btns"><a class="btn primary" href="${IG}" target="_blank" rel="noopener">Instagram'da takip et</a><a class="btn primary" href="${LI}" target="_blank" rel="noopener">LinkedIn'de takip et</a><a class="btn" href="mailto:bakircaycbs@gmail.com">E-posta gönder</a></div>`;

// Biz kimiz? Yalnızca topluluğun kendi metinlerindeki bilgiler (kuruluş 2023, öğrencilerin kurduğu topluluk)
const ABOUT = [
  ['600', '#12383C', "İzmir Bakırçay Üniversitesi öğrencilerinin 2023'te kurduğu Coğrafi Bilgi Sistemleri Topluluğuyuz. Harita yapmayı birlikte öğreniyor, birlikte üretiyoruz."],
  ['400', '#2E4649', "Toplantılarda bir araya geliyor, harita yarışmalarına katılıyor, birlikte projeler yürütüyoruz."],
  ['800', '#D0533F', 'Bölümün fark etmez, haritaya merakın yeter.'],
  ['400', '#2E4649', 'Sitemiz tamamlanana kadar bizi sosyal medyadan takip edebilir, bize e-posta gönderebilirsin.'],
];
const PANELS = {
  globe: ['Dünya küresi', `<p class="insp-tip">Sürükleyip çevir. Bir yere dokun: İzmir'e uzaklığını gör.</p>${READ}`],
  map: ['Türkiye ve komşuları', `<p class="insp-tip">Haritada bir yere dokun: İzmir'den uzaklığını gör.</p>${READ}`],
  note: ['Biz kimiz?', `<p class="sr-only">${ABOUT.map(a => a[2]).join(' ')}</p><p class="insp-tip">Kâğıda dokun: çevir.</p>${BTNS}`],
  screen: ['bakircaycbs.com hazırlanıyor', `<p>Topluluğumuzun sitesi yapım aşamasında.</p><div class="bar" aria-hidden="true"><i></i></div><p>Açıldığında haberin olsun istiyorsan bizi takip et ya da bize yaz.</p>${BTNS}`],
};
const INSPECT = new Set(Object.keys(PANELS));

// notun arkası: tanıtım metni el yazısı defter sayfası gibi
function wrapText(ctx, text, maxW) {
  const out = []; let line = '';
  for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
function drawAbout(ctx, w, h, logo) {
  ctx.fillStyle = '#FBF7EC'; ctx.fillRect(0, 0, w, h);
  const LH = 60, top = 250;
  ctx.strokeStyle = 'rgba(31,127,134,.16)'; ctx.lineWidth = 3;
  for (let y = top; y < h - 30; y += LH) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(w - 40, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(208,83,63,.4)'; ctx.beginPath(); ctx.moveTo(100, 0); ctx.lineTo(100, h); ctx.stroke();
  if (logo) { ctx.save(); ctx.beginPath(); ctx.arc(w - 135, 120, 80, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip(); ctx.drawImage(logo, w - 215, 40, 160, 160); ctx.restore(); }
  ctx.fillStyle = '#12383C'; ctx.textAlign = 'left';
  ctx.font = '900 104px system-ui, "Segoe UI", Roboto, Arial, sans-serif'; ctx.fillText('Biz kimiz?', 128, 170);
  let row = 1;
  for (const [wt, col, text] of ABOUT) {
    ctx.font = `${wt} 43px system-ui, "Segoe UI", Roboto, Arial, sans-serif`; ctx.fillStyle = col;
    for (const l of wrapText(ctx, text, w - 128 - 60)) { ctx.fillText(l, 128, top + row * LH - 14); row++; }
    row += .5;
  }
}
const aboutTex = canvasTex(1000, 1290, (ctx, w, h) => drawAbout(ctx, w, h, null));
{ const img = new Image(); img.onload = () => { drawAbout(aboutTex.userData.ctx, 1000, 1290, img); aboutTex.needsUpdate = true; }; img.src = 'logo.png'; }

// yakındaki harita: masadakinin kopyası; seçilen yer ve İzmir'den rota üstüne çizilir
const MAP_W = 1024, MAP_H = 724, MAP_M = 28;
const mapInspTex = canvasTex(MAP_W, MAP_H, ctx => ctx.drawImage(mapTex.userData.canvas, 0, 0));
const mapProj = d3.geoMercator().fitExtent([[MAP_M + 70, MAP_M + 110], [MAP_W - MAP_M - 70, MAP_H - MAP_M - 110]], turkey);
function drawMapPick(ll) {
  const ctx = mapInspTex.userData.ctx; ctx.drawImage(mapTex.userData.canvas, 0, 0);
  if (ll) {
    ctx.save(); ctx.beginPath(); ctx.rect(MAP_M, MAP_M, MAP_W - 2 * MAP_M, MAP_H - 2 * MAP_M); ctx.clip();
    const path = d3.geoPath(mapProj, ctx);
    ctx.beginPath(); path({ type: 'LineString', coordinates: [IZMIR, ll] }); ctx.setLineDash([14, 10]); ctx.lineCap = 'round';
    ctx.strokeStyle = '#D9480F'; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]);
    const [x, y] = mapProj(ll); ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fillStyle = '#D9480F'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.restore();
  }
  mapInspTex.needsUpdate = true;
}

// sahnenin üstüne ayrı bir geçişte çizilir: önce hafif karartma, sonra eşya
const inspScene = new THREE.Scene();
inspScene.add(new THREE.HemisphereLight(0xE4F6FF, 0x22474C, 1.25));
const iSun = new THREE.DirectionalLight(0xFFF0DD, 2.3), iRim = new THREE.DirectionalLight(0x7FE3EC, .9);
inspScene.add(iSun, iSun.target, iRim, iRim.target);
const dimScene = new THREE.Scene();
const dimMat = new THREE.ShaderMaterial({ uniforms: { o: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false,
  vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform float o; void main(){ gl_FragColor = vec4(.02, .07, .08, o); }' });
{ const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dimMat); q.frustumCulled = false; dimScene.add(q); }

const insp = { name: null, k: 0, dir: 0, rx: 0, ry: 0, vs: 0, idle: 9, flip: 0, flipGoal: 0, wait: 0, zoom: 1, down: null, cache: {},
  p0: new THREE.Vector3(), q0: new THREE.Quaternion(), s0: new THREE.Vector3(), P: new THREE.Vector3(), Q: new THREE.Quaternion() };
const inspEl = $('#insp'), inspTitle = $('#insp-title'), inspBody = $('#insp-body'), inspX = $('#insp-x');
inspX.addEventListener('click', () => closeInspect());
addEventListener('keydown', e => { if (e.key === 'Escape' && insp.name) closeInspect(); });

const _ia = new THREE.Vector3(), _ib = new THREE.Vector3(), _iq = new THREE.Quaternion(), _ie = new THREE.Euler();
const sheetObj = (w, d, front, back) => {   // düz kâğıt: önü dokulu, arkası (kendi yönünde okunur) ayrı dokulu
  const o = new THREE.Group();
  const fg = new THREE.PlaneGeometry(w, d); fg.rotateX(-Math.PI / 2);
  const bg = new THREE.PlaneGeometry(w, d); bg.rotateY(Math.PI); bg.rotateX(-Math.PI / 2);
  o.add(new THREE.Mesh(fg, front), new THREE.Mesh(bg, back)); o.children[1].position.y = -.0006;
  return o;
};
function buildInspect(name) {
  if (insp.cache[name]) return insp.cache[name];
  const g = items[name].group; let obj; const rot = new THREE.Euler();
  if (name === 'globe' || name === 'screen') {
    obj = g.clone(); obj.position.set(0, 0, 0); obj.rotation.set(0, 0, 0); obj.scale.set(1, 1, 1);
    rot.set(name === 'globe' ? .14 : .1, name === 'globe' ? -.3 : 0, 0);
  } else if (name === 'map') {
    obj = sheetObj(.4, .28, mat('#FFFFFF', .85, 0, { map: mapInspTex }), mat('#E6DCC4', .9)); rot.set(Math.PI / 2, 0, 0);
  } else {
    obj = sheetObj(.19, .245, mat('#FFFFFF', .9, 0, { map: noteTex }), mat('#FFFFFF', .9, 0, { map: aboutTex })); rot.set(Math.PI / 2, 0, 0);
  }
  obj.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
  obj.updateMatrixWorld(true);
  const c = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3());
  const piv = new THREE.Group(); piv.add(obj); obj.position.copy(c).negate();
  piv.quaternion.setFromEuler(rot); piv.updateMatrixWorld(true);
  const ext = new THREE.Box3().setFromObject(piv).getSize(new THREE.Vector3()).multiplyScalar(.5);
  piv.quaternion.identity();
  const e = { piv, obj, c, ext, rotQ: new THREE.Quaternion().setFromEuler(rot), spin: obj.getObjectByName('spinner'), marks: null };
  if (name === 'globe') {   // İzmir iğnesi kürenin üstünde hep durur
    const izm = new THREE.Mesh(new THREE.SphereGeometry(.0055, 12, 8), new THREE.MeshBasicMaterial({ color: '#0F3D42' }));
    izm.position.copy(llToGlobe(IZMIR, R * 1.01)); e.spin.add(izm);
  }
  return insp.cache[name] = e;
}
function llToGlobe(ll, r, out = new THREE.Vector3()) {   // SphereGeometry'nin uv düzeniyle: u = boylam, v = enlem
  const phi = (ll[0] / 360 + .5) * Math.PI * 2, th = (.5 - ll[1] / 180) * Math.PI;
  return out.set(-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th));
}
function fromPose() {   // eşyanın masadaki yeri (ortası) ve duruşu, dünya uzayında
  const g = items[insp.name].group; g.updateWorldMatrix(true, false);
  g.matrixWorld.decompose(_ia, insp.q0, insp.s0);
  insp.p0.copy(insp.e.c).applyMatrix4(g.matrixWorld);
}
// eşyanın ekranda duracağı yer: alttaki bilgi kartının üstünde kalan alana sığar
function targetPose() {
  const W = innerWidth, Hh = innerHeight, card = inspEl.querySelector('.insp-card').getBoundingClientRect();
  const top = W < 720 ? 64 : 76, bottom = (card.height ? card.top : Hh - 60) - 14;
  const rw = W - 32, rh = Math.max(120, bottom - top), cx = W / 2, cy = top + rh / 2;
  const th = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), ext = insp.e.ext, s = insp.s0.x, fill = .9;
  let d = Math.max(ext.x * s * Hh / (th * rw * fill), ext.y * s * Hh / (th * rh * fill)) / insp.zoom + ext.z * s;
  d = Math.max(d, .35);
  const fwd = camera.getWorldDirection(_ib);
  const dir = _ia.set(cx / W * 2 - 1, -(cy / Hh) * 2 + 1, .5).unproject(camera).sub(camera.position).normalize();
  insp.P.copy(camera.position).addScaledVector(dir, d / dir.dot(fwd));
  _ie.set(insp.rx, insp.ry + insp.flip * Math.PI, 0, 'YXZ');
  insp.Q.copy(camera.quaternion).multiply(_iq.setFromEuler(_ie)).multiply(insp.e.rotQ);
}

function openInspect(name) {
  if (insp.name) return;
  const it = items[name]; if (!it || it.mode === 'drawer') return;
  insp.name = name; insp.e = buildInspect(name);
  Object.assign(insp, { k: 0, dir: 1, rx: 0, ry: 0, vs: 0, idle: 9, flip: 0, flipGoal: 0, wait: 0, zoom: 1, down: null, picked: false });
  if (name === 'map') drawMapPick(null);
  if (insp.e.marks) { insp.e.spin.remove(insp.e.marks); insp.e.marks = null; }
  if (insp.e.spin) insp.e.spin.rotation.y = spinner.rotation.y;
  fromPose();
  it.group.visible = false;
  inspScene.add(insp.e.piv);
  pointerIn = false; ndc.set(9, 9); setHover(null); canvas.style.cursor = '';
  const [title, html] = PANELS[name];
  inspTitle.textContent = title; inspBody.innerHTML = html;
  inspEl.hidden = false; document.body.classList.add('inspecting');
  requestAnimationFrame(() => { inspEl.classList.add('on'); const i = inspBody.querySelector('.bar i'); if (i) i.style.width = '100%'; });
  inspX.focus({ preventScroll: true });
}
function closeInspect() {
  if (!insp.name || insp.dir < 0) return;
  insp.dir = -1; fromPose();
  inspEl.classList.remove('on'); document.body.classList.remove('inspecting');
  canvas.style.cursor = '';
}
function finishInspect() {
  const name = insp.name, e = insp.e;
  inspScene.remove(e.piv); items[name].group.visible = true;
  if (e.spin) spinner.rotation.y = e.spin.rotation.y;   // masadaki küre, bıraktığın yönde durur
  insp.name = null; inspEl.hidden = true; inspBody.innerHTML = '';
}
const easeIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
function updateInspect(dt) {
  if (!insp.name) { dimMat.uniforms.o.value = 0; return; }
  const name = insp.name, e = insp.e;
  insp.k = clamp(insp.k + insp.dir * dt / (insp.dir > 0 ? .7 : .55), 0, 1);
  const k = easeIO(insp.k);
  if (!insp.down?.drag) {
    insp.rx += ((name === 'globe' ? clamp(insp.rx, -.6, .6) : 0) - insp.rx) * Math.min(1, dt * 5);
    if (name !== 'globe') insp.ry += (0 - insp.ry) * Math.min(1, dt * 5);
  }
  if (e.spin && !insp.down?.drag) {   // kendi kendine yavaşça döner; çevirince ataletle durur, biraz sonra yine döner
    insp.idle += dt; insp.vs *= Math.pow(.08, dt);
    e.spin.rotation.y += (insp.vs + (insp.idle > 2.5 && !e.marks && !reduce ? .45 * smooth(2.5, 3.5, insp.idle) : 0)) * dt;
  }
  if (name === 'note' && insp.k >= 1 && insp.wait >= 0 && (insp.wait += dt) > .35) { insp.flipGoal = 1; insp.wait = -1; }   // gelince arkasını çevirir
  insp.flip += (insp.flipGoal - insp.flip) * Math.min(1, dt * 6);
  targetPose();
  const piv = e.piv;
  piv.position.lerpVectors(insp.p0, insp.P, k);
  piv.position.addScaledVector(_ia.set(0, 1, 0), Math.sin(Math.PI * k) * .12);   // hafif bir yayla süzülür
  piv.quaternion.slerpQuaternions(insp.q0, insp.Q, k);
  piv.scale.copy(insp.s0);
  iSun.position.copy(camera.position).add(_ia.set(1.4, 2.4, .6)); iSun.target.position.copy(piv.position);
  iRim.position.copy(piv.position).add(_ia.set(-2, 1.2, -2)); iRim.target.position.copy(piv.position);
  dimMat.uniforms.o.value = .5 * k;
  if (insp.dir < 0 && insp.k <= 0) finishInspect();
}

function inspHit() { ray.setFromCamera(ndc, camera); return ray.intersectObject(insp.e.piv, true)[0] || null; }
const inspOut = n => inspBody.querySelector(`[data-o="${n}"]`);
function hitLL(h) {   // dokunulan noktanın boylam/enlemi (küre ya da harita)
  if (!h || !h.uv) return null;
  const map = h.object.material.map;
  if (map === globeTex) return [h.uv.x * 360 - 180, h.uv.y * 180 - 90];
  if (map === mapInspTex) {
    const x = h.uv.x * MAP_W, y = (1 - h.uv.y) * MAP_H;
    if (x < MAP_M || y < MAP_M || x > MAP_W - MAP_M || y > MAP_H - MAP_M) return null;
    return mapProj.invert([x, y]);
  }
  return null;
}
function seaName([lo, la]) {   // tıklanan su: kara olmadığı bilinen noktayı kaba bölgelere göre adlandırır
  if (lo > 46.5 && lo < 55.5 && la > 36.4 && la < 47.2) return 'Hazar Denizi';
  if (lo > 34.7 && lo < 39.5 && la > 45.2 && la < 47.4) return 'Azak Denizi';
  if (lo > 26.8 && lo < 30.1 && la > 40.2 && la <= 41.1) return 'Marmara Denizi';
  if (lo > 27.3 && lo < 42 && la > 40.8 && la < 46.8) return 'Karadeniz';
  if (lo > 47.5 && lo < 57 && la > 23.5 && la < 30.6) return 'Basra Körfezi';
  if (lo > 32.2 && lo < 44 && la > 12.4 && la < 30) return 'Kızıldeniz';
  if (lo > 22.4 && lo < 28.4 && la > 35.2 && la < 41) return 'Ege Denizi';
  if (lo > 12.3 && lo < 20 && la > 40 && la < 45.9 && la > 45.4 - (lo - 12.3) * .86 - .6) return 'Adriyatik Denizi';
  if (lo > -6 && lo < 36.5 && la > 30 && la < 46) return 'Akdeniz';
  if (la > 66) return 'Arktik Okyanusu';
  if (la < -60) return 'Güney Okyanusu';
  if (lo > 20 && lo < 147 && la < 31 && !(lo > 100 && la > -9)) return 'Hint Okyanusu';
  if (lo >= -70 && lo <= 20) return 'Atlas Okyanusu';
  if (lo > -100 && lo < -70 && (la > 45 || (la > 8 && (la > 18 || lo > -77 - (la - 8) * 2.2)))) return 'Atlas Okyanusu';
  return 'Büyük Okyanus';
}
function readout(ll, pick) {
  if (!inspOut('c')) return;
  const c = ll ? countries.find(f => d3.geoContains(f, ll)) : null;
  const il = ll ? iller.find(f => d3.geoContains(f, ll)) : null;   // Türkiye'de: ülke yerine il adı
  const sea = ll && !il && !c ? seaName(ll) : null;
  inspOut('c').previousElementSibling.textContent = il ? 'İl' : sea ? (/Okyanus/.test(sea) ? 'Okyanus' : 'Deniz') : 'Ülke';
  inspOut('c').textContent = il ? il.properties.ad : c ? nameOf(c) : sea || '—';
  inspOut('p').textContent = ll ? `${fmt(ll[1], 'K', 'G')}, ${fmt(ll[0], 'D', 'B')}` : '—';
  if (pick) inspOut('d').textContent = `${km(ll)} km`;
}
function globeMark(ll) {
  const e = insp.e;
  if (e.marks) { e.spin.remove(e.marks); e.marks.traverse(o => o.geometry?.dispose()); }
  const g = e.marks = new THREE.Group(), orange = new THREE.MeshBasicMaterial({ color: '#D9480F' });
  const pin = new THREE.Mesh(new THREE.SphereGeometry(.0065, 12, 8), orange); pin.position.copy(llToGlobe(ll, R * 1.012)); g.add(pin);
  const ip = d3.geoInterpolate(IZMIR, ll), pts = [];
  for (let i = 0; i <= 48; i++) pts.push(llToGlobe(ip(i / 48), R * 1.012));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, .0017, 6), orange));
  e.spin.add(g);
}
function inspDown(e) {
  setNdc(e); if (insp.dir < 0) return;
  const h = inspHit();
  insp.down = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), hit: !!h, drag: false };
  if (h) { canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
}
function inspMove(e) {
  setNdc(e); const d = insp.down;
  if (d && d.hit) {
    if (!d.drag && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) d.drag = true;
    if (!d.drag) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y, now = performance.now(), dts = Math.max(.008, (now - d.t) / 1000);
    d.x = e.clientX; d.y = e.clientY; d.t = now; insp.idle = 0;
    if (insp.e.spin) { insp.e.spin.rotation.y += dx * .012; insp.vs = dx * .012 / dts; insp.rx = clamp(insp.rx + dy * .006, -.8, .8); }
    else { insp.ry = clamp(insp.ry + dx * .006, -.7, .7); insp.rx = clamp(insp.rx + dy * .006, -.6, .6); }
    return;
  }
  if (d || insp.dir < 0) return;
  const h = inspHit();
  canvas.style.cursor = h ? 'grab' : 'zoom-out';
  if (e.pointerType === 'mouse' && (insp.name === 'globe' || insp.name === 'map') && !(insp.name === 'globe' ? insp.e.marks : insp.picked)) readout(hitLL(h), false);
}
function inspUp(e) {
  const d = insp.down; insp.down = null; if (!d) return;
  canvas.style.cursor = d.hit ? 'grab' : '';
  if (d.drag) { if (performance.now() - d.t > 90) insp.vs = 0; return; }   // bırakmadan önce durduysa savrulmaz
  if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 8) return;
  if (!d.hit) { closeInspect(); return; }
  setNdc(e); const h = inspHit();
  if (insp.name === 'note') { insp.flipGoal = insp.flipGoal > .5 ? 0 : 1; insp.wait = -1; return; }
  const ll = hitLL(h); if (!ll) return;
  if (insp.name === 'globe') { insp.vs = 0; globeMark(ll); }
  else if (insp.name === 'map') { drawMapPick(ll); insp.picked = true; }
  readout(ll, true);
}
canvas.addEventListener('wheel', e => { if (!insp.name) return; e.preventDefault(); insp.zoom = clamp(insp.zoom * (e.deltaY < 0 ? 1.1 : .91), .8, 2.2); }, { passive: false });

// ---------------------------------------------------------------- döngü
// Kahve molası: sağ el mouse'tan kupaya uzanır, ağza götürür, bir yudum, yerine koyar, mouse'a döner
const sip = { t: -1, held: false, close: false, wait: 0, g0: new THREE.Vector3(), off0: new THREE.Vector3() };
const SIP = { reach: .75, lift: 1.5, drink: 2.5, lower: 3.3, back: 3.9 };
const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const SIP_T = new THREE.Vector3(), _g = new THREE.Vector3(), _hm = new THREE.Vector3(), _hw = new THREE.Vector3(), _off = new THREE.Vector3();
// Kavrama: avuç kupanın gövdesine dışarıdan yaslanır, parmaklar gövdeyi sarar; kulp önkola (dirseğe) doğru bakar.
// Bileğin kupanın kendi uzayındaki yeri. Kupa ekseni dünyada: x = YW (dirseğe doğru), y = XW (yukarı), z = −ZW (avucun baktığı yön).
const GRIP = new THREE.Vector3(.03, .046, -.059);
const RIM = new THREE.Vector3(-.6 * .045, .1, .8 * .045);   // dudağa değen kenar: parmak uçlarının ötesi, kulptan uzak
const _ta = new THREE.Vector3(), _tq = new THREE.Quaternion(), _nz = new THREE.Vector3();
const XW = new THREE.Vector3(), YW = new THREE.Vector3(), ZW = new THREE.Vector3(), _ew = new THREE.Vector3(), _ww = new THREE.Vector3();
const _wt = new THREE.Vector3(), _mp = new THREE.Vector3(), _mq = new THREE.Quaternion(), _bm = new THREE.Matrix4(), _eq = new THREE.Quaternion(), _wq = new THREE.Quaternion();
// sağ elin kavrama ekseni: önkolun yatay yönünden, kupa dik (tip: içerken kupanın ağza doğru eğilmesi)
function gripBasis(arm, tip) {
  arm.el.getWorldPosition(_ew); arm.wr.getWorldPosition(_ww);
  YW.subVectors(_ew, _ww); YW.y = 0; if (YW.lengthSq() < 1e-6) YW.set(0, 0, 1); YW.normalize();
  XW.set(0, 1, 0); ZW.crossVectors(XW, YW);
  if (tip) {   // kupa dudağa değen kenara doğru eğilir: tüm eksen o yöne döner
    _ta.copy(YW).multiplyScalar(RIM.x).addScaledVector(ZW, -RIM.z).normalize(); _ta.crossVectors(XW, _ta).normalize();
    _tq.setFromAxisAngle(_ta, tip); XW.applyQuaternion(_tq); YW.applyQuaternion(_tq); ZW.applyQuaternion(_tq);
  }
}
// kupa uzayındaki nokta → dünya (kavrama ekseniyle; kupa x = YW, y = XW, z = −ZW)
const mugPt = (o, v, out) => out.copy(o).addScaledVector(YW, v.x).addScaledVector(XW, v.y).addScaledVector(ZW, -v.z);
// ters kinematik avucun ortasını hedefler: bilekten önkol yönünde .03 ileri
const ikFromWrist = (arm, w, out) => { arm.el.getWorldPosition(_ew); return out.copy(w).addScaledVector(_v.subVectors(w, _ew).normalize(), .03); };
// gövdeyi saran parmak kıvrımları (işaret → serçe) ve başparmak
const GRIP_A = [.55, .55, .6, .65], GRIP_B = [.7, .7, .72, .66], GRIP_TH = [.04, .08, .2];
const sipTip = p => p >= SIP.lift && p < SIP.drink ? .75 * ease((p - SIP.lift) / .35) * (1 - ease((p - SIP.drink + .35) / .35)) : 0;
const clock = new THREE.Clock();
let screenAcc = 0;
const waveQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(2.6, 0, .35));
const _lhS = new THREE.Vector3(), _lhT = new THREE.Vector3(), _lhH = new THREE.Vector3(), _lhP = new THREE.Vector3();
const KEY_L = new THREE.Vector3(), KEY_R = new THREE.Vector3(), MOUSE_P = new THREE.Vector3(), LAP = new THREE.Vector3();
const FAR = L1 + L2 + .06;   // bundan uzaktaysa el yetişmez, kucağa iner
const REACH = L1 + L2 + .03;
let reachK = true, reachM = true;
let blinkT = 2, blink = 0; const _lookP = new THREE.Vector3();   // klavye sol ele, mouse sağ ele yetişiyor mu (yetişmezse ekrandaki iş durur)
function loop() {
  const raw = clock.getDelta(), dt = Math.min(raw, 1 / 20), t = clock.elapsedTime;
  // kare hızı uzun süre düşük kalırsa çözünürlüğü kademeli azalt (en az 1)
  if (raw < .5 && quality.pr > 1) {
    quality.n++; if (raw > 1 / 40) quality.slow++;
    if (quality.n >= 90) {
      if (quality.slow > 45) { quality.pr = Math.max(1, quality.pr - .25); renderer.setPixelRatio(quality.pr); resize(); }
      quality.n = quality.slow = 0;
    }
  }
  updatePointer();
  physics(dt, t);

  // kamera imlece hafifçe eşlik eder
  const tx = pointerIn ? ndc.x : 0, ty = pointerIn ? ndc.y : 0;
  camera.position.x += (camBase.x + tx * .07 - camera.position.x) * Math.min(1, dt * 2);
  camera.position.y += (camBase.y + ty * .04 - camera.position.y) * Math.min(1, dt * 2);
  camera.lookAt(LOOK);

  spinner.rotation.y += dt * (hoverName === 'globe' ? 1.6 : .25);

  // pusula iğnesi: dünyaya göre kuzeyde kalmak ister; gövde dönünce sürtünmeyle biraz sürüklenir, sonra salınarak yerleşir
  const yaw = cp.rotation.y, dYaw = yaw - lastYaw; lastYaw = yaw;
  needleV += dYaw / Math.max(dt, 1e-3) * .12 * dt * 10;
  needleV += (-needleW * 26 - needleV * 3.2) * dt + Math.sin(t * 7) * .4 * H * dt;
  needleW += needleV * dt;
  needle.rotation.y = needleW - yaw;

  // yazma
  turbo = Math.max(0, turbo - dt);
  const working = reachK && reachM && !screenAway() && sk0() < .05;   // ekran uzaydayken ve "cidden mi?" bakışında yazamaz
  if (sip.t < 0 && working) typed += dt * typeSpeed * (turbo > 0 ? 6 : 1);
  if (typed > TOTAL + 60) typed = 0;
  screenAcc += dt; if (screenAcc > 1 / 24) { drawScreen(t); screenAcc = 0; }
  if (sip.t >= 0) {
    sip.t += dt;
    // el kupaya değmeden kupa kalkmaz: el gecikirse uzanma anında kısa bir süre beklenir
    if (!sip.held && sip.t >= SIP.reach && sip.t < SIP.lower && !sip.close && (sip.wait += dt) < .8) sip.t = SIP.reach - 1e-4;
  }
  const typing = typed < TOTAL && sip.t < 0 && working;

  // eller: sol el klavyede, sağ el mouse'ta (ped uzaktaysa klavyeye döner)
  scene.updateMatrixWorld();
  const fast = turbo > 0 ? 2.2 : 1;
  const tap = i => typing ? Math.max(0, Math.sin(t * 15 * fast + i * 2.1)) * .014 : 0;
  KEY_L.copy(kb.localToWorld(new THREE.Vector3(-.09 + Math.sin(t * 2.3 * fast) * .03, .052 + tap(0), .01)));
  KEY_R.copy(kb.localToWorld(new THREE.Vector3(.1 + Math.sin(t * 2.7 * fast + 1) * .03, .052 + tap(1), .01)));
  // yazmaya ara verince el mouse'u hafifçe oynatır (sürüklenirken oynamaz)
  const idle = !typing && drag?.type !== 'mouse';
  mouseG.position.x += ((idle ? Math.sin(t * 1.4) * .012 : 0) - mouseG.position.x) * Math.min(1, dt * 6);
  mouseG.position.z += ((idle ? Math.cos(t * 1.1) * .01 : 0) - mouseG.position.z) * Math.min(1, dt * 6);
  MOUSE_P.copy(mouseG.localToWorld(new THREE.Vector3(0, .042, .012)));
  torso.updateWorldMatrix(true, false);
  if (waveT >= 0) { waveT += dt; if (waveT > 2.4) waveT = -1; }
  wave += ((waveT >= 0 ? 1 : 0) - wave) * Math.min(1, dt * 6);
  let deskLean = 0;
  if (sip.t >= 0) {
    const p = sip.t, arm = arms[1];
    // kavranacak bilek noktası: kupa masadayken kulbundan; kavradıktan sonra masadaki eski yeri sabit kalır
    if (sip.held) _g.copy(desk.localToWorld(sip.g0.clone()));
    else {
      // uzanırken kupa kulbunu omza doğru çevirir (kupanın +x'i omza bakar); el gövdeyi yandan kavrar
      const mb = items.mug.body; mg.getWorldPosition(_mp); arm.sh.getWorldPosition(_v);
      if (mb && !items.mug.off && p < SIP.reach + .3) {
        const yaw = Math.atan2(-(_v.z - _mp.z), _v.x - _mp.x), qt = new CANNON.Quaternion().setFromEuler(0, yaw, 0);
        mb.quaternion.slerp(qt, Math.min(1, dt * 5), mb.quaternion);
      }
      mg.getWorldQuaternion(_mq); _g.copy(GRIP).applyQuaternion(_mq).add(_mp);
    }
    // ağızdaki bilek noktası: kupanın kenarı dudağa değecek yer (bir önceki karenin kavrama ekseniyle)
    gripBasis(arm, sipTip(p));
    _hm.copy(headG.localToWorld(_v.set(0, -.05, -.088))).sub(mugPt(_mp.set(0, 0, 0), RIM.clone().sub(GRIP), _wt));
    if (p < SIP.reach) { ikFromWrist(arm, _g, _wt); SIP_T.lerpVectors(MOUSE_P, _wt, ease(p / SIP.reach)); _v.subVectors(_g, mg.getWorldPosition(_ew)).setY(0).normalize(); SIP_T.addScaledVector(_v, .06 * Math.sin(Math.PI * ease(p / SIP.reach)));   /* el kupaya dışarıdan, kavrayacağı yandan yaklaşır */ deskLean = ease(p / SIP.reach); }
    else if (p < SIP.lift) { const u = ease((p - SIP.reach) / (SIP.lift - SIP.reach)); _wt.lerpVectors(_g, _hm, u); _wt.y += Math.sin(u * Math.PI) * .05; ikFromWrist(arm, _wt, SIP_T); deskLean = 1 - u; }
    else if (p < SIP.drink) { _wt.copy(_hm); _wt.y += Math.sin((p - SIP.lift) * 6) * .003; ikFromWrist(arm, _wt, SIP_T); }
    else if (p < SIP.lower) { const u = ease((p - SIP.drink) / (SIP.lower - SIP.drink)); _wt.lerpVectors(_hm, _g, u); _wt.y += Math.sin(u * Math.PI) * .05; ikFromWrist(arm, _wt, SIP_T); deskLean = u; }
    else if (p < SIP.back) { const u = ease((p - SIP.lower) / (SIP.back - SIP.lower)); ikFromWrist(arm, _g, _wt); SIP_T.lerpVectors(_wt, MOUSE_P, u); deskLean = 1 - u; }
    else { sip.t = -1; SIP_T.copy(MOUSE_P); }
  }
  // kupaya uzanırken öne ve sağa eğilir
  torso.rotation.x += ((-.1 - .5 * deskLean) - torso.rotation.x) * Math.min(1, dt * 8);   // eksi: öne eğilir
  swayTick(dt);
  const skH = sk0();
  arms.forEach(arm => {
    const sipping = arm.side > 0 && sip.t >= 0;
    let target = arm.side < 0 ? KEY_L : (sipping ? SIP_T : MOUSE_P);
    let sol = solveArm(arm, target);
    if (arm.side < 0) reachK = sol.reach <= REACH; else if (!sipping) reachM = sol.reach <= REACH;
    if (arm.side > 0 && !sipping && (sol.reach > REACH || (typing && turbo > 0))) { target = KEY_R; sol = solveArm(arm, KEY_R); }   // mouse uzakta: el klavyede bekler
    if (!sipping && sol.reach > FAR) sol = solveArm(arm, girl.localToWorld(LAP.set(arm.side * .09, .17, -.22)).add(sway.armOff));   // masa uzakta: eller kucakta (sandalye hızlanınca hafifçe sallanır)
    else if (!sipping && skH > .001) {   // "cidden mi?" bakışı: eller klavyeden ve mouse'tan kalkıp beline gider, dirsekler yana açılır
      // el masadan bele (ve geri) bir yay çizerek gider: masa kenarının üstünden geçer, tablanın içinden değil
      torso.localToWorld(_lhH.set(arm.side * .14, .15, .015));
      _lhT.lerpVectors(target, _lhH, skH); _lhT.y += .14 * Math.sin(Math.PI * skH);
      _lhS.set(arm.side * .7, -.5, .45).lerp(_lhP.set(arm.side * .8, 0, -.6), skH);   // dirsek yana ve öne: sandalyenin sırtına girmez
      sol = solveArm(arm, _lhT, _lhS);
    }
    arm.q.slerp(sol.q, Math.min(1, dt * 12)); arm.e += (sol.e - arm.e) * Math.min(1, dt * 12);
    arm.sh.quaternion.copy(arm.q); arm.el.rotation.set(arm.e, 0, 0);
    if (arm.side > 0 && wave > .001) {
      arm.sh.quaternion.slerp(waveQ, wave);
      arm.el.rotation.x = arm.e * (1 - wave) + (.5 + Math.sin(t * 12) * .45) * wave;
    }
  });
  // bilekler: yazarken ve mouse'tayken avuç aşağı bakar, parmaklar hafifçe öne-aşağı; sağ el kupaya uzanırken ve tutarken
  // avucunu kulba döner (kavrama ekseni); el sallarken önkolla aynı hizada kalır
  arms.forEach(arm => {
    arm.sh.updateMatrixWorld(true);
    arm.el.getWorldPosition(_ew); arm.wr.getWorldPosition(_ww);
    YW.subVectors(_ew, _ww); YW.y = 0; if (YW.lengthSq() < 1e-6) YW.set(0, 0, 1); YW.normalize(); YW.y = .3; YW.normalize();
    ZW.set(0, 1, 0).addScaledVector(YW, -YW.y).normalize(); XW.crossVectors(YW, ZW);
    _wq.setFromRotationMatrix(_bm.makeBasis(XW, YW, ZW));
    arm.el.getWorldQuaternion(_eq).invert(); const rest = _eq.clone().multiply(_wq);
    const restW = arm.side > 0 ? 1 - wave : 1;
    arm.wr.quaternion.identity().slerp(rest, restW);
    if (arm.side > 0) {
      const gripOn = sip.t >= SIP.reach * .4 && sip.t < SIP.lower + .15;
      arm.wg += ((gripOn ? 1 : 0) - arm.wg) * Math.min(1, dt * 7);
      if (arm.wg > .001) {
        gripBasis(arm, sip.held ? sipTip(sip.t) : 0);
        _wq.setFromRotationMatrix(_bm.makeBasis(XW, YW, ZW));
        arm.wr.quaternion.slerp(_eq.multiply(_wq), arm.wg);
      }
    }
    arm.wr.updateMatrixWorld(true);
  });
  if (sip.t >= 0) {
    const arm = arms[1]; arm.wr.getWorldPosition(_hw);
    if (!sip.held && sip.t < SIP.lower) sip.close = _hw.distanceTo(_g) < .03;
    if (!sip.held && sip.t >= SIP.reach - .001 && sip.t < SIP.lower && (sip.close || sip.wait >= .8)) {      // kavradı
      sip.g0.copy(desk.worldToLocal(_g.clone()));
      scene.attach(mg); items.mug.off = true;
      sip.k = 0; sip.m0p = mg.position.clone(); sip.m0q = mg.quaternion.clone(); sip.held = true;
    }
    if (sip.held) {
      // kupa elle birlikte gider: gövdesi avuçla parmakların arasında (kavrarken kısa bir geçişle oturur)
      const p = sip.t; gripBasis(arm, sipTip(p));
      _mq.setFromRotationMatrix(_bm.makeBasis(YW, XW, _nz.copy(ZW).negate()));
      mugPt(_hw, GRIP.clone().negate(), _mp);
      sip.k = Math.min(1, sip.k + dt / .2); const k = ease(sip.k);
      mg.position.lerpVectors(sip.m0p, _mp, k); mg.quaternion.slerpQuaternions(sip.m0q, _mq, k);
      // güvenlik: masanın üstündeyken tabanı yüzeyin altına inemez
      const L = desk.worldToLocal(mg.position.clone());
      if (Math.abs(L.x) < DESK_HX + .05 && Math.abs(L.z) < DESK_HZ + .05 && L.y < DESK_Y + .002) { L.y = DESK_Y + .002; mg.position.copy(desk.localToWorld(L)); }
      if (p >= SIP.lower) {                                       // masaya bıraktı: dik, aynı yönde
        desk.attach(mg); const e = new THREE.Euler().setFromQuaternion(mg.quaternion, 'YXZ'); mg.rotation.set(0, e.y, 0);
        mg.position.y = Math.max(mg.position.y, DESK_Y);
        Object.assign(items.mug, { y: Math.max(0, mg.position.y - DESK_Y), v: 0, rx: 0, rz: 0, vrx: 0, vrz: 0, off: false });
        sip.held = false;
      }
    }
  }
  const drinking = sip.t >= SIP.lift && sip.t < SIP.drink;
  const hy = Math.sin(t * .7) * .1 * (1 - wave) - 1.0 * wave;
  // içerken başını biraz sağa (kameraya) çevirir: kupa profilden görünür
  const sipYaw = sip.t >= SIP.reach && sip.t < SIP.lower ? -.55 : 0;
  if (sip.t >= 0 || wave >= .05) {   // kahve ve el sallama; diğer zamanlarda bakışı aşağıdaki canlılık bölümü yönetir
    headG.rotation.y += ((sip.t >= 0 ? sipYaw : hy) - headG.rotation.y) * Math.min(1, dt * 4);
    const hx = drinking ? -.14 : .05 * (1 - wave);
    headG.rotation.x += (hx - headG.rotation.x) * Math.min(1, dt * 8);
  }
  torso.rotation.y += ((-.45 * wave - .16 * deskLean - .4 * sk0()) - torso.rotation.y) * Math.min(1, dt * 5);

  // canlılık: nefes alır, göz kırpar, ekrana bakar (üstüne gelince kameraya döner), ağırlığını hafifçe aktarır
  torso.scale.set(1 + Math.sin(t * 1.55) * .008, 1 + Math.sin(t * 1.55) * .012, 1 + Math.sin(t * 1.55) * .01);
  girl.rotation.z = Math.sin(t * .37) * .015;
  if ((blinkT -= dt) < 0) { blinkT = 2.2 + Math.random() * 3.5; blink = .16; }
  blink = Math.max(0, blink - dt);
  const lid = blink > 0 ? Math.max(.08, Math.abs(blink - .08) / .08) : 1;
  // "cidden mi?" bakışı: ekran ilk kez masadan atılınca (kahve ya da el sallama bitince) omzunun üstünden kameraya döner,
  // göz kapakları yarı iner, bir kaşı kalkar, gülümsemesi düzleşir; birkaç saniye sonra işine döner
  if (serious.pending && sip.t < 0 && wave < .05) { serious.pending = false; serious.t = 0; }
  if (serious.t >= 0 && (serious.t += dt) > 3) serious.t = -1;
  const sk = sk0();
  for (const e of eyes) e.scale.y = .92 * lid * (1 - .42 * sk);
  brows.forEach((b, i) => { const up = i === 1 ? .008 : -.002; b.position.y = b.userData.y0 + up * sk; b.rotation.z = b.userData.rz0 + (i === 1 ? -.25 : .12) * sk; });
  smile.scale.set(1 - .25 * sk, 1 - .75 * sk, 1);
  if (sip.t < 0 && wave < .05) {
    const look = hoverName === 'girl' || sk > .01 ? camera.position : mon.localToWorld(_lookP.set(Math.sin(t * .5) * .18 + (Math.random() < .004 ? .3 : 0), .45, 0));
    headG.updateWorldMatrix(true, false);
    const lp2 = headG.parent.worldToLocal(look.clone());
    const yawF = Math.atan2(-lp2.x, -lp2.z), pitchF = Math.atan2(lp2.y - headG.position.y, Math.hypot(lp2.x, lp2.z));
    const yawT = clamp(yawF, -.7 - .75 * sk, .7 + .75 * sk), pitchT = clamp(pitchF * .6, -.35, .3);   // pozitif: yukarı bakar
    headG.rotation.z += (-.12 * sk - headG.rotation.z) * Math.min(1, dt * 6);   // başını hafifçe yana eğer
    headG.rotation.y += (yawT - headG.rotation.y) * Math.min(1, dt * 3);
    headG.rotation.x += (pitchT + (typing ? Math.sin(t * 2) * .02 : 0) - headG.rotation.x) * Math.min(1, dt * 3);
    // kafanın yetişemediği kısmı gözler tamamlar: bakılan yere (üstüne gelinince kameraya) doğrudan bakar
    for (const e of eyes) { const bl = e.userData.ball;
      bl.rotation.x += (clamp(pitchF - headG.rotation.x, -.3, .3) - bl.rotation.x) * Math.min(1, dt * 10);
      bl.rotation.y += (clamp(yawF - headG.rotation.y, -.35, .35) - bl.rotation.y) * Math.min(1, dt * 10); }
  }
  // parmaklar: yazarken sırayla tuşa basar, mouse'u tutarken hafif kıvrık, kupayı tutarken kulbu sarar, el sallarken açık
  arms.forEach((arm, ai) => {
    const grip = arm.side > 0 && (sip.held || sip.close) && sip.t < SIP.lower + .05, open = arm.side > 0 && (wave > .4 || (sip.t >= 0 && sip.t < SIP.reach && !sip.held));   // uzanırken el açık, kupaya değince kapanır
    const k = Math.min(1, dt * 18);
    arm.fingers.forEach((fg, i) => {
      const press = typing && !(arm.side > 0 && !(turbo > 0) && reachM) ? Math.max(0, Math.sin(t * 15 * fast + i * 1.9 + ai * 2.7)) * .5 : 0;
      const a = grip ? GRIP_A[i] : open ? .08 : .38 + press + (arm.side > 0 && !typing ? .22 : 0);
      const b = grip ? GRIP_B[i] : open ? .05 : .32 + press * .6 + (arm.side > 0 && !typing ? .2 : 0);
      fg.rotation.x += (a - fg.rotation.x) * k; fg.userData.f2.rotation.x += (b - fg.userData.f2.rotation.x) * k;
    });
    arm.th.rotation.x += ((grip ? GRIP_TH[0] : open ? .05 : .35) - arm.th.rotation.x) * k;
    arm.th.rotation.z += (arm.side * (grip ? GRIP_TH[2] : .55) - arm.th.rotation.z) * k;   // kavrarken başparmak parmaklara yanaşır
    arm.th2.rotation.x += ((grip ? GRIP_TH[1] : open ? 0 : .25) - arm.th2.rotation.x) * k;
  });

  lampLight.intensity += ((lampOn ? 5 : 0) - lampLight.intensity) * Math.min(1, dt * 8);

  steamTick(dt);
  for (let i = steam.length - 1; i >= 0; i--) {
    const s = steam[i]; s.userData.t += dt; const u = s.userData.t;
    if (u < 0) continue;
    s.position.y = (s.userData.soft ? .13 : .1) + u * .14; s.position.x += (s.userData.vx + Math.sin(u * 3 + s.id) * .01) * dt; s.scale.setScalar(s.userData.soft ? .035 + u * .06 : .04 + u * .06);
    s.material.opacity = Math.max(0, Math.sin(Math.min(1, u / 1.6) * Math.PI)) * (s.userData.soft ? .55 * smooth(.05, .45, u) : .7);
    if (u > 1.6) { mg.remove(s); s.material.dispose(); steam.splice(i, 1); }
  }

  const dp = dust.geometry.attributes.position;
  if (!reduce) { for (let i = 0; i < dp.count; i++) { let y = dp.getY(i) + dt * (.05 + H * .12); if (y > 5) y = -3; dp.setY(i, y); } dp.needsUpdate = true; }
  dust.rotation.y += dt * .01;

  updateInspect(Math.min(raw, .1));   // yavaş karede de geçiş zamanında biter
  renderer.render(scene, camera);   // yakın bakışta da arka sahne çalışmaya devam eder
  if (insp.name) { renderer.autoClear = false; renderer.render(dimScene, camera); renderer.clearDepth(); renderer.render(inspScene, camera); renderer.autoClear = true; }
  requestAnimationFrame(loop);
}
drawScreen(0);
loop();
$('#loading').classList.add('done');
// İlk kez gelen ziyaretçiye masanın kurcalanabildiğini söyler; "?" düğmesiyle yeniden açılır
{
  const hint = $('#hint'), help = $('#help'), KEY = 'bcbs-ipucu-goruldu';
  const show = () => { hint.hidden = false; requestAnimationFrame(() => hint.classList.add('on')); help.setAttribute('aria-expanded', 'true'); };
  const hide = () => { hint.classList.remove('on'); help.setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!hint.classList.contains('on')) hint.hidden = true; }, 250); try { localStorage.setItem(KEY, '1'); } catch {} };
  hint.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', hide));
  hint.querySelector('[data-about]').addEventListener('click', () => { hide(); act('note'); });
  help.addEventListener('click', () => hint.hidden ? show() : hide());
  addEventListener('keydown', e => { if (e.key === 'Escape' && !hint.hidden && !insp.name) hide(); });
  let seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch {}
  if (!seen) setTimeout(show, 1400);
}
