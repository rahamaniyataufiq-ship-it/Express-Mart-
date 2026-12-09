var ALL_BASE = [
  {id:"1",name:"Men's Cotton Shirt",mrp:899,price:449,colors:"Navy,White,Black"},
  {id:"2",name:"Women's Kurti Set",mrp:1199,price:599,colors:"Pink,Yellow,Blue"},
  {id:"3",name:"Sports Running Shoes",mrp:1299,price:649,colors:"Black,White,Red"},
  {id:"4",name:"UV Aviator Sunglasses",mrp:699,price:299,colors:"Black,Gold"},
  {id:"5",name:"Fast Charger & Cable",mrp:799,price:349,colors:"White,Black"},
  {id:"6",name:"Electric Kettle 1.5L",mrp:1199,price:699,colors:"Silver,Black"},
  {id:"11",name:"Aashirvaad Atta 5kg",mrp:260,price:235,colors:""},
  {id:"12",name:"Mustard Oil 1L",mrp:175,price:145,colors:""},
  {id:"13",name:"Arhar Dal 1kg",mrp:180,price:160,colors:""}
];

window.startCameraScanner = function() {
  if (typeof Html5Qrcode === "undefined") {
    var s = document.createElement("script");
    s.src = "https://unpkg.com";
    s.onload = window.startCameraScanner;
    document.body.appendChild(s);
    return;
  }
  var box = document.getElementById("qrReader"); box.innerHTML = "";
  var qr = new Html5Qrcode("qrReader");
  qr.start({facingMode:"environment"}, {fps:10, qrbox:{width:230,height:160}},
    function(txt){ document.getElementById("assignPktId").value = txt.trim().toUpperCase(); qr.stop(); alert("Scanned: "+txt); },
    function(){}
  ).catch(function(e){ alert("Camera Allow karein: "+e); });
};

window.loadAdminOrders = function() {
  var o = JSON.parse(localStorage.getItem("em_orders") || "[]").filter(function(x){ return x && x.trackingId; });
  var r = JSON.parse(localStorage.getItem("em_return_requests") || "[]");
  var a = getDeliveryBoys();
  var retHtml = '<h4 style="color:#dc2626">🔄 Return Requests (' + r.length + ')</h4>' + r.map(function(x, i) {
    return '<div class="card" style="background:#fff7ed;border:1px solid #fb923c"><b>Return ID: ' + x.id + '</b> (' + x.reason + ')<select id="rb_' + i + '"><option value="">-- Ladka Chunein --</option>' + a.map(function(b, bi) { return '<option value="' + bi + '">' + b.name + '</option>'; }).join("") + '</select><button type="button" class="btn-green" onclick="appRet(' + i + ')">Approve & Assign</button></div>';
  }).join("");

  var ordHtml = '<h4 style="margin-top:12px;color:#1e3a8a">📦 Customer Orders (' + o.length + ')</h4>' + (o.length ? o.map(function(x, idx) {
    return '<div class="card" style="border-left:4px solid #2563eb">' +
      '<b>🆔 ' + x.trackingId + '</b> • <span style="color:#1e40af;font-weight:bold">' + (x.status || "Packed") + '</span><br>' +
      '👤 <b>' + x.customerName + '</b> • 📞 ' + (x.phone || "") + '<br>' +
      '📍 ' + (x.address || "Kauriram 273413") + '<br>' +
      '🛍️ <b>Product / Color / Size:</b> ' + (x.item || "Item") + '<br>' +
      '💰 <b>Total: Rs.' + x.total + '</b> (' + (x.paymentMode || "COD") + ')' + (x.otp ? ' • 🔐 OTP: <b>' + x.otp + '</b>' : '') +
      '<div style="display:flex;gap:6px;margin-top:8px">' +
      '<button type="button" onclick="printOrderLabel(' + idx + ')" style="flex:1;margin:0;padding:7px;background:#0f172a;color:#fff;font-size:12px">🖨️ Print / Download Label</button>' +
      '<button type="button" onclick="showTab(1);document.getElementById(\'assignPktId\').value=\'' + x.trackingId + '\'" style="flex:1;margin:0;padding:7px;background:#16a34a;color:#fff;font-size:12px">🚚 Assign Ladka</button>' +
      '</div></div>';
  }).join("") : "<p>Abhi koi order nahi hai.</p>");

  document.getElementById("allOrdersList").innerHTML = retHtml + ordHtml;
};

