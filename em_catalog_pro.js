var EM_PRO_EXTRA = [
  {id:"14",section:"normal",category:"Beauty & Personal Care",name:"Dove Body Wash & Grooming Kit",mrp:499,price:249,sizes:[],colors:["Original"],icon:"🧴"},
  {id:"15",section:"normal",category:"Home & Kitchen",name:"LED Emergency Bulb & Tool Kit",mrp:599,price:299,sizes:[],colors:["White"],icon:"💡"},
  {id:"16",section:"normal",category:"Mobile Accessories",name:"boAt Wireless Neckband",mrp:1999,price:799,sizes:[],colors:["Black","Blue"],icon:"🎧"},
  {id:"17",section:"normal",category:"Men's Wear",name:"Trendy Oversized T-Shirt",mrp:799,price:299,sizes:["M","L","XL"],colors:["Olive","Black","Red"],icon:"👕"},
  {id:"18",section:"normal",category:"Shoes",name:"Men's Stylish Sandals",mrp:599,price:199,sizes:["7","8","9"],colors:["Olive","Black"],icon:"🩴"},
  {id:"19",section:"normal",category:"Watches & Sunglasses",name:"Classic Leather Watch",mrp:699,price:249,sizes:[],colors:["Brown","Black"],icon:"⌚"},
  {id:"20",section:"grocery",category:"Fruits & Vegetables",name:"Fresh Potato & Onion 2kg",mrp:110,price:85,sizes:[],colors:[],icon:"🥔"},
  {id:"21",section:"grocery",category:"Snacks & Drinks",name:"Lays & Haldiram Namkeen Pack",mrp:120,price:99,sizes:[],colors:[],icon:"🍟"},
  {id:"22",section:"grocery",category:"Tea & Biscuits",name:"Tata Tea Gold 250g + Biscuit",mrp:195,price:165,sizes:[],colors:[],icon:"☕"},
  {id:"23",section:"grocery",category:"Dairy & Eggs",name:"Fresh Amul Milk & Bread Pack",mrp:115,price:95,sizes:[],colors:[],icon:"🥛"},
  {id:"24",section:"grocery",category:"Cleaning Essentials",name:"Harpic + Vim Liquid Combo",mrp:240,price:189,sizes:[],colors:[],icon:"🧹"}
];
if(typeof EM_PRODS!=="undefined"){
  EM_PRO_EXTRA.forEach(function(ep){ if(!EM_PRODS.some(function(p){return p.id===ep.id;})) EM_PRODS.push(ep); });
}

var EM_CAT_CARDS = {
  normal: [
    {t:"Men's Wear",ic:"👕",bg:"#eff6ff"}, {t:"Women's Wear",ic:"👗",bg:"#fdf2f8"},
    {t:"Shoes",ic:"👟",bg:"#fefce8"}, {t:"Mobile Accessories",ic:"🎧",bg:"#f0fdf4"},
    {t:"Beauty & Personal Care",ic:"🧴",bg:"#faf5ff"}, {t:"Home & Kitchen",ic:"🏠",bg:"#fff7ed"},
    {t:"Watches & Sunglasses",ic:"⌚",bg:"#f1f5f9"}, {t:"Home Appliances",ic:"⚡",bg:"#ecfeff"}
  ],
  grocery: [
    {t:"Grocery",ic:"🌾",bg:"#fefce8",lbl:"Atta, Rice & Dal"}, {t:"Fruits & Vegetables",ic:"🍎",bg:"#f0fdf4",lbl:"Fruits & Veg"},
    {t:"Dairy & Eggs",ic:"🥛",bg:"#eff6ff",lbl:"Dairy & Bread"}, {t:"Snacks & Drinks",ic:"🍟",bg:"#fff7ed",lbl:"Snacks & Drinks"},
    {t:"Tea & Biscuits",ic:"☕",bg:"#fdf2f8",lbl:"Tea & Biscuits"}, {t:"Cleaning Essentials",ic:"🧹",bg:"#ecfeff",lbl:"Cleaning"}
  ]
};
var EM_BUDGET_MAX = 0;
var EM_GALLERY_MAP = {};

function getLiveFirstOrderPct(){
  try {
    var keys = ["en_offer_config", "em_offer_config", "em_offer_cfg", "en_store_config"];
    for (var i = 0; i < keys.length; i++) {
      var raw = localStorage.getItem(keys[i]);
      if (raw) {
        var c = JSON.parse(raw);
        var p = Number(c.firstPct !== undefined ? c.firstPct : (c.firstOrderPct !== undefined ? c.firstOrderPct : c.pct));
        if (!isNaN(p) && p >= 0) return p;
      }
    }
  } catch(e){}
  return 10;
}

