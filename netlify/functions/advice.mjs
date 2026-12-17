import Anthropic from "@anthropic-ai/sdk";

// Мэргэжил сонголт — AI зөвлөмж. Netlify AI Gateway-ээр Claude-г дуудна (API түлхүүр шаардлагагүй).
const INSTR = "Чи Монголын ерөнхий боловсролын сургуулийн мэргэжлийн чиг баримжааны зөвлөх. Доорх өгөгдөлд тулгуурлан сурагч болон эцэг эхэд зориулсан зөвлөмжийг монгол хэлээр, дулаахан, ойлгомжтой, 200–280 үгтэй бич. Бүтэц: 1) сурагчийн давуу тал (Холландын хэв шинж, маш дуртай үйл ажиллагаа, дүнгээр), 2) эхний 2–3 чиглэл яагаад тохирох, хүсэл мөрөөдөлтэй нь хэрхэн холбогдох, 3) эцэг эхийн үнэлгээ, хүлээлттэй нийцэл эсвэл зөрүүг хэрхэн ярилцах, 4) ойрын 3 сарын 3 тодорхой алхам (аль хичээлд анхаарах, элсэлтийн босго оноонд хүрэхэд юу хийх гэх мэт). Босго оноог зөвхөн өгөгдөлд байгаагаар дурд. Хариултын чанарт анхаарах зүйл байвал эхэнд нь эелдгээр дурд. Нэг мэргэжил оноож болохгүй, шийдвэрийг сурагч өөрөө гаргана гэдгийг сануул. Тоо, сургуулийн нэр зохиож болохгүй. Markdown тэмдэгт бүү ашигла, энгийн догол мөрөөр бич.";
const MODELS = [process.env.ADVICE_MODEL || "claude-sonnet-5-5", "claude-haiku-5-5"];

export default async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  if (!process.env.ANTHROPIC_BASE_URL && !process.env.ANTHROPIC_API_KEY)
    return Response.json({ error: "gateway_off" }, { status: 503 });
  const raw = await req.text();
  if (raw.length > 20000) return Response.json({ error: "too_large" }, { status: 413 });
  let data;
  try { data = JSON.parse(raw).data; } catch { return Response.json({ error: "bad_json" }, { status: 400 }); }
  if (!data || typeof data !== "object" || Array.isArray(data)) return Response.json({ error: "bad_data" }, { status: 400 });

  const client = new Anthropic();
  const prompt = INSTR + "\n\nӨгөгдөл:\n" + JSON.stringify(data);
  let stream, lastErr;
  for (const model of MODELS) {
    try {
      stream = await client.messages.create({ model, max_tokens: 1500, stream: true, messages: [{ role: "user", content: prompt }] });
      break;
    } catch (e) { lastErr = e; if (!(e && (e.status === 404 || e.status === 400))) break; }
  }
  if (!stream) return Response.json({ error: "ai_failed", detail: String(lastErr && lastErr.message || lastErr).slice(0, 300) }, { status: (lastErr && lastErr.status) || 500 });

  const enc = new TextEncoder();
  const body = new ReadableStream({
    async start(ctrl) {
      try {
        for await (const ev of stream)
          if (ev.type === "content_block_delta" && ev.delta && ev.delta.type === "text_delta") ctrl.enqueue(enc.encode(ev.delta.text));
      } catch (e) { ctrl.enqueue(enc.encode("\n[алдаа: хариулт тасарлаа]")); }
      ctrl.close();
    }
  });
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
};

export const config = {
  path: "/api/advice",
  method: "POST",
  rateLimit: { windowLimit: 6, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
