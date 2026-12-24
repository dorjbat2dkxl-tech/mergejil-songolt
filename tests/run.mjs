// Мэргэжил сонголт — автомат тест.
// Ажиллуулах: npm test   (Netlify байршуулах бүрт автоматаар ажиллана; алдаа гарвал сайт шинэчлэгдэхгүй)
import jsdomPkg from "jsdom";
const { JSDOM, VirtualConsole } = jsdomPkg;
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.error("  ✗ " + msg); } };
const section = (t) => console.log("\n■ " + t);

// data/*.js файлуудыг хуудас руу шууд оруулна (сүлжээ ашиглахгүй)
const inlineLocal = (html) => html.replace(/<script src="(data\/[\w-]+\.js)"><\/script>/g, (m, f) => "<script>" + fs.readFileSync(path.join(ROOT, f), "utf8") + "</script>");

async function load(file) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => { if (!/Could not load img|Not implemented/.test(String(e.message))) errors.push(String(e.message)); });
  const dom = new JSDOM(inlineLocal(fs.readFileSync(path.join(ROOT, file), "utf8")), {
    url: "https://test.local/" + file, runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.__MS_TEST_HOOK = true;
      w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {};
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.fetch = () => Promise.reject(new Error("offline"));
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    },
  });
  await new Promise((r) => dom.window.addEventListener("load", r));
  await new Promise((r) => setTimeout(r, 50));
  return { w: dom.window, errors };
}

/* ---------------- 1. Үндсэн хуудас ачаалагдана ---------------- */
section("Үндсэн хуудас");
const { w, errors } = await load("index.html");
ok(errors.length === 0, "хуудас ачаалахад JavaScript алдаа гарсан: " + errors.join(" | "));
const T = w.__MS_TEST;
ok(!!T, "тестийн холболт (__MS_TEST) олдсонгүй");
if (!T) { console.error("\nТест зогслоо."); process.exit(1); }
ok(w.document.querySelector("#app h3"), "судалгааны хэсэг зурагдсангүй");

/* ---------------- 2. Өгөгдлийн бүрэн бүтэн байдал ---------------- */
section("Өгөгдлийн файлууд (data/)");
const HEX = "RIASEC", subjIds = new Set(T.SUBJECTS.map((s) => s.id)), careerIds = new Set(T.CAREERS.map((c) => c.id));
ok(T.realItems().length === 30, "RIASEC асуулт 30 байх ёстой, " + T.realItems().length + " байна");
for (const c of HEX) ok(T.realItems().filter((i) => i.c === c).length === 5, c + " хэв шинжид 5 асуулт байх ёстой");
ok(T.SKILLS.length >= 6 && HEX.split("").every((c) => T.SKILLS.some((s) => s.c === c)), "хэв шинж бүрт дор хаяж 1 чадвар байх ёстой");
ok(careerIds.size === T.CAREERS.length, "мэргэжлийн id давхардсан");
for (const c of T.CAREERS) {
  const tag = "мэргэжил «" + c.n + "»";
  ok(typeof c.n === "string" && c.n.length > 2, tag + ": нэргүй");
  ok(/^[RIASEC]{3}$/.test(c.code) && new Set(c.code).size === 3, tag + ": код 3 өөр RIASEC үсэг байх ёстой (" + c.code + ")");
  ok(Array.isArray(c.subj) && c.subj.length > 0 && c.subj.every((s) => subjIds.has(s)), tag + ": хичээлийн id буруу (" + c.subj + ")");
  ok(typeof c.study === "string" && c.study.length > 3, tag + ": «хаана суралцах» хоосон");
  ok(Array.isArray(c.dev) && c.dev.length > 0, tag + ": хөгжүүлэх чадвар хоосон");
  ok(c.cost in T.COST, tag + ": зардлын түвшин буруу (" + c.cost + ")");
  ok(typeof c.team === "number" && typeof c.out === "number", tag + ": ажлын хэв маягийн утга дутуу");
}
ok(T.THEMB.length > 50, "босго онооны мөр хэт цөөн: " + T.THEMB.length);
T.THEMB.forEach((r, i) => {
  const tag = "босго оноо #" + (i + 1) + " (" + (r.uni || "?") + ")";
  ok(typeof r.uni === "string" && r.uni.length > 1, tag + ": сургуулийн нэр хоосон");
  ok(r.score !== undefined && r.score !== "", tag + ": оноо хоосон");
  ok(Array.isArray(r.dirs) && r.dirs.length > 0 && r.dirs.every((d) => d === "all" || careerIds.has(d)), tag + ": чиглэл (dirs) буруу: " + r.dirs);
});
for (const c of T.CAREERS) { let e = null; try { T.thFor(c.id); } catch (x) { e = x; } ok(!e, "thFor(" + c.id + ") алдаа: " + e); }