window.printOrderLabel = function(idx) {
  var o = JSON.parse(localStorage.getItem("em_orders") || "[]").filter(function(x){ return x && x.trackingId; })[idx];
  if (!o) return;
  var qrUrl = "https://qrserver.com" + encodeURIComponent(o.trackingId);
  var w = window.open("", "_blank");
  w.document.write('<html><head><title>Label ' + o.trackingId + '</title><style>body{font-family:Arial;padding:15px}.lbl{border:2px solid #000;padding:14px;max-width:360px;margin:auto}button{width:100%;padding:12px;background:#2563eb;color:#fff;border:none;font-weight:bold;margin-top:12px}</style></head><body><div class="lbl"><h2 style="margin:0;border-bottom:2px solid #000;padding-bottom:6px">EXPRESS MART (273413)</h2><div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0"><div><b>Tracking ID:</b><br><span style="font-size:18px;font-weight:bold">' + o.trackingId + '</span><br><br><b>Payment:</b> ' + (o.paymentMode || "COD") + '<br><b>Collect: Rs.' + (o.paymentMode === "Prepaid" ? "0 (PAID)" : o.total) + '</b></div><img src="' + qrUrl + '"></div><hr><b>Deliver To:</b> ' + o.customerName + ' (' + (o.phone || "") + ')<br><b>Address:</b> ' + (o.address || "Kauriram 273413") + '<hr><b>Product / Color / Size:</b><br>' + o.item + '</div><button onclick="window.print()">🖨️ Print / Save PDF Label</button></body></html>');
  w.document.close();
};

window.renderAdminProductManager = function() {
  var cust = JSON.parse(localStorage.getItem("em_custom_products") || "[]");
  var stk = JSON.parse(localStorage.getItem("em_stock_map") || "{}");
  document.getElementById("adminProductList").innerHTML = cust.concat(ALL_BASE).map(function(p) {
    var pid = String(p.id), live = stk[pid] !== false;
    return '<div class="card"><b>' + p.name + '</b> • <b style="color:#16a34a">Rs.' + p.price + '</b> <del style="color:#94a3b8">Rs.' + p.mrp + '</del><br><small>Color: ' + (p.colors || "Default") + '</small><button type="button" onclick="togStk(\'' + pid + '\')" style="margin-top:6px;padding:6px;background:' + (live ? '#dcfce7' : '#fee2e2') + ';color:' + (live ? '#166534' : '#991b1b') + '">' + (live ? '🟢 Live' : '🔴 Unlive (Out of Stock)') + '</button></div>';
  }).join("");
};
function emSvgQR(txt) {
  var c = "", s = 21, seed = 0;
  for (var i = 0; i < txt.length; i++) seed += txt.charCodeAt(i) * (i + 1);
  for (var r = 0; r < s; r++) for (var j = 0; j < s; j++) {
    var sq = (r < 7 && j < 7) || (r < 7 && j >= 14) || (r >= 14 && j < 7);
    var fill = sq ? (r % 6 === 0 || j % 6 === 0 || (r >= 2 && r <= 4 && j >= 2 && j <= 4) || (r >= 16 && r <= 18 && j >= 2 && j <= 4) || (r >= 2 && r <= 4 && j >= 16 && j <= 18)) : ((r * 17 + j * 31 + seed) % 3 === 0);
    if (fill) c += '<rect x="' + (j * 5 + 5) + '" y="' + (r * 5 + 5) + '" width="5" height="5" fill="#000"/>';
  }
  return '<svg xmlns="http://w3.org" width="110" height="110" viewBox="0 0 115 115"><rect width="115" height="115" fill="#fff"/>' + c + '</svg>';
}

