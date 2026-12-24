// Мэргэжил сонголт — тайланг сурагч, эцэг эх, багшид HTML имэйлээр илгээнэ (Brevo).
// Netlify-ийн орчны хувьсагч: BREVO_API_KEY (заавал), SENDER_EMAIL, SENDER_NAME, TEACHER_EMAIL.
// Аюулгүй байдал: HTML-ийг клиентээс авахгүй, зөвхөн бүтэцтэй өгөгдлөөс сервер дээр үүсгэнэ.

const CODES = { R: "Практик", I: "Судлаач", A: "Бүтээлч", S: "Нийгмийн", E: "Удирдагч", C: "Зохион байгуулагч" };
const MAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// чөлөөт текстээс холбоос хасна (спам, фишингээс сэргийлэх)
const clean = (s, n) => String(s == null ? "" : s).replace(/(https?:\/\/|www\.)\S+/gi, "[холбоос]").replace(/\S+\.(com|net|org|mn|ru|io|link|xyz|top)\b\S*/gi, "[холбоос]").slice(0, n);
const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));
const arr = (a, n) => (Array.isArray(a) ? a.slice(0, n) : []);

function render(d, origin) {
  const G = "#17853a", D = "#0b3a1e", Y = "#f6c400", M = "#566357", L = "#e3f3e6", B = "#d6e2d6";
  const name = esc(clean(d.name, 60)), cls = esc(clean(d.cls, 12));
  const code = String(d.code || "").toUpperCase().replace(/[^RIASEC]/g, "").slice(0, 3);
  const prof = {}; for (const k of "RIASEC") prof[k] = num(d.prof && d.prof[k], 0, 100);
  const order = Object.keys(prof).sort((a, b) => prof[b] - prof[a]);
  const careers = arr(d.careers, 3).map((c) => ({
    n: esc(clean(c.n, 80)), pct: num(c.pct, 0, 100),
    subj: arr(c.subj, 6).map((x) => esc(clean(x, 40))), study: esc(clean(c.study, 220)),
    dev: arr(c.dev, 5).map((x) => esc(clean(x, 80))), dem: esc(clean(c.dem, 30)), cost: esc(clean(c.cost, 40)),
    th: arr(c.th, 4).map((x) => esc(clean(x, 120))),
  }));
  const qOk = !!(d.quality && d.quality.ok);
  const flags = arr(d.quality && d.quality.flags, 3).map((x) => esc(clean(x, 160)));
  const ai = esc(clean(d.ai, 4000));
  const date = esc(clean(d.date, 20));
  const top = careers[0];

  const bar = (pct, h = 10, fg = G) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>` +
    (pct > 0 ? `<td width="${pct}%" style="background:${fg};height:${h}px;line-height:${h}px;font-size:0;border-radius:${h / 2}px 0 0 ${h / 2}px">&nbsp;</td>` : "") +
    (pct < 100 ? `<td style="background:${L};height:${h}px;line-height:${h}px;font-size:0">&nbsp;</td>` : "") +
    `</tr></table>`;
  const tile = (label, big, small) =>
    `<td width="33%" valign="top" style="padding:6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f9f4;border:1px solid ${B};border-radius:10px"><tr><td style="padding:12px 12px 10px">
      <div style="font-size:12px;color:${M};text-transform:uppercase;letter-spacing:.3px">${label}</div>
      <div style="font-size:20px;font-weight:bold;color:${D};margin-top:4px;line-height:1.2">${big}</div>
      <div style="font-size:12.5px;color:${M};margin-top:3px;line-height:1.35">${small}</div></td></tr></table></td>`;
  const row = (k, v) => v ? `<tr><td valign="top" style="padding:3px 10px 3px 0;font-size:13px;color:${M};width:118px">${k}</td><td valign="top" style="padding:3px 0;font-size:13.5px;color:#122016">${v}</td></tr>` : "";
  const h2 = (t) => `<h2 style="margin:26px 0 10px;font-size:17px;color:${D};border-bottom:2px solid ${G};padding-bottom:6px">${t}</h2>`;

  let h = `<!DOCTYPE html><html lang="mn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Мэргэжлийн чиг баримжааны тайлан</title></head>
<body style="margin:0;padding:0;background:#eef3ee">
<div style="display:none;max-height:0;overflow:hidden">${name}, таны Холландын код ${code}${top ? " · Тэргүүн чиглэл: " + top.n + " " + top.pct + "%" : ""}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3ee"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#fff;border-radius:14px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#122016;line-height:1.5">
<tr><td style="background:${D};padding:20px 24px;border-bottom:6px solid ${Y}">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td valign="middle" style="padding-right:14px"><img src="${origin}/logo.jpg" width="58" height="58" alt="Түнхэл ЕБС" style="display:block;border-radius:50%;background:#fff"></td>
    <td valign="middle" style="color:#fff"><div style="font-size:12.5px;color:#cfe5d3">Баатар ван С.Наваан-Юндэнгийн нэрэмжит Түнхэл ЕБС</div>
      <div style="font-size:21px;font-weight:bold;line-height:1.25;margin-top:2px">Мэргэжлийн чиг баримжааны тайлан</div></td>
  </tr></table>
</td></tr>
<tr><td style="padding:22px 24px 8px">
  <p style="margin:0 0 6px;font-size:16px">Сайн байна уу, <b>${name}</b>${cls ? " (" + cls + ")" : ""}!</p>
  <p style="margin:0;font-size:14px;color:${M}">Таны ${date}-ны өдөр бөглөсөн «Мэргэжил сонголт» судалгааны дүнг хүргэж байна. Тайланг эцэг эхтэйгээ хамт уншиж ярилцаарай.</p>
</td></tr>
<tr><td style="padding:8px 18px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
  ${tile("Холландын код", code || "—", code.split("").map((c) => CODES[c]).join(" · "))}
  ${tile("Тэргүүн чиглэл", top ? top.pct + "%" : "—", top ? top.n : "")}
  ${tile("Хариултын чанар", qOk ? "Сайн" : "Анхаарах", qOk ? "Хариулт тогтвортой, найдвартай" : "Доорх тайлбарыг уншина уу")}
</tr></table></td></tr>
<tr><td style="padding:0 24px 24px">`;

  if (!qOk && flags.length)
    h += `<div style="margin-top:14px;background:#fff6e0;border-left:4px solid ${Y};padding:10px 12px;font-size:13px;border-radius:6px"><b>Хариултын чанарт анхаарах:</b> ${flags.join("; ")}</div>`;

  h += h2("Сонирхлын хэв шинж (RIASEC)");
  h += `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">` +
    order.map((k, i) => `<tr>
      <td style="padding:5px 10px 5px 0;font-size:13.5px;width:38%;${i < 3 ? "font-weight:bold;color:" + D : "color:" + M}">${CODES[k]} (${k})</td>
      <td style="padding:5px 0">${bar(prof[k], 10, i < 3 ? G : "#8fbf9a")}</td>
      <td align="right" style="padding:5px 0 5px 10px;font-size:13.5px;font-weight:bold;width:34px">${prof[k]}</td></tr>`).join("") + `</table>
    <p style="margin:6px 0 0;font-size:12px;color:${M}">Эхний гурван хэв шинж таны Холландын кодыг бүрдүүлнэ. 0–100 оноо.</p>`;

  h += h2("Танд тохирох чиглэлүүд");
  h += careers.map((c, i) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${B};border-left:5px solid ${i === 0 ? Y : G};border-radius:8px;margin:0 0 12px"><tr><td style="padding:12px 14px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font-size:15.5px;font-weight:bold;color:${D}"><span style="display:inline-block;background:${i === 0 ? Y : L};color:${D};border-radius:50%;width:22px;height:22px;line-height:22px;text-align:center;font-size:12.5px;margin-right:6px">${i + 1}</span>${c.n}</td>
      <td align="right" style="font-size:16px;font-weight:bold;color:${G};white-space:nowrap">${c.pct}%</td></tr>
      <tr><td colspan="2" style="padding:6px 0 8px">${bar(c.pct, 7)}</td></tr></table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${row("Анхаарах хичээл", c.subj.join(", "))}
      ${row("Хаана суралцах", c.study)}
      ${row("Хөгжүүлэх чадвар", c.dev.join("; "))}
      ${row("Эрэлт · Зардал", [c.dem, c.cost].filter(Boolean).join(" · "))}
      ${row("Элсэлтийн босго", c.th.length ? c.th.join("<br>") : "")}
    </table></td></tr></table>`).join("");

  if (ai)
    h += h2("Хиймэл оюун ухааны зөвлөмж") +
      `<div style="background:#f4f9f4;border-radius:8px;padding:12px 14px;font-size:13.5px;white-space:pre-wrap">${ai}</div>`;

  h += h2("Дараагийн алхам") + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${["Энэ тайланг эцэг эхтэйгээ хамт уншиж, сонирхсон чиглэлүүдийнхээ талаар ярилцаарай.",
       "Тэргүүн чиглэлүүдэд шаардагдах хичээлүүддээ энэ улиралд илүү анхаарч, ЭЕШ-ын сорилгоор өөрийгөө шалгаарай.",
       "Анги удирдсан багштайгаа уулзаж, сонирхсон их, дээд сургуулийнхаа элсэлтийн шаардлагыг тодруулаарай."]
      .map((t, i) => `<tr><td valign="top" style="padding:4px 10px 4px 0;width:24px"><div style="background:${G};color:#fff;border-radius:50%;width:22px;height:22px;line-height:22px;text-align:center;font-size:12px;font-weight:bold">${i + 1}</div></td><td style="padding:4px 0;font-size:13.5px">${t}</td></tr>`).join("")}
  </table>`;

  h += `</td></tr>
<tr><td style="background:#f4f9f4;padding:16px 24px;border-top:1px solid ${B};font-size:12px;color:${M};line-height:1.55">
  Энэ бол мэргэжил оноолт биш, санал юм. Эцсийн шийдвэрийг сурагч эцэг эхтэйгээ ярилцаж гаргана. Эрэлт, зардал, босго онооны мэдээлэл урьдчилсан бөгөөд элсэхээс өмнө сургуулийн албан ёсны мэдээллээс шалгана уу.<br><br>
  Асуулт байвал анги удирдсан багш эсвэл <a href="mailto:${esc(TEACHER())}" style="color:${G}">${esc(TEACHER())}</a> хаягаар холбогдоно уу.
  <a href="${origin}/#privacy" style="color:${G}">Нууцлалын бодлого</a> · <a href="${origin}/" style="color:${G}">Мэргэжил сонголт</a>
</td></tr>
</table></td></tr></table></body></html>`;
  return h;
}

function text(d) {
  const L = ["Мэргэжлийн чиг баримжааны тайлан — " + clean(d.name, 60), "Холландын код: " + (d.code || ""), ""];
  arr(d.careers, 3).forEach((c, i) => L.push(`${i + 1}. ${clean(c.n, 80)} — ${num(c.pct, 0, 100)}%`));
  if (d.ai) L.push("", "AI зөвлөмж:", clean(d.ai, 4000));
  L.push("", "Энэ бол мэргэжил оноолт биш, санал юм.");
  return L.join("\n");
}

const TEACHER = () => process.env.TEACHER_EMAIL || "dorjbat2dkxl@moes.edu.mn";

export { render };

export default async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  const raw = await req.text();
  if (raw.length > 30000) return Response.json({ error: "too_large" }, { status: 413 });
  let d;
  try { d = JSON.parse(raw); } catch { return Response.json({ error: "bad_json" }, { status: 400 }); }
  if (!d || typeof d !== "object" || !d.name) return Response.json({ error: "bad_data" }, { status: 400 });

  const to = [];
  const add = (e, n) => { e = String(e || "").trim().toLowerCase(); if (MAIL_RE.test(e) && e.length < 120 && !to.some((x) => x.email === e)) to.push({ email: e, name: n }); };
  add(d.email, clean(d.name, 60));
  add(d.pemail, "Эцэг эх");
  const teacher = TEACHER();
  const origin = new URL(req.url).origin;
  const html = render(d, origin);

  if (!process.env.BREVO_API_KEY) return Response.json({ error: "email_off" }, { status: 503 });
  const body = {
    sender: { name: process.env.SENDER_NAME || "Түнхэл ЕБС · Мэргэжил сонголт", email: process.env.SENDER_EMAIL || teacher },
    to: to.length ? to : [{ email: teacher }],
    subject: "Мэргэжлийн чиг баримжааны тайлан — " + clean(d.name, 60),
    htmlContent: html,
    textContent: text(d),
    replyTo: { email: teacher },
  };
  if (to.length && !to.some((x) => x.email === teacher.toLowerCase())) body.bcc = [{ email: teacher }];
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) return Response.json({ error: "send_failed", status: r.status, detail: (await r.text()).slice(0, 300) }, { status: 502 });
  return Response.json({ ok: true, sent: to.map((x) => x.email) });
};

export const config = {
  path: "/api/report-email",
  method: "POST",
  rateLimit: { windowLimit: 3, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
