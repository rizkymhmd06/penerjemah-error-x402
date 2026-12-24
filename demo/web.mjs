// Tampilan web lokal (testnet saja). Kunci pembeli hanya dibaca dari env di komputer ini, tidak dikirim ke browser.
import http from "node:http";
import { x402Client, x402HTTPClient } from "@x402/core/client";
import { ExactStellarScheme } from "@x402/stellar/exact/client";
import { createEd25519Signer } from "@x402/stellar";

const PORT = 4500;
const SELLER = "http://127.0.0.1:4413/paid";
const NETWORK = "stellar:testnet";
const USDC = "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA";
const key = process.env.STELLAR_PRIVATE_KEY?.trim();
delete process.env.STELLAR_PRIVATE_KEY;
let payer;
if (key) {
  try {
    const client = new x402Client().register(NETWORK, new ExactStellarScheme(createEd25519Signer(key, NETWORK)));
    payer = new x402HTTPClient(client);
  } catch {
    console.error("Kunci pembeli tidak valid.");
    process.exit(2);
  }
}

async function translate(error, pay) {
  const init = { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ error }) };
  let res = await fetch(SELLER, init);
  if (res.status !== 402 || !pay) return { status: res.status };
  if (!payer) return { status: 402, pesan: "Kunci pembeli belum dipasang." };
  const required = payer.getPaymentRequiredResponse((n) => res.headers.get(n), await res.json().catch(() => undefined));
  required.accepts = required.accepts.filter((a) => a.network === NETWORK && a.asset === USDC && BigInt(a.amount) <= 100000n);
  if (!required.accepts.length) return { status: 402, pesan: "Tagihan bukan 0,01 USDC testnet, jadi tidak dibayar." };
  const headers = payer.encodePaymentSignatureHeader(await payer.createPaymentPayload(required));
  res = await fetch(SELLER, { ...init, headers: { ...init.headers, ...headers } });
  const data = await res.json().catch(() => ({}));
  let tx;
  try { tx = payer.getPaymentSettleResponse((n) => res.headers.get(n)).transaction; } catch {}
  return { status: res.status, data, tx };
}