function emSvgBar(txt) {
  var b = "", x = 6;
  for (var i = 0; i < txt.length; i++) {
    var w = (txt.charCodeAt(i) % 3) + 2;
    b += '<rect x="' + x + '" y="2" width="' + w + '" height="48" fill="#000"/>';
    x += w + 3;
    b += '<rect x="' + x + '" y="2" width="1.5" height="48" fill="#000"/>';
    x += 4;
  }
  return '<svg xmlns="http://w3.org" width="100%" height="55" viewBox="0 0 ' + (x + 6) + ' 55"><rect width="100%" height="55" fill="#fff"/>' + b + '</svg>';
}

window.printOrderLabel = function(idx) {
  var o = JSON.parse(localStorage.getItem("em_orders") || "[]").filter(function(x){ return x && x.trackingId; })[idx];
  if (!o) return;
  var isPre = String(o.paymentMode || "").toUpperCase() === "PREPAID";
  var w = window.open("", "_blank");
  w.document.write('<html><head><title>Sticker ' + o.trackingId + '</title><style>*{box-sizing:border-box;font-family:Arial,sans-serif;color:#000}body{padding:10px;background:#fff}.stk{border:3px solid #000;max-width:380px;margin:auto;padding:12px}.row{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:8px}.big{font-size:22px;font-weight:900;letter-spacing:1px}.amt{border:2px solid #000;padding:6px;text-align:center;font-size:18px;font-weight:900;margin:8px 0;background:#f8fafc}.sec{border-bottom:2px dashed #000;padding:8px 0;font-size:14px;line-height:1.5;font-weight:bold}button{width:100%;padding:14px;background:#000;color:#fff;border:none;font-weight:900;font-size:16px;margin-top:12px;cursor:pointer}@media print{button{display:none}}</style></head><body>' +
    '<div class="stk">' +
      '<div class="row"><div><div style="font-size:20px;font-weight:900">EXPRESS MART</div><div style="font-size:12px;font-weight:bold">KAURIRAM HUB - 273413</div></div><div style="font-size:14px;font-weight:900;border:2px solid #000;padding:4px 8px">' + (isPre ? 'PREPAID' : 'COD') + '</div></div>' +
      '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:6px">' + emSvgBar(o.trackingId) + '<div class="big">' + o.trackingId + '</div></div>' +
      '<div class="row" style="margin-top:8px"><div style="flex:1;padding-right:8px;font-size:14px;line-height:1.5"><b>DELIVER TO:</b><br><span style="font-size:16px;font-weight:900">' + o.customerName + '</span><br><b>Ph: ' + (o.phone || "") + '</b><br><b>' + (o.address || "Kauriram 273413") + '</b></div><div>' + emSvgQR(o.trackingId) + '</div></div>' +
      '<div class="amt">' + (isPre ? 'PREPAID - COLLECT Rs. 0' : 'COLLECT CASH: Rs. ' + o.total) + '</div>' +
      '<div class="sec">ITEM / COLOR / SIZE:<br><span style="font-size:15px">' + (o.item || "Express Mart Product") + '</span></div>' +
      '<div style="font-size:11px;font-weight:bold;padding-top:6px;display:flex;justify-content:space-between"><span>FROM: EXPRESS MART (9278189704)</span><span>PIN: 273413</span></div>' +
    '</div>' +
    '<button onclick="window.print()">🖨️ PRINT / SAVE PDF STICKER</button></body></html>');
  w.document.close();
};
window.ownerAssignPacket = function(){
  var id=document.getElementById("assignPktId").value.trim().toUpperCase(), i=document.getElementById("selectAgentDropdown").value;
  if(!id||i==="") return alert("ID aur Ladka chunein!");
  var ag=getDeliveryBoys()[i], ph=String(ag.phone||"").replace(/\D/g,"").slice(-10);
  var pkts=JSON.parse(localStorage.getItem("em_logistics_packets")||"[]");
  var f=pkts.find(function(x){return x.id===id;});
  if(f){f.assignedTo=ph;f.agentName=ag.name;f.agentPhone=ph;f.status="Out for Delivery";localStorage.setItem("em_logistics_packets",JSON.stringify(pkts));}
  window.open("https://whatsapp.com"+ph+"&text="+encodeURIComponent("Express Mart Dispatch Packet: "+id),"_blank");
  alert("Packet "+id+" Assign ho gaya!");
};