function getLiveSpecialOffer(){
  var def = { enabled: true, title: "🔥 ₹9 चीनी धमाका", name: "1Kg चीनी (₹9 ऑफर)", price: 9, minAmount: 599 };
  try {
    var raw = localStorage.getItem("en_loss_leader");
    if (raw) {
      var c = JSON.parse(raw);
      return {
        enabled: c.enabled !== false,
        title: c.title || def.title,
        name: c.name || def.name,
        price: Number(c.price) >= 0 ? Number(c.price) : def.price,
        minAmount: Number(c.minAmount) >= 1 ? Number(c.minAmount) : def.minAmount
      };
    }
  } catch(e){}
  return def;
}

function addProductToSmartCart(id, name, price, opt, rep, isChini){
  if (typeof opt === "boolean") { isChini = opt; opt = ""; }
  var regTotal = smartCart.filter(function(i){ return !i.isChini; }).reduce(function(s,i){ return s + (i.price * i.qty); }, 0);
  if (isChini) {
    var so = getLiveSpecialOffer();
    if (!so.enabled) return alert("⛔ यह स्पेशल ऑफर अभी बंद है!");
    name = "(OFFER) " + so.name;
    price = so.price;
    if (smartCart.some(function(i){ return i.isChini; })) return alert("⚠️ यह स्पेशल ऑफर प्रति ऑर्डर केवल 1 पैक ही मिल सकता है!");
    if (regTotal < so.minAmount) return alert("❌ यह ऑफर पाने के लिए कम से कम ₹" + so.minAmount + " का सामान कार्ट में जोड़ें! अभी ₹" + regTotal + " हैं।");
  }
  var label = name + (opt && opt.trim() ? " [" + opt.trim() + "]" : "");
  var k = id + "-" + (opt || ""), ex = smartCart.find(function(i){ return i.key === k; });
  if (ex) ex.qty++;
  else smartCart.push({ key: k, id: id, name: label, price: Number(price), qty: 1, isChini: !!isChini });
  saveAndRefreshCart();
  alert("✅ " + label + " कार्ट में जुड़ गया!");
}

function saveAndRefreshCart(){
  var so = getLiveSpecialOffer();
  var regTotal = smartCart.filter(function(i){ return !i.isChini; }).reduce(function(s,i){ return s + (i.price * i.qty); }, 0);
  if (!so.enabled || regTotal < so.minAmount) smartCart = smartCart.filter(function(i){ return !i.isChini; });
  localStorage.setItem("em_smart_cart", JSON.stringify(smartCart));
  var qty = smartCart.reduce(function(s,i){ return s + i.qty; }, 0);
  var sub = smartCart.reduce(function(s,i){ return s + (i.price * i.qty); }, 0);
  var pct = getLiveFirstOrderPct();
  var first = !localStorage.getItem("em_first_order_done") && pct > 0;
  var fin = first ? Math.round(sub * (1 - (pct / 100))) : sub;
  var el = document.getElementById("cart-summary");
  if (el) el.innerText = qty + " सामान | ₹" + fin;
}

function openCatFilter(catName, maxP){
  EM_CUR = catName || "All";
  EM_BUDGET_MAX = maxP || 0;
  emShowCatalog();
  window.scrollTo(0, 120);
}
var _zPid = "", _zIdx = 0, _zScale = 1;
function openProductZoom(pid, idx){
  var imgs = EM_GALLERY_MAP[String(pid)] || [];
  if (!imgs.length) return;
  _zPid = String(pid); _zIdx = idx || 0; _zScale = 1;
  var modal = document.getElementById("emProZoomModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "emProZoomModal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.94);z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;";
    modal.innerHTML =
      '<div style="width:100%;max-width:440px;display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" onclick="stepZoom(0.4)" style="background:#2563eb;color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:bold;">🔍 Zoom +</button>' +
          '<button type="button" onclick="stepZoom(-0.4)" style="background:#475569;color:#fff;border:none;padding:7px 12px;border-radius:8px;font-weight:bold;">➖ Reset</button>' +
        '</div>' +
        '<button type="button" onclick="document.getElementById(\'emProZoomModal\').style.display=\'none\'" style="background:#dc2626;color:#fff;border:none;width:36px;height:36px;border-radius:50%;font-weight:bold;font-size:18px;">✕</button>' +
      '</div>' +
      '<div style="width:100%;max-width:440px;height:62vh;overflow:auto;display:flex;align-items:center;justify-content:center;background:#0f172a;border-radius:12px;">' +
        '<img id="emZoomMainPic" style="max-width:100%;max-height:100%;transition:transform 0.2s;transform-origin:center center;">' +
      '</div>' +
      '<div id="emZoomThumbs" style="display:flex;gap:8px;margin-top:10px;overflow-x:auto;max-width:440px;padding:4px;"></div>';
    document.body.appendChild(modal);
  }
  modal.style.display = "flex";
  renderZoomModalView();
}

