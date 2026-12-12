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
var EM_ALL_ITEMS_CACHE = [];

function openCatFilter(catName, maxP){
  EM_CUR = catName || "All";
  EM_BUDGET_MAX = maxP || 0;
  emShowCatalog();
  window.scrollTo(0, 120);
}
var _dpScale = 1;
function openProductDetailPage(pid, imgIdx){
  var p = EM_ALL_ITEMS_CACHE.find(function(x){ return String(x.id) === String(pid); });
  if (!p) return;
  _dpScale = 1;
  var imgs = p.imgs || [];
  var curImg = imgs[imgIdx || 0] || "";
  var off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
  var similars = EM_ALL_ITEMS_CACHE.filter(function(x){ return x.section === p.section && String(x.id) !== String(pid); }).slice(0, 8);
  var fullTitleWithSn = "(" + p.sn + ") " + p.name;

  var root = document.createElement("div");
  root.style.cssText = "background:#fff;min-height:100vh;padding-bottom:75px";

  var topBar = document.createElement("div");
  topBar.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-bottom:1px solid #e2e8f0;position:sticky;top:0;background:#fff;z-index:20";
  topBar.innerHTML = "<button type='button' onclick='emShowCatalog()' style='background:#f1f5f9;color:#0f172a;border:none;padding:7px 12px;border-radius:8px;font-weight:bold;font-size:13px'>⬅️ Back</button><span style='font-size:12px;font-weight:bold;color:#2563eb'>" + p.sn + "</span>" + (imgs.length ? "<button type='button' onclick='_dpScale=(_dpScale===1?1.75:1);var im=document.getElementById(\"dpMainImg\");if(im)im.style.transform=\"scale(\"+_dpScale+\")\";' style='background:#eff6ff;color:#2563eb;border:1px solid #bfdbfe;padding:6px 10px;border-radius:8px;font-weight:bold;font-size:12px'>🔍 Zoom</button>" : "<span></span>");
  root.appendChild(topBar);

  var imgStage = document.createElement("div");
  imgStage.style.cssText = "width:100%;height:340px;background:#f8fafc;display:flex;align-items:center;justify-content:center;overflow:auto;border-bottom:1px solid #f1f5f9";
  if (curImg) {
    var mImg = document.createElement("img");
    mImg.id = "dpMainImg";
    mImg.src = curImg;
    mImg.style.cssText = "width:100% !important;height:330px !important;object-fit:contain !important;transition:transform 0.2s";
    mImg.setAttribute("onclick", "_dpScale=(_dpScale===1?1.75:1);this.style.transform='scale('+_dpScale+')';");
    imgStage.appendChild(mImg);
  } else {
    imgStage.innerHTML = "<div style='font-size:90px'>" + (p.icon || "🛍️") + "</div>";
  }
  root.appendChild(imgStage);

  if (imgs.length > 1) {
    var thRow = document.createElement("div");
    thRow.style.cssText = "display:flex;gap:8px;padding:10px 12px;overflow-x:auto;border-bottom:1px solid #f1f5f9";
    imgs.forEach(function(u, i){
      var tImg = document.createElement("img");
      tImg.src = u;
      tImg.style.cssText = "width:54px !important;height:54px !important;object-fit:cover !important;border-radius:8px;border:" + (i === (imgIdx || 0) ? "2.5px solid #2874f0" : "1px solid #cbd5e1") + ";cursor:pointer";
      tImg.setAttribute("onclick", "openProductDetailPage('" + pid + "'," + i + ")");
      thRow.appendChild(tImg);
    });
    root.appendChild(thRow);
  }

  var body = document.createElement("div");
  body.style.padding = "14px";
  body.innerHTML = "<div style='font-size:12px;color:#64748b;font-weight:bold'>" + (p.category || "Express Mart") + " • " + p.sn + "</div>" +
    "<h2 style='font-size:18px;color:#0f172a;margin-top:4px;line-height:1.35'>" + p.name + "</h2>" +
    "<div style='display:flex;align-items:baseline;gap:8px;margin-top:8px'>" +
      (off > 0 ? "<span style='color:#16a34a;font-weight:bold;font-size:16px'>↓ " + off + "% OFF</span>" : "") +
      (p.mrp > p.price ? "<del style='color:#64748b;font-size:15px'>₹" + p.mrp + "</del>" : "") +
      "<b style='font-size:24px;color:#0f172a'>₹" + p.price + "</b>" +
    "</div>" +
    "<div style='background:#f0fdf4;color:#15803d;padding:7px 10px;border-radius:8px;font-size:12px;font-weight:bold;margin-top:8px'>✔ Free Home Delivery in Kauriram (273413) • Cash on Delivery Available</div>";

  if (p.sizes && p.sizes.length) {
    var szBox = document.createElement("div");
    szBox.style.marginTop = "10px";
    szBox.innerHTML = "<b style='font-size:13px'>Select Size:</b>";
    var szSel = document.createElement("select");
    szSel.id = "dp_sz";
    szSel.style.cssText = "padding:10px;font-size:14px;border:1.5px solid #2874f0;border-radius:8px";
    p.sizes.forEach(function(s){ var o = document.createElement("option"); o.value = s.trim(); o.textContent = s.trim(); szSel.appendChild(o); });
    szBox.appendChild(szSel);
    body.appendChild(szBox);
  }

  if (p.colors && p.colors.length) {
    var clBox = document.createElement("div");
    clBox.style.marginTop = "10px";
    clBox.innerHTML = "<b style='font-size:13px'>Select Color:</b>";
    var clSel = document.createElement("select");
    clSel.id = "dp_cl";
    clSel.style.cssText = "padding:10px;font-size:14px;border:1.5px solid #2874f0;border-radius:8px";
    p.colors.forEach(function(c){ var o = document.createElement("option"); o.value = c.trim(); o.textContent = c.trim(); clSel.appendChild(o); });
    clBox.appendChild(clSel);
    body.appendChild(clBox);
  }

  var btnGrid = document.createElement("div");
  btnGrid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px";
  var safeTitle = fullTitleWithSn.replace(/'/g, "");
  btnGrid.innerHTML = "<button type='button' onclick=\"var s=document.getElementById('dp_sz'),c=document.getElementById('dp_cl'),opt=(c?c.value:'')+(s?' '+s.value:'');addProductToSmartCart('" + pid + "','" + safeTitle + "'," + p.price + ",opt)\" style='background:#fff;color:#0f172a;border:1.5px solid #cbd5e1;padding:13px;border-radius:10px;font-weight:bold;font-size:14px'>🛒 Add to Cart</button>" +
    "<button type='button' onclick=\"var s=document.getElementById('dp_sz'),c=document.getElementById('dp_cl'),opt=(c?c.value:'')+(s?' '+s.value:'');addProductToSmartCart('" + pid + "','" + safeTitle + "'," + p.price + ",opt);openSmartCartModal();\" style='background:#ffc200;color:#0f172a;border:none;padding:13px;border-radius:10px;font-weight:bold;font-size:14px'>⚡ Buy Now</button>";
  body.appendChild(btnGrid);
  root.appendChild(body);

  if (similars.length) {
    var simSec = document.createElement("div");
    simSec.style.cssText = "padding:12px;border-top:6px solid #f1f5f9";
    simSec.innerHTML = "<b style='font-size:15px;color:#0f172a'>Similar Products</b>";
    var simRow = document.createElement("div");
    simRow.style.cssText = "display:flex;gap:10px;overflow-x:auto;margin-top:10px;padding-bottom:6px";
    similars.forEach(function(sp){
      var card = document.createElement("div");
      card.style.cssText = "min-width:140px;max-width:140px;border:1px solid #e2e8f0;border-radius:10px;padding:8px;background:#fff;cursor:pointer";
      card.setAttribute("onclick", "openProductDetailPage('" + sp.id + "',0)");
      if (sp.imgs && sp.imgs[0]) {
        var si = document.createElement("img");
        si.src = sp.imgs[0];
        si.style.cssText = "width:100% !important;height:125px !important;object-fit:contain !important;background:#f8fafc;border-radius:6px";
        card.appendChild(si);
      } else {
        card.innerHTML = "<div style='height:125px;display:flex;align-items:center;justify-content:center;font-size:40px;background:#f8fafc;border-radius:6px'>" + (sp.icon || "🛍️") + "</div>";
      }
      var st = document.createElement("div");
      st.style.cssText = "font-size:12px;font-weight:bold;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
      st.textContent = sp.name;
      var spr = document.createElement("div");
      spr.style.cssText = "font-size:13px;font-weight:bold;color:#16a34a;margin-top:2px";
      spr.textContent = "₹" + sp.price;
      card.appendChild(st);
      card.appendChild(spr);
      simRow.appendChild(card);
    });
    simSec.appendChild(simRow);
    root.appendChild(simSec);
  }

  var mainEl = document.getElementById("main");
  mainEl.innerHTML = "";
  mainEl.appendChild(root);
  window.scrollTo(0, 0);
}
function emShowCatalog(){
  var q = (document.getElementById("q").value || "").toLowerCase().trim();
  var stk = JSON.parse(localStorage.getItem("em_stock_map") || "{}");
  var imgMap = JSON.parse(localStorage.getItem("em_prod_imgs") || "{}");
  var cust = JSON.parse(localStorage.getItem("em_custom_products") || "[]").map(function(cp){
    var arr = (cp.imgs && cp.imgs.length) ? cp.imgs : (imgMap[cp.id] || (cp.img ? [cp.img] : []));
    var sn = cp.sn || ("SN-" + String(cp.id).slice(-4));
    return { id: cp.id, sn: sn, section: cp.sec || "normal", category: cp.cat, name: cp.name, mrp: cp.mrp || cp.price, price: cp.price, sizes: cp.sizes ? String(cp.sizes).split(",") : [], colors: cp.colors ? String(cp.colors).split(",") : [], imgs: arr, icon: "📦" };
  });
  var defs = EM_PRODS.map(function(p){
    var arr = imgMap[String(p.id)] || [];
    return Object.assign({}, p, { price: p.price || p.g || 299, sn: p.sn || ("SN-" + (100 + Number(p.id))), imgs: arr });
  });
  EM_ALL_ITEMS_CACHE = cust.concat(defs);
  var isFiltered = (EM_CUR !== "All" || EM_BUDGET_MAX > 0 || q.length > 0);

  var topHtml = "";
  if (!isFiltered) {
    var cards = EM_CAT_CARDS[EM_SEC] || EM_CAT_CARDS.normal;
    topHtml += "<div style='background:#fff;padding:12px;margin:8px;border-radius:12px;box-shadow:0 2px 6px rgba(0,0,0,.07)'><b style='font-size:14px;color:#1e3a8a'>🔥 " + (EM_SEC === "grocery" ? "Grocery & Daily Needs" : "Shop by Category") + "</b><div style='display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px'>" + cards.map(function(c){
      return "<div onclick=\"openCatFilter('" + c.t.replace(/'/g, "\\'") + "',0)\" style='background:" + c.bg + ";padding:10px 4px;border-radius:10px;text-align:center;cursor:pointer;border:1px solid #dbeafe'><div style='font-size:28px'>" + c.ic + "</div><div style='font-size:11px;font-weight:bold;margin-top:4px;color:#0f172a;line-height:1.2'>" + (c.lbl || c.t) + "</div></div>";
    }).join("") + "</div></div>";

    if (EM_SEC === "normal") {
      topHtml += "<div style='display:flex;gap:8px;padding:2px 8px 8px'>" + [199, 299, 399, 499].map(function(b){
        return "<div onclick=\"openCatFilter('All'," + b + ")\" style='flex:1;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;padding:10px 4px;border-radius:10px;text-align:center;font-weight:bold;cursor:pointer;font-size:12px'>Under<br><span style='font-size:15px'>₹" + b + "</span></div>";
      }).join("") + "</div>";
    }
  } else {
    var title = q ? ("Search: \"" + q + "\"") : (EM_BUDGET_MAX > 0 ? ("Under ₹" + EM_BUDGET_MAX + " Deals") : EM_CUR);
    topHtml += "<div style='display:flex;justify-content:space-between;align-items:center;background:#eff6ff;padding:10px 12px;margin:8px;border-radius:10px;border:1px solid #bfdbfe'><b style='color:#1e3a8a;font-size:14px'>📂 " + title + "</b><button type='button' onclick=\"openCatFilter('All',0)\" style='background:#1e3a8a;color:#fff;border:none;padding:6px 12px;border-radius:8px;font-size:12px;font-weight:bold'>⬅️ सभी कैटेगरी</button></div>";
  }

  var all = EM_ALL_ITEMS_CACHE.filter(function(p){
    if (q && (p.name.toLowerCase().indexOf(q) !== -1 || p.sn.toLowerCase().indexOf(q) !== -1)) return true;
    if (q) return false;
    if (p.section !== EM_SEC) return false;
    if (EM_BUDGET_MAX > 0) return Number(p.price) <= EM_BUDGET_MAX;
    if (EM_CUR !== "All") return String(p.category || "").toLowerCase() === EM_CUR.toLowerCase();
    return true;
  });

  var gridHtml = "";
  if (all.length) {
    var cardsArr = all.map(function(p) {
      var pid = String(p.id), out = (stk[pid] === false);
      var off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
      var imgs = Array.isArray(p.imgs) ? p.imgs : [];
      var snSafe = String(p.sn || "").replace(/'/g, "");
      var nameSafe = String(p.name || "").replace(/'/g, "");
      var fullTitleWithSn = "(" + snSafe + ") " + nameSafe;

      var wrap = document.createElement("div");
      wrap.className = "card";

      var imgBox = document.createElement("div");
      imgBox.style.cssText = "position:relative;cursor:pointer;";
      imgBox.setAttribute("onclick", "openProductDetailPage('" + pid + "',0)");
      if (imgs.length > 0) {
        var im = document.createElement("img");
        im.setAttribute("src", imgs[0]);
        imgBox.appendChild(im);
        var bdg = document.createElement("span");
        bdg.style.cssText = "position:absolute;bottom:6px;right:6px;background:rgba(0,0,0,0.75);color:#fff;font-size:11px;padding:3px 8px;border-radius:5px;font-weight:bold;";
        bdg.textContent = "👁️ View" + (imgs.length > 1 ? " (" + imgs.length + ")" : "");
        imgBox.appendChild(bdg);
      } else {
        var ic = document.createElement("div");
        ic.className = "p-icon";
        ic.textContent = p.icon || "🛍️";
        imgBox.appendChild(ic);
      }
      wrap.appendChild(imgBox);

      if (off > 0) {
        var ot = document.createElement("div");
        ot.className = "off-tag";
        ot.textContent = off + "% OFF";
        wrap.appendChild(ot);
      }
      if (out) {
        var oos = document.createElement("div");
        oos.className = "out-tag";
        oos.textContent = "Out of Stock";
        wrap.appendChild(oos);
      }

      var info = document.createElement("div");
      info.style.cursor = "pointer";
      info.setAttribute("onclick", "openProductDetailPage('" + pid + "',0)");
      var snEl = document.createElement("div");
      snEl.style.cssText = "font-size:10.5px;color:#2563eb;margin-top:5px;font-weight:bold;";
      snEl.textContent = snSafe;
      var nmEl = document.createElement("div");
      nmEl.style.cssText = "font-size:13.5px;font-weight:bold;color:#0f172a;";
      nmEl.textContent = nameSafe;
      var prEl = document.createElement("div");
      prEl.style.marginTop = "3px";
      prEl.innerHTML = "<b style='font-size:15px'>Rs." + p.price + "</b> " + (p.mrp > p.price ? "<del style='font-size:11.5px;color:#64748b'>Rs." + p.mrp + "</del>" : "");
      info.appendChild(snEl);
      info.appendChild(nmEl);
      info.appendChild(prEl);
      wrap.appendChild(info);

      if (p.sizes && p.sizes.length && !out) {
        var szSel = document.createElement("select");
        szSel.id = "sz_" + pid;
        p.sizes.forEach(function(s) {
          var op = document.createElement("option");
          op.value = s.trim();
          op.textContent = "Size: " + s.trim();
          szSel.appendChild(op);
        });
        wrap.appendChild(szSel);
      }

      if (p.colors && p.colors.length && !out) {
        var clSel = document.createElement("select");
        clSel.id = "cl_" + pid;
        p.colors.forEach(function(c) {
          var op = document.createElement("option");
          op.value = c.trim();
          op.textContent = "Color: " + c.trim();
          clSel.appendChild(op);
        });
        wrap.appendChild(clSel);
      }

      var btn = document.createElement("button");
      btn.className = "btn";
      if (out) {
        btn.disabled = true;
        btn.style.cssText = "background:#cbd5e1;color:#64748b;";
        btn.textContent = "Out of Stock";
      } else {
        btn.textContent = "+ Add to Cart";
        btn.setAttribute("onclick", "var s=document.getElementById('sz_" + pid + "'),c=document.getElementById('cl_" + pid + "'),opt=(c?c.value:'')+(s?' '+s.value:'');addProductToSmartCart('" + pid + "','" + fullTitleWithSn + "'," + p.price + ",opt)");
      }
      wrap.appendChild(btn);
      return wrap.outerHTML;
    });
    gridHtml = "<div class='grid'>" + cardsArr.join("") + "</div>";
  } else {
    gridHtml = "<div class='box' style='text-align:center;color:#64748b'>इस कैटेगरी में अभी कोई सामान नहीं है।</div>";
  }

  document.getElementById("main").innerHTML = topHtml + gridHtml;
}
if (typeof emSetSection === "function") emSetSection(EM_SEC || "normal");