const PAGE = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Penerjemah Error Pemula</title><style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:#e8eefb;color:#152244;font:17px/1.6 "Segoe UI",system-ui,sans-serif}
.layout{display:grid;grid-template-columns:270px minmax(0,1fr);min-height:100vh}
aside{background:#07122b;color:#c5d6f5;padding:26px 20px;font-size:15px;position:sticky;top:0;height:100vh;overflow:auto}
.brand{display:flex;gap:10px;align-items:center;color:#fff;font-weight:700;font-size:18px}
.logo{background:#ffd866;color:#07122b;border-radius:8px;padding:2px 9px;font-family:Consolas,monospace}
aside h2{font-size:15px;color:#fff;margin:28px 0 8px}
aside ul{list-style:disc;padding-left:18px;margin:0}
aside li{counter-increment:none;padding:0 0 6px}
aside li::before{content:none}
aside a{color:#9dbcff}
#history button{display:block;width:100%;margin:0 0 6px;padding:8px 10px;text-align:left;font-size:14px;font-weight:400;background:#132650;border-color:#132650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#history button:hover{border-color:#6f94e8}
.content{min-width:0}
@media (max-width:760px){.layout{display:block}aside{position:static;height:auto}}
header{background:linear-gradient(135deg,#012456,#1747b5);color:#fff;padding:44px 20px 110px}
.wrap{max-width:720px;margin:auto}
h1{margin:0;font-size:clamp(30px,6vw,46px);line-height:1.15;letter-spacing:-.02em}
header p{margin:12px 0 0;color:#c5d6f5;max-width:52ch}
.badge{display:inline-block;margin-top:16px;padding:5px 14px;border-radius:99px;background:#ffd866;color:#3d2c00;font-size:14px;font-weight:600}
main{max-width:760px;margin:-76px auto 0;padding:0 20px 48px}
.term{background:#0a1733;border:1px solid #34508a;border-radius:12px;overflow:hidden;box-shadow:0 18px 40px #01245640}
.bar{display:flex;justify-content:space-between;padding:9px 16px;background:#1b2f5c;color:#d5e1fb;font-size:14px}
textarea{display:block;width:100%;min-height:170px;padding:16px;border:0;resize:vertical;background:transparent;color:#ffa198;font:15px/1.6 Consolas,monospace}
textarea::placeholder{color:#8296c2}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
button{font:inherit;font-weight:600;padding:12px 22px;border:2px solid #1747b5;border-radius:8px;background:#1747b5;color:#fff;cursor:pointer}
button:hover{background:#0f358c}
button.alt{background:transparent;color:#1747b5}
button.alt:hover{background:#d7e2fa}
button:disabled{opacity:.5;cursor:wait}
:focus-visible{outline:3px solid #e09b00;outline-offset:2px}
#out:not(:empty){margin-top:24px;padding:22px 24px;background:#fff;border-radius:12px;border-top:6px solid #1747b5;animation:in .25s ease-out}
#out.ok{border-top-color:#167a4a}
#out.warn{border-top-color:#e09b00}
#out h2{margin:0 0 14px;font-size:22px;line-height:1.35}
#out p{margin:8px 0}
ol{list-style:none;padding:0;margin:0;counter-reset:n}
li{counter-increment:n;position:relative;padding:0 0 14px 44px;overflow-wrap:anywhere}
li::before{content:counter(n);position:absolute;left:0;top:0;width:28px;height:28px;border-radius:50%;background:#dcf3e6;color:#11603a;text-align:center;line-height:28px;font-weight:700;font-size:15px}
a{color:#1747b5;font-weight:600}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){#out{animation:none!important}}
</style></head>
<body><div class="layout"><aside>
<div class="brand"><span class="logo">&gt;_</span>Penerjemah Error</div>
<h2>Riwayat</h2><p id="empty">Belum ada terjemahan. Hasil yang berhasil muncul di sini.</p><div id="history"></div>
<h2>Cara pakai</h2><ul><li>Salin error dari terminal</li><li>Tempel di kotak</li><li>Klik tombol bayar</li></ul>
<h2>Pembayaran</h2><p>$0,01 per terjemahan di Stellar testnet.</p>
<a href="https://stellar.expert/explorer/testnet/account/GC5E5KMJKXZBTMTGG7ZTDOLBTFLGM2F6EY2ANIU7DY2SPAFIRCYB2LTQ" target="_blank" rel="noopener">Lihat akun penjual</a>
</aside><div class="content"><header><div class="wrap"><h1>Penerjemah Error Pemula</h1>
<p>Error merah di terminal bikin bingung? Tempel di bawah, lalu baca artinya dan langkah perbaikannya.</p>
<span class="badge">$0,01 per terjemahan, USDC testnet (bukan uang asli)</span></div></header>
<main><div class="term"><div class="bar"><label for="err">Pesan error dari terminal</label><span>Ctrl+Enter untuk coba gratis</span></div>
<textarea id="err" spellcheck="false" placeholder="PS C:> tempel pesan error di sini"></textarea></div>
<div class="actions"><button id="pay">Bayar $0,01 dan terjemahkan</button><button id="try" class="alt">Coba tanpa bayar</button></div>
<div id="out" aria-live="polite"></div></main></div></div><script>
const $=(id)=>document.getElementById(id);
function add(tag,text,parent=$("out")){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function show(r){
  const out=$("out");out.textContent="";out.className="warn";
    if(r.status===200&&r.data){out.className="ok";add("h2",r.data.arti);const ol=add("ol","");r.data.langkah.forEach(l=>add("li",l,ol));
      if(r.tx){add("p","Pembayaran berhasil.");const a=add("a","Lihat transaksi "+r.tx.slice(0,8)+"..."+r.tx.slice(-8),add("p",""));a.href="https://stellar.expert/explorer/testnet/tx/"+r.tx;a.target="_blank";a.rel="noopener"}}
    else if(r.status===404)add("p","Error ini belum dikenali. Kamu tidak ditagih.");
    else if(r.status===402)add("p",r.pesan||"Perlu bayar dulu (402). Layanan belum memberi jawaban.");
    else add("p",r.pesan||"Gagal (kode "+r.status+").");
}
function remember(r,text){
  $("empty").hidden=true;
  const b=document.createElement("button");b.textContent=r.data.arti;b.title=r.data.arti;
  b.onclick=()=>{if($("pay").disabled)return;$("err").value=text;show(r)};
  $("history").prepend(b);
}
async function send(pay){
  if($("pay").disabled)return;
  const out=$("out");out.textContent="";out.className="warn";
  if(!$("err").value.trim())return add("p","Tempel pesan error dulu.");
  $("pay").disabled=$("try").disabled=true;out.className="";add("p",pay?"Memproses pembayaran...":"Mengirim...");
  try{
    const r=await (await fetch("/api",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({error:$("err").value,pay})})).json();
    show(r);if(r.status===200&&r.data)remember(r,$("err").value);
  }catch{out.textContent="";out.className="warn";add("p","Server demo tidak menjawab. Cek terminalnya.")}
  $("pay").disabled=$("try").disabled=false;
}
$("pay").onclick=()=>send(true);$("try").onclick=()=>send(false);
$("err").onkeydown=(e)=>{if(e.ctrlKey&&e.key==="Enter")send(false)};
</script></body></html>`;

http.createServer(async (req, res) => {
  // Hanya terima akses langsung dari komputer ini.
  if (![`127.0.0.1:${PORT}`, `localhost:${PORT}`].includes(req.headers.host)) return res.writeHead(403).end();
  if (req.method === "GET" && req.url === "/") return res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(PAGE);
  if (req.method !== "POST" || req.url !== "/api" || req.headers["content-type"] !== "application/json") return res.writeHead(404).end();
  let out;
  try {
    let body = "";
    for await (const chunk of req) if ((body += chunk).length > 16000) throw new Error("terlalu besar");
    const { error, pay } = JSON.parse(body);
    out = await translate(error, pay === true);
  } catch (e) {
    console.error("demo:", e.message);
    out = { status: 500, pesan: "Gagal. Pastikan 'npm start' masih berjalan, lalu cek terminal demo." };
  }
  res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(out));
}).listen(PORT, "127.0.0.1", () => console.log(`Buka http://127.0.0.1:${PORT}  (pembayaran: ${payer ? "aktif, testnet" : "mati, kunci belum dipasang"})`));
