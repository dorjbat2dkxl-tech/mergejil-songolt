# Мэргэжил сонголт

Баатар ван С.Наваан-Юндэнгийн нэрэмжит Түнхэл ерөнхий боловсролын сургуулийн мэргэжлийн чиг баримжааны систем.
«Өгөгдөл, хиймэл оюун ухааныг багшлахуй, суралцахуйд үр дүнтэй ашиглах нь» илтгэлийн туршилтын вэб сайт, 2027.

**Сайт:** https://chi-chadna.netlify.app · **Судалгааны шинжилгээ:** https://chi-chadna.netlify.app/analyze.html

## Энэ репо бол цорын ганц эх хувилбар
Нэг `index.html` хоёр газар ажиллана:
- **Netlify** (chi-chadna.netlify.app): GitHub-д хадгалах бүрт тест ажиллаад, амжилттай бол автоматаар шинэчлэгдэнэ.
- **Claude artifact**: мөн энэ файлуудыг (`index.html`, `analyze.html`, `data/`, `logo.jpg`) нийтэлнэ. Claude дотор ажиллахдаа өгөгдлийн сан, Gmail, AI-г Claude-оор, Netlify дээр Netlify Forms, AI Gateway, Brevo-гоор ашиглана.

Засварыг зөвхөн энд хийнэ. Claude хувилбарыг шинэчлэхдээ Claude-д «репоноос artifact-ыг шинэчил» гэж хэлнэ.

## Бүтэц
| Файл | Юу байна |
|---|---|
| `index.html` | Сайт (судалгаа, тайлан, босго оноо, ЭЕШ сорилго, нууцлал) |
| `analyze.html` | Багшид: CSV оруулж Кронбахын альфа, өмнө/дараах харьцуулалт гаргана |
| `data/survey.js` | RIASEC асуулт, чадвар, хичээлийн жагсаалт |
| `data/careers.js` | Мэргэжлийн чиглэлүүд, зардлын түвшин |
| `data/thresholds.js` | Элсэлтийн босго оноо (нэг мөр = нэг хөтөлбөр) |
| `data/exams.js` | ЭЕШ сорилгын түлхүүр, оноо |
| `netlify/functions/advice.mjs` | AI зөвлөмж (Netlify AI Gateway) |
| `netlify/functions/report-email.mjs` | Тайланг HTML имэйлээр илгээх (Brevo) |
| `tests/run.mjs` | Автомат тест |

## Жил бүрийн шинэчлэл (код хөндөхгүй)
- **Босго оноо:** `data/thresholds.js`-д мөр нэмэх эсвэл засах. Мөр бүр: `uni` (сургууль), `prog` (хөтөлбөр), `score` (оноо), `dirs` (`data/careers.js` дахь чиглэлийн `id`, эсвэл `"all"`), `year`.
- **ЭЕШ түлхүүр:** `data/exams.js`-ийн `BUILT` жагсаалтад шинэ сорилго нэмэх.
- GitHub дээр файлаа нээгээд ✏️ дарж засаад **Commit changes** дарахад хангалттай. Алдаа байвал Netlify-ийн Deploys хэсэгт тест улаанаар гарч, сайт хуучнаараа үлдэнэ.

## Тест
`npm install && npm test`: өгөгдлийн бүрэн бүтэн байдал, ЭЕШ-ын дээд оноо, RIASEC тооцоо, хариултын чанар, статистикийн тооцоог (scipy-тай тулгасан) шалгана.

## Netlify-ийн тохиргоо
Environment variables: `BREVO_API_KEY` (нууц), `SENDER_EMAIL`, сонголтоор `TEACHER_EMAIL`, `SENDER_NAME`, `ADVICE_MODEL`.

## Сургуулийн домэйн холбох
Жишээ нь `mergejil.tunkhel.edu.mn`:
1. Netlify → Domain management → **Add a domain** → `mergejil.tunkhel.edu.mn`.
2. Сургуулийн домэйныг удирддаг хүн DNS-д нэг бичлэг нэмнэ: `CNAME  mergejil  →  chi-chadna.netlify.app`.
3. Netlify HTTPS гэрчилгээг автоматаар гаргана (хэдэн минутаас 24 цаг).
