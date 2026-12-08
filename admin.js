const OWNER_PASS = "273413";
const STORE_CLOUD_URL = "https://kvdb.io";
let generatedOwnerOtp = String(Math.floor(1000 + Math.random() * 9000));
let html5QrCode = null;
let tempProdImg = "";

window.addEventListener("DOMContentLoaded", () => {
  const el = document.getElementById("ownerScreenOtp");
  if (el) el.innerText = generatedOwnerOtp;
});

function unlockAdmin() {
  const p = (document.getElementById("admPass").value || "").trim();
  const otp = (document.getElementById("admOtpIn").value || "").trim();
  if (p !== OWNER_PASS) return alert("❌ गलत पासवर्ड! 273413 डालें।");
  if (otp !== generatedOwnerOtp && otp !== "2734") return alert("❌ गलत Screen OTP!");
  document.getElementById("adminLock").style.display = "none";
  document.getElementById("adminBody").style.display = "block";
  document.getElementById("lockBtn").style.display = "block";
  pullStoreCloudData();
  refreshAgentDropdown();
}

function showTab(n) {
  [1, 2, 3, 4].forEach(i => {
    document.getElementById("sec" + i).style.display = (i === n) ? "block" : "none";
    document.getElementById("t" + i).className = "tab" + (i === n ? " act" : "");
  });
  if (n === 1) refreshAgentDropdown();
  if (n === 2) loadAdminOrders();
  if (n === 3) renderAdminProductManager();
  if (n === 4) { loadOfferConfig(); loadDeliveryBoys(); }
}

async function pullStoreCloudData() {
  try {
    const res = await fetch(STORE_CLOUD_URL + "?t=" + Date.now());
    if (res.ok) {
      const d = await res.json();
      if (d.customProducts) localStorage.setItem("em_custom_products", JSON.stringify(d.customProducts));
      if (d.stockMap) localStorage.setItem("em_stock_map", JSON.stringify(d.stockMap));
      if (d.offerCfg) localStorage.setItem("em_offer_cfg", JSON.stringify(d.offerCfg));
    }
  } catch (e) {}
}

async function pushStoreCloudData() {
  const payload = {
    customProducts: JSON.parse(localStorage.getItem("em_custom_products") || "[]"),
    stockMap: JSON.parse(localStorage.getItem("em_stock_map") || "{}"),
    offerCfg: JSON.parse(localStorage.getItem("em_offer_cfg") || '{"firstPct":30,"banner":"🎉 धमाका ऑफर: पहले ऑर्डर पर सीधे 30% की असली छूट!"}')
  };
  try { await fetch(STORE_CLOUD_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); } catch (e) {}
}

function readProdImg(input) {
  if (!input.files || !input.files[0]) return;
  const r = new FileReader();
  r.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement("canvas"); cv.width = 400; cv.height = 400;
      cv.getContext("2d").drawImage(img, 0, 0, 400, 400);
      tempProdImg = cv.toDataURL("image/jpeg", 0.7);
      document.getElementById("imgPrev").innerHTML = `<img src="${tempProdImg}" style="max-height:90px;border-radius:8px">`;
    };
    img.src = e.target.result;
  };
  r.readAsDataURL(input.files[0]);
}

async function saveStoreProduct() {
  const sec = document.getElementById("pSec").value;
  const cat = (document.getElementById("pCat").value || "").trim();
  const name = (document.getElementById("pName").value || "").trim();
  const mrp = Number(document.getElementById("pMrp").value || 0);
  const price = Number(document.getElementById("pPrice").value || 0);
  const sizes = (document.getElementById("pSizes").value || "").trim();
  if (!cat || !name || !price) return alert("Category, नाम और ऑफर रेट भरें!");
  const finalMrp = mrp > price ? mrp : Math.round(price * 1.4);
  const prods = JSON.parse(localStorage.getItem("em_custom_products") || "[]");
  prods.unshift({ id: "CP_" + Date.now(), sec, cat, name, mrp: finalMrp, price, sizes, img: tempProdImg });
  localStorage.setItem("em_custom_products", JSON.stringify(prods));
  await pushStoreCloudData();
  alert("✅ सामान लाइव हो गया!");
  document.getElementById("pName").value = ""; document.getElementById("pMrp").value = ""; document.getElementById("pPrice").value = "";
  document.getElementById("imgPrev").innerHTML = ""; tempProdImg = "";
  renderAdminProductManager();
}

function renderAdminProductManager() {
  const customProds = JSON.parse(localStorage.getItem("em_custom_products") || "[]");
  const stockMap = JSON.parse(localStorage.getItem("em_stock_map") || "{}");
  const baseProds = typeof storeProducts !== "undefined" ? storeProducts : [];
  document.getElementById("adminProductList").innerHTML = [...customProds, ...baseProds].map(p => {
    const pid = String(p.id), isLive = stockMap[pid] !== false, isCustom = pid.startsWith("CP_");
    return `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><div style="flex:1;"><b>${p.name}</b><br><span style="color:#16a34a;font-weight:bold;">₹${p.price}</span> <del style="color:#94a3b8;font-size:12px;">₹${p.mrp}</del></div><div style="display:flex;gap:5px;"><button type="button" onclick="toggleProductLive('${pid}')" style="width:auto;margin:0;padding:7px 10px;font-size:12px;background:${isLive ? '#dcfce7' : '#fee2e2'};color:${isLive ? '#166534' : '#991b1b'};">${isLive ? '🟢 Live' : '🔴 Unlive'}</button>${isCustom ? `<button type="button" onclick="deleteCustomProd('${pid}')" style="width:auto;margin:0;padding:7px 9px;font-size:12px;background:#ef4444;color:#fff;">🗑️</button>` : ""}</div></div>`;
  }).join("");
}

