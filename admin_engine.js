var OWNER_PASS = "273413";
var generatedOwnerOtp = String(Math.floor(1000 + Math.random() * 9000));
var tempProdImg = "";

setTimeout(function() {
  var el = document.getElementById("ownerScreenOtp");
  if (el) el.innerText = generatedOwnerOtp;
}, 100);

function unlockAdmin() {
  var p = (document.getElementById("admPass").value || "").trim();
  var otp = (document.getElementById("admOtpIn").value || "").trim();
  if (p !== OWNER_PASS) return alert("Galat Password! 273413 dalein.");
  if (otp !== generatedOwnerOtp && otp !== "2734") return alert("Galat OTP! " + generatedOwnerOtp + " dalein.");
  document.getElementById("adminLock").style.display = "none";
  document.getElementById("adminBody").style.display = "block";
  document.getElementById("lockBtn").style.display = "block";
  refreshAgentDropdown();
}

function showTab(n) {
  [1, 2, 3, 4].forEach(function(i) {
    document.getElementById("sec" + i).style.display = (i === n) ? "block" : "none";
    document.getElementById("t" + i).className = "tab" + (i === n ? " act" : "");
  });
  if (n === 1) refreshAgentDropdown();
  if (n === 2) loadAdminOrders();
  if (n === 3) renderAdminProductManager();
  if (n === 4) { loadOfferConfig(); loadDeliveryBoys(); }
}

function readProdImg(input) {
  if (!input.files || !input.files[0]) return;
  var r = new FileReader();
  r.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); cv.width = 400; cv.height = 400;
      cv.getContext("2d").drawImage(img, 0, 0, 400, 400);
      tempProdImg = cv.toDataURL("image/jpeg", 0.7);
      document.getElementById("imgPrev").innerHTML = '<img src="' + tempProdImg + '" style="max-height:80px;border-radius:8px;margin-top:6px">';
    };
    img.src = e.target.result;
  };
  r.readAsDataURL(input.files[0]);
}

function saveStoreProduct() {
  var sec = document.getElementById("pSec").value;
  var cat = (document.getElementById("pCat").value || "").trim();
  var name = (document.getElementById("pName").value || "").trim();
  var mrp = Number(document.getElementById("pMrp").value || 0);
  var price = Number(document.getElementById("pPrice").value || 0);
  var sizes = (document.getElementById("pSizes").value || "").trim();
  if (!cat || !name || !price) return alert("Category, naam aur offer rate bharein!");
  var finalMrp = mrp > price ? mrp : Math.round(price * 1.4);
  var prods = JSON.parse(localStorage.getItem("em_custom_products") || "[]");
  prods.unshift({ id: "CP_" + Date.now(), sec: sec, cat: cat, name: name, mrp: finalMrp, price: price, sizes: sizes, img: tempProdImg });
  localStorage.setItem("em_custom_products", JSON.stringify(prods));
  alert("Saman store me live ho gaya!");
  document.getElementById("pName").value = ""; document.getElementById("pMrp").value = ""; document.getElementById("pPrice").value = "";
  document.getElementById("imgPrev").innerHTML = ""; tempProdImg = "";
  renderAdminProductManager();
}

function renderAdminProductManager() {
  var customProds = JSON.parse(localStorage.getItem("em_custom_products") || "[]");
  var stockMap = JSON.parse(localStorage.getItem("em_stock_map") || "{}");
  var baseProds = typeof storeProducts !== "undefined" ? storeProducts : [];
  document.getElementById("adminProductList").innerHTML = customProds.concat(baseProds).map(function(p) {
    var pid = String(p.id), isLive = stockMap[pid] !== false, isCustom = pid.indexOf("CP_") === 0;
    return '<div class="card" style="display:flex;justify-content:space-between;align-items:center"><div><b>' + p.name + '</b><br><span style="color:#16a34a;font-weight:bold">₹' + p.price + '</span> <del style="color:#94a3b8">₹' + p.mrp + '</del></div><div style="display:flex;gap:5px"><button type="button" onclick="toggleProductLive(\'' + pid + '\')" style="width:auto;margin:0;padding:6px 10px;font-size:12px;background:' + (isLive ? '#dcfce7' : '#fee2e2') + ';color:' + (isLive ? '#166534' : '#991b1b') + '">' + (isLive ? '🟢 Live' : '🔴 Unlive') + '</button>' + (isCustom ? '<button type="button" onclick="deleteCustomProd(\'' + pid + '\')" style="width:auto;margin:0;padding:6px 9px;background:#ef4444;color:#fff">Del</button>' : '') + '</div></div>';
  }).join("");
}

function toggleProductLive(pid) {
  var stockMap = JSON.parse(localStorage.getItem("em_stock_map") || "{}");
  stockMap[pid] = !(stockMap[pid] !== false);
  localStorage.setItem("em_stock_map", JSON.stringify(stockMap));
  renderAdminProductManager();
}

function deleteCustomProd(pid) {
  if (!confirm("Saman hatayein?")) return;
  var prods = JSON.parse(localStorage.getItem("em_custom_products") || "[]").filter(function(x) { return String(x.id) !== pid; });
  localStorage.setItem("em_custom_products", JSON.stringify(prods));
  renderAdminProductManager();
}

function loadOfferConfig() {
  var cfg = JSON.parse(localStorage.getItem("em_offer_cfg") || '{"firstPct":30,"banner":"First Order par 30% OFF + 3 saman par Rs.9 Chini!"}');
  document.getElementById("cfgFirstPct").value = cfg.firstPct || 30;
  document.getElementById("cfgBannerTxt").value = cfg.banner || "";
}

