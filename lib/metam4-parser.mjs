/**
 * METAM4 Export Parser
 * =====================
 * Turnier Protokoll System (TPS) / METAMORPHOZ 4 statik HTML export'ini
 * okur ve platformun veri modeline çevirir.
 *
 * Kaynak yapı (METAM4.rar içinde):
 *   METAM4/<discipline>/index.htm          -> yarışma listesi
 *   METAM4/<discipline>/<NNNN>/compreport.htm  -> yarışma raporu (meta + jüri)
 *   METAM4/<discipline>/<NNNN>/totalresults.htm -> sıralama tablosu
 *   METAM4/<discipline>/<NNNN>/final.htm        -> skating detayı (kural 9/10/11)
 *   METAM4/<discipline>/<NNNN>/marking.htm      -> elemeye kalanlar
 *
 * Encoding: ISO-8859-1 (latin1)
 */

import { createExtractorFromData } from 'node-unrar-js';
import { categoryGenderCode, guessFormCode } from './gender.mjs';

// ---------------------------------------------------------------------------
// HTML yardımcıları
// ---------------------------------------------------------------------------

const ENTITIES = {
  '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"',
  '&#39;': "'", '&aacute;': 'á', '&egrave;': 'è', '&uuml;': 'ü', '&ouml;': 'ö',
  '&ccedil;': 'ç', '&sdot;': '·', '&hellip;': '…', '&ndash;': '–',
};

export function decodeEntities(s) {
  return s
    .replace(/&[a-zA-Z#0-9]+;/g, (m) => ENTITIES[m.toLowerCase()] ?? m)
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)));
}

export function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, '')).replace(/ /g, ' ');
}

/** Tek değeri diziye çevirir (undefined -> []). */
export function toArray(v) {
  if (v == null || v === '') return [];
  return Array.isArray(v) ? v : [v];
}

/** Hücre içeriğini satırlara böler (<br> ve <p> ayırıcı). */
export function cellLines(html) {
  return stripTags(html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/?p[^>]*>/gi, '\n'))
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l.length > 0);
}