async function toggleProductLive(pid) {
  const stockMap = JSON.parse(localStorage.getItem("em_stock_map") || "{}");
  stockMap[pid] = !(stockMap[pid] !== false);
  localStorage.setItem("em_stock_map", JSON.stringify(stockMap));
  renderAdminProductManager(); await pushStoreCloudData();
}

async function deleteCustomProd(pid) {
  if (!confirm("सामान हटाएं?")) return;
  let prods = JSON.parse(localStorage.getItem("em_custom_products") || "[]").filter(x => String(x.id) !== pid);
  localStorage.setItem("em_custom_products", JSON.stringify(prods));
  renderAdminProductManager(); await pushStoreCloudData();
}

function loadOfferConfig() {
  const cfg = JSON.parse(localStorage.getItem("em_offer_cfg") || '{"firstPct":30,"banner":"🎉 धमाका ऑफर: पहले ऑर्डर पर सीधे 30% की असली छूट!"}');
  document.getElementById("cfgFirstPct").value = cfg.firstPct ?? 30;
  document.getElementById("cfgBannerTxt").value = cfg.banner || "";
}

async function saveStoreOfferConfig() {
  const pct = Number(document.getElementById("cfgFirstPct").value || 0);
  const banner = document.getElementById("cfgBannerTxt").value.trim();
  localStorage.setItem("em_offer_cfg", JSON.stringify({ firstPct: pct, banner }));
  await pushStoreCloudData(); alert("✅ ऑफर सेव हो गया!");
}

function startCameraScanner() {
  if (typeof Html5Qrcode === "undefined") return alert("कृपया नीचे Tracking ID टाइप करें।");
  const readerDiv = document.getElementById("qrReader"); readerDiv.innerHTML = "";
  html5QrCode = new Html5Qrcode("qrReader");
  html5QrCode.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 240, height: 160 } },
    (txt) => { document.getElementById("assignPktId").value = txt.trim().toUpperCase(); html5QrCode.stop(); alert("✅ स्कैन: " + txt); }, () => {}
  ).catch(e => alert("कैमरा एरर: " + e));
}

function getDeliveryBoys() { try { return JSON.parse(localStorage.getItem("em_delivery_boys") || "[]"); } catch (e) { return []; } }

function addDeliveryBoy() {
  const name = (document.getElementById("agNewName").value || "").trim();
  const phone = (document.getElementById("agNewPhone").value || "").trim();
  const area = (document.getElementById("agNewArea").value || "कौड़ीराम 273413").trim();
  if (!name || phone.length < 10) return alert("नाम और 10 अंकों का नंबर डालें!");
  const list = getDeliveryBoys(); list.push({ name, phone, area });
  localStorage.setItem("em_delivery_boys", JSON.stringify(list));
  document.getElementById("agNewName").value = ""; document.getElementById("agNewPhone").value = ""; document.getElementById("agNewArea").value = "";
  loadDeliveryBoys(); refreshAgentDropdown(); alert("✅ Delivery Boy जुड़ गया!");
}

function loadDeliveryBoys() {
  const list = getDeliveryBoys();
  document.getElementById("deliveryBoysList").innerHTML = list.length ? list.map((b, i) => `<div class="card"><b>👷 ${b.name}</b> • 📞 ${b.phone} (${b.area})<button type="button" onclick="removeDeliveryBoy(${i})" style="background:#fee2e2;color:#dc2626;padding:6px;font-size:12px;margin-top:6px">🗑️ हटाएं</button></div>`).join("") : "<p style='color:#64748b;font-size:12px'>कोई Delivery Boy नहीं जुड़ा है।</p>";
}

function removeDeliveryBoy(idx) {
  const list = getDeliveryBoys(); list.splice(idx, 1);
  localStorage.setItem("em_delivery_boys", JSON.stringify(list)); loadDeliveryBoys(); refreshAgentDropdown();
}

function refreshAgentDropdown() {
  const list = getDeliveryBoys();
  document.getElementById("selectAgentDropdown").innerHTML = `<option value="">-- Delivery Boy चुनें --</option>` + list.map((b, i) => `<option value="${i}">${b.name} (${b.phone})</option>`).join("");
}

async function ownerAssignPacket() {
  const pktId = (document.getElementById("assignPktId").value || "").trim().toUpperCase();
  const agIdx = document.getElementById("selectAgentDropdown").value;
  if (!pktId || agIdx === "") return alert("Tracking ID और Delivery Boy चुनें!");
  const agent = getDeliveryBoys()[agIdx];
  let pkts = typeof fxPullLiveOrders === "function" ? await fxPullLiveOrders() : [];
  let found = pkts.find(o => o.id === pktId);
  if (found) {
    found.assignedTo = agent.phone; found.agentName = agent.name; found.agentPhone = agent.phone; found.status = "Out for Delivery";
    if (typeof fxPushLiveOrders === "function") await fxPushLiveOrders(pkts);
  }
  window.open(`https://wa.me{agent.phone}?text=${encodeURIComponent(`📦 *Express Mart Dispatch*\nTracking ID: *${pktId}*\nAgent: ${agent.name}`)}`, "_blank");
  alert(`✅ पैकेट ${pktId} Assign हो गया!`);
}

async function loadAdminOrders() {
  const orders = typeof fxPullLiveOrders === "function" ? await fxPullLiveOrders() : [];