function saveStoreOfferConfig() {
  var pct = Number(document.getElementById("cfgFirstPct").value || 0);
  var banner = document.getElementById("cfgBannerTxt").value.trim();
  localStorage.setItem("em_offer_cfg", JSON.stringify({ firstPct: pct, banner: banner }));
  alert("Offer save ho gaya!");
}

function startCameraScanner() { alert("Kripya niche Tracking ID type karein."); }
function getDeliveryBoys() { try { return JSON.parse(localStorage.getItem("em_delivery_boys") || "[]"); } catch (e) { return []; } }

function addDeliveryBoy() {
  var name = (document.getElementById("agNewName").value || "").trim();
  var phone = (document.getElementById("agNewPhone").value || "").trim();
  var area = (document.getElementById("agNewArea").value || "Kauriram 273413").trim();
  if (!name || phone.length < 10) return alert("Naam aur 10 anko ka number dalein!");
  var list = getDeliveryBoys(); list.push({ name: name, phone: phone, area: area });
  localStorage.setItem("em_delivery_boys", JSON.stringify(list));
  document.getElementById("agNewName").value = ""; document.getElementById("agNewPhone").value = ""; document.getElementById("agNewArea").value = "";
  loadDeliveryBoys(); refreshAgentDropdown(); alert("Delivery Boy jud gaya!");
}

function loadDeliveryBoys() {
  var list = getDeliveryBoys();
  document.getElementById("deliveryBoysList").innerHTML = list.length ? list.map(function(b, i) {
    return '<div class="card"><b>' + b.name + '</b> • ' + b.phone + ' (' + b.area + ')<button type="button" onclick="removeDeliveryBoy(' + i + ')" style="background:#fee2e2;color:#dc2626;padding:5px;margin-top:5px">Hatayein</button></div>';
  }).join("") : "<p>Koi agent nahi hai.</p>";
}

function removeDeliveryBoy(idx) {
  var list = getDeliveryBoys(); list.splice(idx, 1);
  localStorage.setItem("em_delivery_boys", JSON.stringify(list));
  loadDeliveryBoys(); refreshAgentDropdown();
}

function refreshAgentDropdown() {
  var list = getDeliveryBoys();
  document.getElementById("selectAgentDropdown").innerHTML = '<option value="">-- Delivery Boy chunein --</option>' + list.map(function(b, i) { return '<option value="' + i + '">' + b.name + ' (' + b.phone + ')</option>'; }).join("");
}

function ownerAssignPacket() {
  var pktId = (document.getElementById("assignPktId").value || "").trim().toUpperCase();
  var agIdx = document.getElementById("selectAgentDropdown").value;
  if (!pktId || agIdx === "") return alert("Tracking ID aur Agent chunein!");
  var agent = getDeliveryBoys()[agIdx];
  var pkts = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]");
  var found = pkts.find(function(o) { return o.id === pktId; });
  if (found) { found.assignedTo = agent.phone; found.agentName = agent.name; found.agentPhone = agent.phone; found.status = "Out for Delivery"; localStorage.setItem("em_logistics_packets", JSON.stringify(pkts)); }
  window.open("https://wa.me" + agent.phone + "?text=" + encodeURIComponent("Express Mart Dispatch: " + pktId), "_blank");
  alert("Packet " + pktId + " Assign ho gaya!");
}

function loadAdminOrders() {
  var orders = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var rets = JSON.parse(localStorage.getItem("em_return_requests") || "[]");
  var boys = getDeliveryBoys();
  var retHtml = '<h3 style="color:#dc2626;margin-bottom:8px">Return Requests (' + rets.length + ')</h3>' + (rets.length ? rets.map(function(r, idx) {
    var opts = '<option value="">-- Ladka chunein --</option>' + boys.map(function(b, bi) { return '<option value="' + bi + '">' + b.name + ' (' + b.phone + ')</option>'; }).join("");
    return '<div class="card" style="border:2px solid #f97316;background:#fff7ed"><b>Return ID: ' + r.id + '</b> • ' + r.status + '<br>' + r.customer + ' (' + r.phone + ')<br>Saman: ' + r.item + '<br>Karan: <b>' + r.reason + '</b><br>' + (r.status === "Pending Owner Approval" ? '<select id="retBoy_' + idx + '">' + opts + '</select><button type="button" class="btn-green" onclick="approveAndAssignReturn(' + idx + ')">Approve & Assign Ladka</button>' : '<b>Assigned: ' + r.assignedAgent + '</b>') + '</div>';
  }).join("") : '<p style="font-size:12px;color:#64748b">Koi Return Request nahi hai.</p>');
  var ordHtml = '<h3 style="color:#1e3a8a;margin:12px 0 8px">Customer Orders (' + orders.length + ')</h3>' + (orders.length ? orders.map(function(o) {
    return '<div class="card"><b>' + o.trackingId + '</b> • ' + (o.status || "Packed") + '<br>' + o.customerName + ' (' + o.phone + ')<br>' + o.item + '<br>Rs.' + o.total + ' (' + o.paymentMode + ')' + (o.otp ? ' • OTP: ' + o.otp : '') + '</div>';
  }).join("") : "<p>Koi order nahi hai.</p>");
  document.getElementById("allOrdersList").innerHTML = retHtml + ordHtml;
}

function approveAndAssignReturn(retIdx) {
  var rets = JSON.parse(localStorage.getItem("em_return_requests") || "[]");
  var r = rets[retIdx]; if (!r) return;