/** HTML'deki <tr> satırlarını, colspan genişletilmiş hücre dizilerine çevirir. */
export function parseRows(html) {
  const out = [];
  const trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let m;
  while ((m = trRe.exec(html)) !== null) {
    const rowHtml = m[1];
    const cells = [];
    const cellRe = /<(t[dh])([^>]*)>([\s\S]*?)<\/\1>/gi;
    let c;
    while ((c = cellRe.exec(rowHtml)) !== null) {
      const attrs = c[2] || '';
      const spanM = /colspan\s*=\s*"?(\d+)/i.exec(attrs);
      const span = spanM ? Number(spanM[1]) : 1;
      const inner = c[3] || '';
      const lines = cellLines(inner);
      const cell = {
        html: inner,
        text: lines.join(' '),
        lines,
        isHeader: c[1].toLowerCase() === 'th',
        width: (/\swidth\s*=\s*"?(\d+)%?/i.exec(attrs) || [])[1] || null,
      };
      cells.push(cell);
      for (let i = 1; i < span; i++) cells.push({ ...cell, text: '', lines: [], isHeader: cell.isHeader, colspan: true });
    }
    if (cells.length) out.push(cells);
  }
  return out;
}

/** İki hücreli (etiket|değer) satırları nesneye çevirir. Sadece ilk tekrarı alır. */
export function parseKeyValueTable(rowsOrHtml) {
  const rows = typeof rowsOrHtml === 'string' ? parseRows(rowsOrHtml) : rowsOrHtml;
  const out = {};
  for (const row of rows) {
    if (row.length < 2) continue;
    const key = row[0].text.trim();
    const val = row[1].lines.join(' ').trim();
    if (!key || !val) continue;
    if (key in out) continue;              // ilk kayıt kazanır
    out[key] = val;
  }
  return out;
}

/** "A: TUGBA UTE" gibi satırları [{label, full_name}] listesine çevirir. */
export function parseAdjudicators(rows) {
  const judges = [];
  for (const row of rows) {
    for (const cell of row) {
      const t = cell.text.trim();
      const m = /^([A-H]):\s*(.+)$/.exec(t);
      if (m) judges.push({ label: m[1], full_name: m[2].trim() });
    }
  }
  return judges;
}

/** "No. | Name / Club | Round | ... | Place" başlığından kolon haritası çıkarır. */
export function buildColumnMap(headerRows) {
  // En çok dolu hücreye sahip başlık satırını seç
  let header = null;
  for (const r of headerRows) {
    const labels = r.map((c) => c.text.trim());
    if (labels.some((l) => /^(No\.?|Name \/ Club|Round|Place|Sum|ABCDE Su|ABC Su)$/i.test(l))) {
      if (!header || labels.filter(Boolean).length > header.filter(Boolean).length) header = labels;
    }
  }
  return header || [];
}

// ---------------------------------------------------------------------------
// Dosya bazlı parser'lar
// ---------------------------------------------------------------------------

/** compreport.htm -> yarışma meta verisi + jüri listesi */
export function parseCompetitionReport(html) {
  const rows = parseRows(html);

  // Sonuç tablosunun başlık satırını bul: [Place][Name][Club / Nation]
  let resultsStart = -1;
  for (let i = 0; i < rows.length; i++) {
    const c = rows[i].map((x) => x.text.trim());
    if (c[0] === 'Place' && /^Name/i.test(c[1] || '') && c.length >= 3) { resultsStart = i; break; }
  }

  // Meta verisi SADECE sonuç tablosundan ÖNCEki satırlardan alınır
  const metaRows = resultsStart === -1 ? rows : rows.slice(0, resultsStart);
  const kv = parseKeyValueTable(metaRows);

  const meta = {
    date: kv['Date'] || null,
    place: kv['Place'] || null,
    organizer: kv['Organizer'] || null,
    executor: kv['Executor'] || null,
    competition: kv['Competition'] || null,
    title: kv['Title'] || null,
    chairman: kv['Chairman'] || null,
    scrutineers: toArray(kv['Scrutineer(s)'] || kv['Scrutineer']),
  };

  // Yarışma başlığı: "METAMORPHOZ 4 on 22.12.2024 at BURSA"
  // (dosyanın hangi yarışmaya ait olduğunu yayınlama öncesi doğrulamak için)
  const eventLineRaw = /<p[^>]*class="uu1"[^>]*>([\s\S]*?)<\/p>/i.exec(html);
  if (eventLineRaw) {
    const line = stripTags(eventLineRaw[1]).replace(/\s+/g, ' ').trim();
    const m = /^(.*?)\s+on\s+(.+?)\s+at\s+(.*)$/i.exec(line);
    if (m) {
      meta.event_name = m[1].trim();
      meta.event_date = m[2].trim();
      meta.event_place = m[3].trim();
    }
  }

  // Jüri listesi: "Adjudicator(s)" bölümünden A:/B:/C: hücreleri
  const judges = [];
  let inAdjudicators = false;
  for (const row of metaRows) {
    const first = row[0]?.text.trim() || '';
    // "Adjudicator(s)" etiketi bu satirin ilk hucreSinde ise, ayni satirda
    // duran ilk juri (orn. "A: TUGBA UTE") DA okunmalidir.
    if (/^Adjudicator/i.test(first)) inAdjudicators = true;
    if (!inAdjudicators) continue;
    for (const cell of row) {
      const m = /^([A-H]):\s*(.+)$/.exec(cell.text.trim());
      if (m) judges.push({ label: m[1], full_name: m[2].trim() });
    }
  }

  // Sonuç tablosu: Place | Name | Club / Nation
  const placements = [];
  const rounds = [];
  for (const row of (resultsStart === -1 ? [] : rows.slice(resultsStart + 1))) {
    const cells = row.filter((c) => !c.colspan);
    if (cells.length !== 3) continue;
    const c0 = cells[0].text.trim();
    const c1 = cells[1].text.trim();
    const c2 = cells[2].text.trim();

    // Sıralama satırı: ilk hücre sayısal
    if (/^\d+$/.test(c0)) {
      if (c1) placements.push({ place: Number(c0), name: c1, club: c2 });
      continue;
    }
    // Tur istatistiği satırı: "Final | 2 | -"  (ikinci hücre sayısal veya '-')
    if (/^(Final|\d+)$/.test(c0) && (/^\d+$/.test(c1) || c1 === '-')) {
      rounds.push({ round: c0, couples_danced: c1, couples_set: c2 });
    }
  }

  return { meta, judges, placements, rounds };
}

/**
 * totalresults.htm -> her performans için sıralama, jüri puanları, kulüp
 * "Name / Club" hücresi iki satır içerir: satır1 = dansçı adı, satır2 = kulüp
 */
export function parseTotalResults(html) {
  const rows = parseRows(html);

  // Başlık satırını bul → kolon indeksleri
  let header = [];
  let headerIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 12); i++) {
    const labels = rows[i].map((c) => c.text.trim());
    if (labels.some((l) => /^No\.?$/i.test(l)) && labels.some((l) => /Place/i.test(l))) {
      header = labels; headerIdx = i; break;
    }
  }
  if (headerIdx === -1) return { performances: [], judges: [] };

  const col = {};
  header.forEach((label, i) => {
    if (/^No\.?$/i.test(label)) col.no = i;
    else if (/Name \/ Club/i.test(label)) col.name = i;
    else if (/^Round$/i.test(label)) col.round = i;
    else if (/Place/i.test(label)) col.place = i;
    else if (/^Sum$/i.test(label)) col.sum = i;
    else if (/Su$|ABC/i.test(label)) col.marks = i;
  });

  // Jüri listesi sayfanın üstünde
  const judges = [];
  for (const row of rows.slice(0, headerIdx)) {
    for (const cell of row) {
      const m = /^([A-H]):\s*(.+)$/.exec(cell.text.trim());
      if (m) judges.push({ label: m[1], full_name: m[2].trim() });
    }
  }

  const performances = [];
  for (const row of rows.slice(headerIdx + 1)) {
    const get = (key) => (col[key] != null ? row[col[key]] : null);
    const noCell = get('no');
    if (!noCell) continue;
    const no = noCell.text.trim();
    if (!/^\d+$/.test(no)) continue;

    const nameCell = get('name');
    const lines = nameCell ? nameCell.lines : [];
    const displayName = lines[0] || '';
    const club = lines.length > 1 ? lines.slice(1).join(' ') : '';

    const marksCell = get('marks')
    const marksStr = (marksCell?.text || '').trim();
    const placeStr = (get('place')?.text || '').trim();
    const round = (get('round')?.text || 'Final').trim();

    // "ABCDE Su" hucresi METAM4'te iki bicimde gelir:
    //  1) PUAN veren disiplinler : "311"                 -> tek satir, rakamlar
    //  2) SIRALAMA veren disiplinler:
    //       "XXXXX 5"  -> desen + siralayan juri sayisi (her tur icin satir)
    //       "12222"    -> son satir: her jurinin degeri
    //     (bazi hucrelerde deger satiri yoktur: son gecen finale ulasmamistir)
    // Bu yuzden degerler SADECE son saf rakam satirindan alinir.
    const marksLines = (marksCell?.lines || [])
      .map((l) => String(l).replace(/\u00a0/g, ' ').trim())
      .filter(Boolean)
    const valueLine = [...marksLines]
      .reverse()
      .find((l) => /^[\d\s]+$/.test(l) && /\d/.test(l))
    const judgeMarks = valueLine
      ? valueLine.replace(/\s+/g, '').split('').map((c) => Number(c))
      : []

    performances.push({
      bib_number: Number(no),
      name: displayName,
      club,
      round,
      marks: marksStr || null,
      judge_marks: judgeMarks,
      // Toplam DAIMA juri degerlerinin toplamidir.
      // METAM4'teki "Sum" sutunu siralama disiplinlerinde "siralayan juri
      // sayisi"dir (puan degil) -> hicbir zaman kullanilmaz.
      sum: judgeMarks.reduce((a, b) => a + b, 0),
      // Juri degerleri 1..5 arasi küçük ve sıralama mantigi varsa 'placement'.
      // (PuAN veren disiplinlerde degerler 1..10 arasi olabilir; ayirt etmek
      // icin hucredeki "desen + juri sayisi" satirlarina bakilir.)
      scoring_mode: marksLines.length > 1 || (judges.length > 0 && valueLine === undefined)
        ? 'placement'
        : 'points',
      place: placeStr ? Number(placeStr) : null,
    });
  }

  return { performances, judges, header };
}