/* ---------------- 3. ЭЕШ сорилгын оноо ---------------- */
section("ЭЕШ сорилгын түлхүүр, оноо");
const ids = new Set();
for (const t of T.BUILT) {
  const tag = "сорилго «" + t.t + "»";
  ok(!ids.has(t.id), tag + ": id давхардсан (" + t.id + ")"); ids.add(t.id);
  const key = String(t.key || "").toUpperCase();
  ok(/^[A-E\-\s?]*$/.test(key) && /[A-E]/.test(key), tag + ": түлхүүрт A–E-ээс өөр тэмдэгт байна");
  const P = T.PT(t), N = T.NQ(t);
  ok(P.length >= N, tag + ": оноо (" + P.length + ") асуултын тооноос (" + N + ") цөөн");
  ok(P.slice(0, N).every((x) => Number.isFinite(x) && x >= 0), tag + ": оноо тоо биш");
  let max = 0; for (let i = 0; i < N; i++) if (/[A-E]/.test(key[i])) max += P[i];
  ok(max > 0 && max <= 100, tag + ": боломжит дээд оноо хэвийн бус (" + max + ")");
  (t.p2 || []).forEach(([nm, bl]) => ok(bl && Object.keys(bl).length > 0 && Object.values(bl).every((v) => /^\d+$/.test(String(v))), tag + ": 2-р хэсгийн " + nm + " хариу тоо биш"));
}
const maxOf = (pred) => { const t = T.BUILT.find(pred); if (!t) return null; const k = t.key.toUpperCase(), P = T.PT(t); let m = 0; for (let i = 0; i < T.NQ(t); i++) if (/[A-E]/.test(k[i])) m += P[i]; return m; };
ok(maxOf((t) => t.id === "e24A") === 72, "Математик 2024 A: дээд оноо 72 байх ёстой, " + maxOf((t) => t.id === "e24A"));
const phys = maxOf((t) => /Физик/.test(t.sub) && /2024/.test(t.t) && /A/.test(t.t));
ok(phys === null || phys === 76, "Физик 2024 A: дээд оноо 76 байх ёстой, " + phys);

/* ---------------- 4. RIASEC тооцоо ---------------- */
section("RIASEC профайл ба мэргэжлийн тохироо");
const items = (f) => Object.fromEntries(T.ITEMS.map((i) => [i.id, i.c ? f(i.c) : 2]));
const skills = (v) => Object.fromEntries(T.SKILLS.map((s) => [s.id, v]));
T.setSt({ items: items(() => 3), skills: skills(3) });
let p = T.profile();
ok(HEX.split("").every((c) => p[c] === 50), "бүгд 3 үед профайл 50 байх ёстой: " + JSON.stringify(p));
T.setSt({ items: items(() => 5), skills: skills(5) });
p = T.profile(); ok(HEX.split("").every((c) => p[c] === 100), "бүгд 5 үед профайл 100 байх ёстой");
T.setSt({ items: items(() => 1), skills: skills(1) });
p = T.profile(); ok(HEX.split("").every((c) => p[c] === 0), "бүгд 1 үед профайл 0 байх ёстой");
for (const c of HEX) {
  T.setSt({ items: items((x) => (x === c ? 5 : 1)), skills: skills(3) });
  p = T.profile(); const code = T.hcode(p);
  ok(code[0] === c, c + " хэв шинжийг өндөр үнэлэхэд Холландын код " + c + "-ээр эхлэх ёстой, " + code + " гарав");
  const res = T.compute();
  ok(res.length === 5, "compute 5 чиглэл буцаах ёстой");
  ok(res.every((r, i) => i === 0 || res[i - 1].total >= r.total), "чиглэлүүд тохироогоор эрэмбэлэгдээгүй");
  ok(res.every((r) => r.total >= 5 && r.total <= 98), "тохирооны хувь 5–98-аас гарсан");
  ok(res[0].c.code.includes(c), c + "-д хамгийн тохирох чиглэлийн кодонд " + c + " орох ёстой (" + res[0].c.n + " " + res[0].c.code + ")");
}

/* ---------------- 5. Хариултын чанар ---------------- */
section("Хариултын чанарын шалгалт");
T.setSt({ items: Object.assign(items(() => 4), { chk: 5 }), skills: skills(3) });
ok(T.quality().flags.some((f) => /Анхаарлын/.test(f)), "анхаарлын асуултад буруу хариулахад анхааруулга гарах ёстой");
T.setSt({ items: items((c) => ({ R: 5, I: 4, A: 1, S: 2, E: 3, C: 1 })[c]), skills: skills(3), grades: Object.fromEntries(T.SUBJECTS.map((s) => [s.id, "4"])), tItems: 300 });
ok(T.quality().ok, "хэвийн хариултад анхааруулга гарах ёсгүй: " + T.quality().flags.join("; "));

/* ---------------- 6. Шинжилгээний хуудас ---------------- */
section("Судалгааны шинжилгээний хуудас (analyze.html)");
const A = await load("analyze.html");
ok(A.errors.length === 0, "analyze.html алдаа: " + A.errors.join(" | "));
const S = A.w.__MS_STATS;
ok(!!S, "статистикийн функц олдсонгүй");
if (S) {
  // Мэдэгдэж буй утгатай харьцуулна (scipy-гаар шалгасан)
  ok(Math.abs(S.tP(2.1, 29) - 0.04454) < 1e-4, "t-шалгуурын p утга буруу");
  ok(Math.abs(S.tP(1.2, 10) - 0.2578) < 1e-4, "t-шалгуурын p утга буруу (2)");
  const M = [[1, 2, 2], [2, 3, 3], [3, 3, 4], [4, 5, 4], [5, 4, 5]];
  ok(Math.abs(S.alpha(M) - 0.9333) < 1e-3, "Кронбахын альфа буруу: " + S.alpha(M));
  const rows = S.parseCSV('a,b\n"x, ""y""",2\n3,"4\n5"\n');
  ok(rows.length === 2 && rows[0].a === 'x, "y"' && rows[1].b === "4\n5", "CSV задлагч буруу");
}

console.log(`\n${fail ? "✗" : "✓"} ${pass} шалгалт амжилттай, ${fail} алдаа`);
process.exit(fail ? 1 : 0);
