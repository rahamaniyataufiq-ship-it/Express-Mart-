function saveOrderRecord(tid, item, det, name, phone, addr){
  var list = JSON.parse(localStorage.getItem("em_ekart_orders")) || [];
  list.unshift({
    tid: tid, item: item, det: det, name: name, phone: phone, addr: addr,
    date: new Date().toLocaleDateString()
  });
  localStorage.setItem("em_ekart_orders", JSON.stringify(list));
}

function openScannerInvoice(){
  var list = JSON.parse(localStorage.getItem("em_ekart_orders")) || [];
  var h = "<div class='box'><h3 style='color:#2874f0'>Shipping Label & Dispatch</h3>" +
    "<input id='scanIn' placeholder='Enter Tracking ID (EM-XXXXXX)'>" +
    "<button class='btn btn-blue' onclick='findAndPrint()'>Generate E-Kart Style Label</button></div>";
  
  h += "<div class='box'><h3>Ready to Ship (" + list.length + ")</h3>";
  if(!list.length) h += "<p style='font-size:12px;color:#666;margin-top:6px'>Abhi koi order nahi hai. Ek order karke dekhein.</p>";
  for(var i=0; i<list.length; i++){
    var o = list[i];
    h += "<div style='border-bottom:1px solid #eee;padding:8px 0;font-size:12px;display:flex;justify-content:space-between;align-items:center'>" +
      "<div><b>" + o.tid + "</b><br>" + o.name + " (" + o.phone + ")</div>" +
      "<button class='btn' style='width:auto;padding:6px 10px;margin:0' onclick=\"printSlip('" + o.tid + "')\">Print Label</button></div>";
  }
  document.getElementById("main").innerHTML = h + "</div>";
}

function findAndPrint(){
  var id = document.getElementById("scanIn").value.trim().toUpperCase();
  if(!id) return alert("Tracking ID dalein");
  printSlip(id);
}

function printSlip(tid){
  var list = JSON.parse(localStorage.getItem("em_ekart_orders")) || [];
  var o = list.find(function(x){ return x.tid === tid; });
  if(!o) return alert("Is Tracking ID ka order nahi mila!");
  
  var payload = JSON.stringify({t:o.tid, n:o.name, p:o.phone, a:o.addr, i:o.item, d:o.det});
  var qrUrl = "https://qrserver.com" + encodeURIComponent(payload);
  var barUrl = "https://metafloor.com" + encodeURIComponent(o.tid) + "&scale=2&rotate=L&includetext";
  
  var slip = "<div class='box' id='printArea' style='border:2px solid #000;background:#fff;color:#000;font-family:monospace;padding:12px'>" +
    "<div style='display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px;font-weight:bold;font-size:13px'>" +
    "<span>STD Express Mart</span><span>COD / PARCEL</span></div>" +
    "<div style='display:flex;gap:10px;padding:10px 0;border-bottom:2px solid #000;align-items:center'>" +
    "<img src='" + barUrl + "' style='width:55px;height:160px;object-fit:contain'>" +
    "<div style='flex:1'><img src='" + qrUrl + "' style='width:125px;height:125px;display:block;margin-bottom:8px'>" +
    "<div style='font-family:Arial,sans-serif;font-size:12px;line-height:1.4'>" +
    "<b>" + o.name + "</b><br>Mob: <b>" + o.phone + "</b><br>" + o.addr + "</div></div></div>" +
    "<div style='padding-top:6px;font-size:11px;display:flex;justify-content:space-between'>" +
    "<span><b>" + o.tid + "</b> | " + o.item + "</span><span><b>Express Mart</b></span></div></div>" +
    "<button class='btn btn-blue' onclick='window.print()'>Print Sticker Label</button>" +
    "<button class='btn' onclick='openScannerInvoice()'>Back</button>";
  document.getElementById("main").innerHTML = slip;
}
document.addEventListener("click", function(e){
  if(e.target && e.target.innerText && e.target.innerText.indexOf("Order Now") !== -1){
    setTimeout(function(){
      var p = document.querySelector(".box p");
      if(!p) return;
      var lines = p.innerText.split("\n");
      var tid = (lines[0]||"").replace("Tracking ID: ","").trim();
      var item = (lines[1]||"").replace("Item: ","").trim();
      var det = (lines[2]||"").replace("Details: ","").trim();
      var cLine = (lines[3]||"").replace("Customer: ","").trim();
      var name = cLine.split("(")[0].trim();
      var phone = (cLine.split("(")[1]||"").replace(")","").trim();
      var addr = (lines[4]||"").replace("Address: ","").trim();
      if(tid) saveOrderRecord(tid, item, det, name, phone, addr);
    }, 300);
  }
});