function stepZoom(delta){
  _zScale = Math.max(1, Math.min(2.6, _zScale + delta));
  var pic = document.getElementById("emZoomMainPic");
  if (pic) pic.style.transform = "scale(" + _zScale + ")";
}

function renderZoomModalView(){
  var imgs = EM_GALLERY_MAP[_zPid] || [];
  var pic = document.getElementById("emZoomMainPic");
  var th = document.getElementById("emZoomThumbs");
  if (pic && imgs[_zIdx]) { pic.src = imgs[_zIdx]; pic.style.transform = "scale(" + _zScale + ")"; }
  if (th) {
    th.innerHTML = imgs.map(function(u, i){
      return '<img src="' + u + '" onclick="_zIdx=' + i + ';_zScale=1;renderZoomModalView();" style="width:48px;height:48px;object-fit:cover;border-radius:6px;border:' + (i === _zIdx ? '3px solid #facc15' : '1px solid #64748b') + ';cursor:pointer;">';
    }).join("");
  }
}

function emShowCatalog(){
  var q = (document.getElementById("q").value || "").toLowerCase().trim();
  var stk = JSON.parse(localStorage.getItem("em_stock_map") || "{}");
  var imgMap = JSON.parse(localStorage.getItem("em_prod_imgs") || "{}");
  var cust = JSON.parse(localStorage.getItem("em_custom_products") || "[]").map(function(cp){
    var arr = (cp.imgs && cp.imgs.length) ? cp.imgs : (cp.img ? [cp.img] : []);
    var sn = cp.sn || ("SN-" + String(cp.id).slice(-4));
    return { id: cp.id, sn: sn, section: cp.sec || "normal", category: cp.cat, name: cp.name, mrp: cp.mrp || cp.price, price: cp.price, sizes: cp.sizes ? cp.sizes.split(",") : [], colors: cp.colors ? cp.colors.split(",") : [], imgs: arr, icon: "📦" };
  });
  var defs = EM_PRODS.map(function(p){ return Object.assign({}, p, { price: p.price || p.g || 299, sn: p.sn || ("SN-" + (100 + Number(p.id))) }); });
  var isFiltered = (EM_CUR !== "All" || EM_BUDGET_MAX > 0 || q.length > 0);

  var topHtml = "";
  if (!isFiltered) {
    var cards = EM_CAT_CARDS[EM_SEC] || EM_CAT_CARDS.normal;
    topHtml += '<div style="background:#fff;padding:10px;margin:8px 8px 4px;border-radius:10px;box-shadow:0 1px 4px rgba(0,0,0,.06)"><b style="font-size:13px;color:#1e3a8a">🔥 ' + (EM_SEC === "grocery" ? "Grocery & Daily Needs" : "Shop by Category") + '</b><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px">' + cards.map(function(c){
      return '<div onclick="openCatFilter(\'' + c.t.replace(/'/g, "\\'") + '\',0)" style="background:' + c.bg + ';padding:8px 4px;border-radius:8px;text-align:center;cursor:pointer;border:1px solid #e2e8f0"><div style="font-size:22px">' + c.ic + '</div><div style="font-size:10px;font-weight:bold;margin-top:3px;color:#0f172a;line-height:1.2">' + (c.lbl || c.t) + '</div></div>';
    }).join("") + '</div></div>';

    if (EM_SEC === "normal") {
      topHtml += '<div style="display:flex;gap:6px;padding:4px 8px 8px">' + [199, 299, 399, 499].map(function(b){
        return '<div onclick="openCatFilter(\'All\',' + b + ')" style="flex:1;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;padding:8px 4px;border-radius:8px;text-align:center;font-weight:bold;cursor:pointer;font-size:11px">Under<br><span style="font-size:14px">₹' + b + '</span></div>';
      }).join("") + '</div>';
    }
  } else {
    var title = q ? ('Search: "' + q + '"') : (EM_BUDGET_MAX > 0 ? ('Under ₹' + EM_BUDGET_MAX + ' Deals') : EM_CUR);
    topHtml += '<div style="display:flex;justify-content:space-between;align-items:center;background:#eff6ff;padding:8px 12px;margin:8px;border-radius:8px;border:1px solid #bfdbfe"><b style="color:#1e3a8a;font-size:13px">📂 ' + title + '</b><button type="button" onclick="openCatFilter(\'All\',0)" style="background:#1e3a8a;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-size:11px;font-weight:bold">⬅️ सभी कैटेगरी</button></div>';
  }

  var all = cust.concat(defs).filter(function(p){
    if (q && (p.name.toLowerCase().indexOf(q) !== -1 || p.sn.toLowerCase().indexOf(q) !== -1)) return true;
    if (q) return false;
    if (p.section !== EM_SEC) return false;
    if (EM_BUDGET_MAX > 0) return Number(p.price) <= EM_BUDGET_MAX;
    if (EM_CUR !== "All") return String(p.category || "").toLowerCase() === EM_CUR.toLowerCase();
    return true;
  });

  var gridHtml = all.length ? ('<div class="grid">' + all.map(function(p){
    var pid = String(p.id), out = stk[pid] === false;
    var off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
    var imgs = (p.imgs && p.imgs.length) ? p.imgs : (imgMap[pid] || []);
    EM_GALLERY_MAP[pid] = imgs;
    var img = imgs.length ? ('<div style="position:relative"><img id="mimg_' + pid + '" src="' + imgs[0] + '" onclick="openProductZoom(\'' + pid + '\',0)" style="cursor:zoom-in"><span onclick="openProductZoom(\'' + pid + '\',0)" style="position:absolute;bottom:4px;right:4px;background:rgba(0,0,0,0.65);color:#fff;font-size:10px;padding:2px 6px;border-radius:4px">🔍 Zoom' + (imgs.length > 1 ? ' (' + imgs.length + ')' : '') + '</span></div>') : '<div class="p-icon">' + (p.icon || "🛍️") + '</div>';
    var thumbs = imgs.length > 1 ? '<div style="display:flex;gap:4px;margin-top:5px;overflow-x:auto">' + imgs.map(function(u, idx){
      return '<img src="' + u + '" onclick="document.getElementById(\'mimg_' + pid + '\').src=\'' + u + '\';openProductZoom(\'' + pid + '\',' + idx + ')" style="width:32px;height:32px;object-fit:cover;border-radius:4px;border:1.5px solid #2874f0;cursor:pointer">';
    }).join("") + '</div>' : '';
    var sz = (p.sizes && p.sizes.length && !out) ? '<select id="sz_' + pid + '">' + p.sizes.map(function(s){ return '<option value="' + s.trim() + '">Size: ' + s.trim() + '</option>'; }).join("") + '</select>' : '';
    var cl = (p.colors && p.colors.length && !out) ? '<select id="cl_' + pid + '">' + p.colors.map(function(c){ return '<option value="' + c.trim() + '">Color: ' + c.trim() + '</option>'; }).join("") + '</select>' : '';
    var fullTitleWithSn = "(" + p.sn + ") " + p.name;
    var addBtn = out ? '<button class="btn" disabled style="background:#cbd5e1;color:#64748b">Out of Stock</button>' : '<button class="btn" onclick="var s=document.getElementById(\'sz_' + pid + '\'),c=document.getElementById(\'cl_' + pid + '\'),opt=(c?c.value:\'\')+(s?\' \'+s.value:\'\');addProductToSmartCart(\'' + pid + '\',\'' + fullTitleWithSn.replace(/'/g, "\\'") + '\',' + p.price + ',opt)">+ Add to Cart</button>';
    return '<div class="card">' + (off > 0 ? '<div class="off-tag">' + off + '% OFF</div>' : '') + (out ? '<div class="out-tag">Out of Stock</div>' : '') + img + thumbs + '<div style="font-size:10px;color:#64748b;margin-top:4px;font-weight:bold">' + p.sn + '</div><div style="font-size:12.5px;font-weight:bold;color:#0f172a">' + p.name + '</div><div style="margin-top:3px"><b style="font-size:14px">Rs.' + p.price + '</b> ' + (p.mrp > p.price ? '<del style="font-size:11px;color:#64748b">Rs.' + p.mrp + '</del>' : '') + '</div>' + sz + cl + addBtn + '</div>';
  }).join("") + '</div>') : '<div class="box" style="text-align:center;color:#64748b">इस कैटेगरी में अभी कोई सामान नहीं है।</div>';

  document.getElementById("main").innerHTML = topHtml + gridHtml;
}