/** final.htm -> skating hesabı detayı (kural 9/10/11) */
export function parseFinal(html) {
  const rows = parseRows(html);
  const details = [];

  // final.htm birden fazla tablo icerebilir (tur/tur final). Her tablo
  // kendi basligini tasir: "No. | A | B | C | ... | Place | Sum"
  let header = null; // { judgeIdx: {A:0,...}, placeIdx, sumIdx }
  const findHeader = (cells) => {
    const noIdx = cells.findIndex(
      (c) => /^(no|no\.)$/i.test(c.text.trim())
    );
    if (noIdx < 0) return null;
    const judgeIdx = {};
    for (let i = noIdx + 1; i < cells.length; i++) {
      const t = cells[i].text.trim();
      if (/^[A-H]$/.test(t)) {
        judgeIdx[t] = i;
        continue;
      }
      if (/^(place|sira|sum|toplam)$/i.test(t)) {
        if (/^(place|sira)$/i.test(t)) headerPlace = i;
        else headerSum = i;
        continue;
      }
      break;
    }
    return { judgeIdx, noIdx };
  };
  let headerPlace = null;
  let headerSum = null;

  for (const row of rows) {
    if (row.length < 3) continue;
    const h = findHeader(row);
    if (h && Object.keys(h.judgeIdx).length) {
      header = h;
      // yeni baslik -> yeni tablo; place/sum indekslerini sifirla
      const placeCell = row.findIndex((c) => /^(place|sira)$/i.test(c.text.trim()));
      const sumCell = row.findIndex((c) => /^(sum|toplam)$/i.test(c.text.trim()));
      headerPlace = placeCell >= 0 ? placeCell : null;
      headerSum = sumCell >= 0 ? sumCell : null;
      continue;
    }
    if (!header) continue;

    const cells = row.filter((c) => !c.colspan);
    if (cells.length < 3) continue;
    const no = cells[0].text.trim();
    if (!/^\d+$/.test(no)) continue;

    const judge_marks = {};
    for (const [label, idx] of Object.entries(header.judgeIdx)) {
      const raw = row[idx]?.text?.trim();
      judge_marks[label] = raw && raw !== '-' ? raw : null;
    }
    const placeRaw = headerPlace != null ? row[headerPlace]?.text?.trim() : null;
    const sumRaw = headerSum != null ? row[headerSum]?.text?.trim() : null;

    details.push({
      bib_number: Number(no),
      judge_marks,
      place: placeRaw && placeRaw !== '-' ? placeRaw : null,
      sum: sumRaw && sumRaw !== '-' ? sumRaw : null,
    });
  }
  return { details };
}

