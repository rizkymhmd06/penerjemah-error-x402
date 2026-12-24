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

const PAGE = `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Penerjemah Error Pemula</title><style>
body{margin:0;background:#eef2f7;color:#14213d;font:18px/1.5 "Segoe UI",sans-serif}
main{max-width:680px;margin:auto;padding:32px 20px}h1{margin:0;font-size:32px}
textarea{box-sizing:border-box;width:100%;height:130px;padding:14px;background:#012456;color:#ffb4ab;border:0;border-radius:6px;font:16px Consolas,monospace}
button{font:inherit;padding:10px 18px;margin:8px 8px 0 0;border:2px solid #012456;border-radius:6px;background:#012456;color:#fff;cursor:pointer}
button.alt{background:none;color:#012456}button:disabled{opacity:.5}
#out{margin-top:24px}a{overflow-wrap:anywhere}</style>
<main><h1>Penerjemah Error Pemula</h1>
<p>Tempel pesan error dari terminal. Biayanya $0,01 per terjemahan (USDC testnet, bukan uang asli).</p>
<textarea id="err" aria-label="Pesan error" placeholder="Tempel pesan error di sini"></textarea>
<button id="pay">Bayar $0,01 dan terjemahkan</button><button id="try" class="alt">Coba tanpa bayar</button>
<div id="out" aria-live="polite"></div></main><script>
const $=(id)=>document.getElementById(id);
function add(tag,text,parent=$("out")){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
async function send(pay){
  $("out").textContent="";if(!$("err").value.trim())return add("p","Tempel pesan error dulu.");
  $("pay").disabled=$("try").disabled=true;add("p",pay?"Memproses pembayaran...":"Mengirim...");
  try{
    const r=await (await fetch("/api",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({error:$("err").value,pay})})).json();
    $("out").textContent="";
    if(r.status===200&&r.data){add("h2",r.data.arti);const ol=add("ol","");r.data.langkah.forEach(l=>add("li",l,ol));
      if(r.tx){add("p","Pembayaran berhasil. ");const a=add("a","Lihat transaksi "+r.tx);a.href="https://stellar.expert/explorer/testnet/tx/"+r.tx;a.target="_blank"}}
    else if(r.status===404)add("p","Error ini belum dikenali. Kamu tidak ditagih.");
    else if(r.status===402)add("p",r.pesan||"Perlu bayar dulu (402). Layanan belum memberi jawaban.");
    else add("p",r.pesan||"Gagal (kode "+r.status+").");
  }catch{$("out").textContent="";add("p","Server demo tidak menjawab. Cek terminalnya.")}
  $("pay").disabled=$("try").disabled=false;
}
$("pay").onclick=()=>send(true);$("try").onclick=()=>send(false);
</script></html>`;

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