/**
 * marking.htm -> final'a kalanlar, başlangıç/bitiş sıraları
 * Yapı:
 *   [Number of couples: N][Number]
 *   [Name of adjudicators][bib1][bib2][bib3]
 *   [Qual. for Final][X][X][X]
 *   [Addition Final][2][3][1]
 *   [Number][bib1][bib2][bib3]
 *   [Place from][2][3][1]
 */
export function parseMarking(html) {
  const rows = parseRows(html);
  const out = {
    couples_count: null,
    numbers: [],
    qualified: [],
    addition: [],
    place_from: [],
    place_to: [],
  };

  for (const row of rows) {
    const cells = row.filter((c) => !c.colspan);
    if (!cells.length) continue;
    const label = cells[0].text.trim();

    if (/^Number of couples/i.test(label)) {
      const m = /(\d+)/.exec(label);
      out.couples_count = m ? Number(m[1]) : null;
      continue;
    }
    if (/^Number$/i.test(label)) {
      out.numbers = cells.slice(1).map((c) => c.text.trim()).filter(Boolean);
      continue;
    }
    if (/^Qual\. for Final/i.test(label)) {
      out.qualified = cells.slice(1).map((c) => c.text.trim()).filter(Boolean);
      continue;
    }
    if (/^Addition Final/i.test(label)) {
      out.addition = cells.slice(1).map((c) => c.text.trim()).filter(Boolean);
      continue;
    }
    if (/^Place from/i.test(label)) {
      out.place_from = cells.slice(1).map((c) => c.text.trim()).filter(Boolean);
      continue;
    }
    if (/^Place to/i.test(label)) {
      out.place_to = cells.slice(1).map((c) => c.text.trim()).filter(Boolean);
      continue;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Gizlilik: kamuya açık kimlik
// ---------------------------------------------------------------------------

/** Küçük harfe çevirip harf dizilerine ayır (Türkçe harfler dahil). */
function wordTokens(text) {
  return (String(text || '')
    .toLowerCase()
    .match(/[a-zçğıöşüâîû]+/g) || []);
}

/**
 * METAM4 "Name / Club" alanını ikiye ayırır.
 *
 * METAM4'te bu alan kategoriye göre farklı anlam taşır:
 *   - Solo / çift kategorileri  -> doğrudan DANSÇI ADI  (gizlenmeli)
 *   - Dans Show (grup) kategorileri -> "BAŞLIK - N - [üye isimleri]" (başlık yayınlanabilir)
 *
 * @returns {{ title: string|null, realName: string|null }}
 *   title    -> kamuya açık koreografi/şov başlığı (yoksa null -> "Guest N")
 *   realName -> gerçek kişi adı (yalnızca yetkili panel görebilir)
 */
export function splitIdentity(raw) {
  const name = String(raw || '').trim();
  if (!name) return { title: null, realName: null };

  let head = name;
  let members = '';

  const bracket = name.indexOf('[');
  if (bracket > 0) {
    head = name.slice(0, bracket);
    members = name.slice(bracket);
  }

  let candidate = head;
  // "BASLIK and 4 - [ ... ]"  /  "BASLIK - 4 - [ ... ]"
  const mAnd = /^(.*?)\s+and\s+(\d+)\s*-\s*(.*)$/.exec(head);
  const mCount = /^(.*?)\s*-\s*(\d+)\s*-\s*(.*)$/.exec(head);
  if (mAnd) {
    candidate = mAnd[1];
    if (!members) members = mAnd[3];
  } else if (mCount) {
    candidate = mCount[1];
    if (!members) members = mCount[3];
  } else if (bracket > 0) {
    candidate = head.replace(/\s*-\s*$/, '');
  }

  // Üye listesi yoksa bu kayıt bir kişi adıdır -> gizle
  if (!members) return { title: null, realName: name };

  const cand = candidate.replace(/\s*-\s*$/, '').trim();
  if (!cand) return { title: null, realName: name };

  // Başlık adayı üye listesindeki bir isimle çakışıyorsa kişi adıdır -> gizle
  const memberTokens = new Set(wordTokens(members));
  const candTokens = wordTokens(cand);
  if (!candTokens.length) return { title: null, realName: name };
  if (candTokens.some((t) => memberTokens.has(t))) return { title: null, realName: name };

  return { title: cand, realName: name };
}

// ---------------------------------------------------------------------------
// Arşiv gezgini
// ---------------------------------------------------------------------------

/** RAR / ZIP içindeki dosyaları { path, data } listesi olarak döndürür. */
export async function extractArchive(buffer, filename = 'upload.rar') {
  const isRar = filename.toLowerCase().endsWith('.rar') ||
                buffer[0] === 0x52 && buffer[1] === 0x61 && buffer[2] === 0x72;

  if (isRar) {
    const ab = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
    const extractor = await createExtractorFromData({ data: ab });
    const files = [];
    const extracted = extractor.extract();   // filtre yok -> hepsini açar
    for (const entry of extracted.files) {
      if (!entry.extraction) continue;
      if (entry.fileHeader?.flags?.directory) continue;
      files.push({ path: entry.fileHeader.name, data: Buffer.from(entry.extraction) });
    }
    return files;
  }

  // ZIP: minimal merkezi dizin okuyucu (deflate için zlib)
  if (filename.toLowerCase().endsWith('.zip')) {
    const zlib = await import('node:zlib');
    const files = [];
    let offset = 0;
    while (offset < buffer.length - 4) {
      const sig = buffer.readUInt32LE(offset);
      if (sig !== 0x04034b50) break;
      const method = buffer.readUInt16LE(offset + 8);
      const compSize = buffer.readUInt32LE(offset + 18);
      const nameLen = buffer.readUInt16LE(offset + 26);
      const extraLen = buffer.readUInt16LE(offset + 28);
      const name = buffer.toString('utf8', offset + 30, offset + 30 + nameLen);
      const dataStart = offset + 30 + nameLen + extraLen;
      const raw = buffer.subarray(dataStart, dataStart + compSize);
      files.push({
        path: name,
        data: method === 0 ? Buffer.from(raw) : zlib.inflateRawSync(raw),
      });
      offset = dataStart + compSize;
    }
    return files;
  }

  throw new Error(`Desteklenmeyen dosya tipi: ${filename}`);
}

/** Arşivdeki tüm .htm dosyalarını okunabilir içerikle döndürür. */
export async function readHtmlFiles(files) {
  return files
    .filter((f) => /\.html?$/i.test(f.path))
    .map((f) => ({
      path: f.path.replace(/\\/g, '/'),
      html: f.data.toString('latin1'),
    }));
}

/**
 * Tüm export'u platform veri modeline çevirir.
 * @returns {{ source, disciplines: Object, stats: Object }}
 */
export function parseExport(htmlFiles) {
  const byPath = new Map(htmlFiles.map((f) => [f.path, f.html]));
  const disciplines = {};
  const stats = { disciplines: 0, competitions: 0, performances: 0, judges: 0, warnings: [] };

  // <discipline>/<NNNN>/... yapısını bul
  const re = /^.*?([^/]+)\/(\d{4})\/([^/]+\.html?)$/;
  for (const [path, html] of byPath) {
    const m = re.exec(path);
    if (!m) continue;
    const [, discipline, num, file] = m;
    const key = `${discipline}/${num}`;

    if (!disciplines[discipline]) { disciplines[discipline] = {}; stats.disciplines++; }
    const node = disciplines[discipline][key] ||= { ref: key, discipline, number: num };

    if (file === 'compreport.htm') {
      const report = parseCompetitionReport(html);
      node.meta = report.meta;
      node.judges = report.judges;
      node.placements = report.placements;
      node.rounds = report.rounds;
      stats.competitions++;
      stats.judges += report.judges.length;
    } else if (file === 'totalresults.htm') {
      const tr = parseTotalResults(html);
      node.performances = tr.performances;
      if (tr.judges.length && !node.judges) node.judges = tr.judges;
      if (tr.judges.length && node.judges) {
        const seen = new Set(node.judges.map((j) => j.label));
        for (const j of tr.judges) if (!seen.has(j.label)) node.judges.push(j);
      }
      stats.performances += tr.performances.length;
    } else if (file === 'final.htm') {
      node.final = parseFinal(html).details;
    } else if (file === 'marking.htm') {
      node.marking = parseMarking(html);
    } else if (file === 'menu.htm') {
      const t = /<title>([^<]*)<\/title>/i.exec(html);
      if (t) node.menu_title = decodeEntities(t[1]);
    }
  }

  // category başlığı: menu title ya da meta.competition
  for (const disc of Object.values(disciplines)) {
    for (const node of Object.values(disc)) {
      node.category_name = node.meta?.competition || node.menu_title || null;
      node.category_title = node.meta?.title || null;
    }
  }

  // ---------------------------------------------------------------------------
  // Gizlilik: gerçek adları gizle, "Guest N" üret
  // ---------------------------------------------------------------------------
  // Numaralar kategori içinde 1..N verilir ve SQL'in sıralamasıyla (place nulls
  // last, bib_number) birebir aynıdır; böylece önizlemede görünen "Guest N"
  // ile yayınlanan sonuç her zaman örtüşür.
  for (const disc of Object.values(disciplines)) {
    for (const node of Object.values(disc)) {
      const perfs = node.performances ?? [];
      const ordered = [...perfs].sort((a, b) => {
        const pa = a.place == null ? Number.MAX_SAFE_INTEGER : a.place;
        const pb = b.place == null ? Number.MAX_SAFE_INTEGER : b.place;
        if (pa !== pb) return pa - pb;
        return (a.bib_number ?? 0) - (b.bib_number ?? 0);
      });
      // Cinsiyet kodu: form + kategori başlığı/yarışma adından (F, M, FF, MM, FM).
      // Kayıt formunun cinsiyet alanı da aynı kodu kullanır.
      const gForm = guessFormCode(node.category_title, node.category_name);
      const gCode = categoryGenderCode(node.category_title, node.category_name, gForm);

      let guestNo = 0;
      for (const perf of ordered) {
        perf.gender = gCode;
        const identity = splitIdentity(perf.name);
        perf.real_name = identity.realName;
        if (identity.title) {
          perf.name = identity.title;      // koreografi/şov başlığı -> yayınlanır
          perf.guest_number = null;
          perf.is_guest = false;
        } else {
          perf.name = null;                // gerçek ad -> gizlenir
          guestNo += 1;
          perf.guest_number = guestNo;
          perf.is_guest = true;
        }
      }
    }
  }

  return { source: 'metam4', disciplines, stats };
}

/** Tam akış: buffer -> JSON */
export async function parseUpload(buffer, filename) {
  const files = await extractArchive(buffer, filename);
  const htmlFiles = await readHtmlFiles(files);
  if (!htmlFiles.length) {
    throw new Error('Arşivde HTML dosyası bulunamadı. METAM4 export\'unu (.rar/.zip) yükleyin.');
  }
  return parseExport(htmlFiles);
}
