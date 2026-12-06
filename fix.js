function goWa(){
  var txt=document.querySelector(".box p").innerText,lines=txt.split("\n");
  var tid=(lines[0]||"").replace("Tracking ID:","").trim(),item=(lines[1]||"").replace("Item:","").trim(),det=(lines[2]||"").replace("Details:","").trim();
  var cust=(lines[3]||"").replace("Customer:","").trim().split("(")[0].trim(),addr=(lines[4]||"").replace("Address:","").trim();
  var mode=document.getElementById("paySel")?document.getElementById("paySel").value:"COD";
  var list=JSON.parse(localStorage.getItem("em_orders")||"[]");
  if(tid&&!list.some(function(o){return o.trackingId===tid;})){
    list.unshift({trackingId:tid,item:item+" ("+det+")",customerName:cust,address:addr,total:(item.match(/Rs\.?\s*(\d+)/i)||[0,"299"])[1],paymentMode:mode});
    localStorage.setItem("em_orders",JSON.stringify(list));
  }
  window.location.href="https://wa.me"+encodeURIComponent(txt+"\nPayment: "+mode);
}

function applyEmCoupon(){
  if(JSON.parse(localStorage.getItem("em_orders")||"[]").length>0)return alert("Yeh offer sirf First Order ke liye hai.");
  var cfg=JSON.parse(localStorage.getItem("em_disc_cfg")||'{"active":true,"pct":40,"code":"EXPRESS50"}');
  var inC=(document.getElementById("cpnIn").value||"").trim().toUpperCase(),vC=(cfg.code||"EXPRESS50").trim().toUpperCase();
  if(!cfg.active||inC!==vC)return alert("Sahi Coupon Code dalein: "+vC);
  var box=document.querySelector(".box");if(!box||box.dataset.cpnDone)return;
  var m=box.innerHTML.match(/Rs\.?\s*(\d+)/i);if(!m)return;
  var newP=Math.max(1,Math.round(Number(m[1])*(1-(Number(cfg.pct)||0)/100)));
  box.innerHTML=box.innerHTML.replace(/Rs\.?\s*\d+/gi,"Rs."+newP);box.dataset.cpnDone="1";
  var u=document.querySelector("#upiBox a");if(u){u.href=u.href.replace(/am=\d+/,"am="+newP);u.innerText="Pay Rs."+newP+" via UPI App";}
  alert("First Order Discount lag gaya! Naya Price: Rs."+newP);
}

window.mkLbl=function(id){
  id=(id||"").trim().toUpperCase();if(!id)return alert("Tracking ID daalein!");
  var cId=id.replace(/[^A-Z0-9]/g,""),o=JSON.parse(localStorage.getItem("em_orders")||"[]").find(function(x){return(x.trackingId||"").toUpperCase().replace(/[^A-Z0-9]/g,"")===cId;})||{trackingId:id,customerName:"Customer",address:"Bansgaon, UP",item:"Express Mart Product",total:"299",paymentMode:"COD"};
  var qr=(typeof drawQR==="function")?drawQR(o.trackingId):"";
  window._lbl={id:o.trackingId,name:o.customerName,addr:o.address,item:o.item,total:o.total,mode:o.paymentMode||"COD",qr:qr};
  document.getElementById("lblOut").innerHTML='<div style="border:2px solid #000;padding:10px;border-radius:6px;margin-top:10px;background:#fff"><div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px"><div><b>EXPRESS MART</b></div><div><b>'+(o.paymentMode||"COD")+' • Rs.'+o.total+'</b></div></div><div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><div style="font-size:13px;font-weight:bold">To: '+o.customerName+'<br>Address: '+o.address+'<br>Item: '+o.item+'</div><img src="'+qr+'" style="width:80px;height:80px"></div><button type="button" class="btn-green" onclick="dlLbl()">📥 Download Label Photo</button></div>';
};

window.dlLbl=function(){
  var d=window._lbl;if(!d)return;var cv=document.createElement("canvas");cv.width=600;cv.height=340;var x=cv.getContext("2d");
  x.fillStyle="#fff";x.fillRect(0,0,600,340);x.strokeStyle="#000";x.lineWidth=4;x.strokeRect(10,10,580,320);
  x.fillStyle="#000";x.font="bold 24px Arial";x.fillText("EXPRESS MART (AWB: "+d.id+")",25,48);
  x.font="bold 20px Arial";x.fillText(d.mode+" • Rs."+d.total,25,80);
  x.font="bold 19px Arial";x.fillText("Deliver To: "+d.name,25,125);
  x.font="bold 16px Arial";x.fillText("Address: "+(d.addr||"").slice(0,38),25,160);x.fillText("Item: "+(d.item||"").slice(0,38),25,195);
  x.font="14px Arial";x.fillText("Return: Express Mart, Bansgaon, UP",25,240);
  var im=new Image();im.onload=function(){x.drawImage(im,455,105,120,120);var a=document.createElement("a");a.download="Label_"+d.id+".png";a.href=cv.toDataURL();a.click();};im.src=d.qr;
};

setInterval(function(){
  var p=document.getElementById("emPay");
  if(p&&!document.getElementById("cpnBox")){var d=document.createElement("div");d.id="cpnBox";d.style.cssText="background:#fffbeb;border:1px dashed #f59e0b;padding:8px;border-radius:6px;margin-bottom:8px";d.innerHTML='<b style="font-size:12px;color:#b45309">First Order Coupon:</b><div style="display:flex;gap:6px;margin-top:4px"><input id="cpnIn" placeholder="EXPRESS50" style="margin:0;padding:6px;font-size:12px"><button type="button" onclick="applyEmCoupon()" style="background:#f59e0b;border:none;padding:0 12px;border-radius:5px;font-weight:bold">Apply</button></div>';p.parentNode.insertBefore(d,p);}
  var m=document.getElementById("main");
  if(m&&m.innerText.indexOf("Add Product")!==-1&&!document.getElementById("secAdmin")){
    var o=JSON.parse(localStorage.getItem("em_orders")||"[]");
    var list=o.map(function(x){return'<div style="border:1px solid #ddd;padding:8px;border-radius:6px;margin-top:6px;display:flex;justify-content:space-between;align-items:center"><div><b>'+x.trackingId+'</b><br><small>'+x.customerName+' • Rs.'+x.total+'</small></div><button class="btn-blue" style="width:auto;margin:0;padding:5px 10px" onclick="mkLbl(\''+x.trackingId+'\')">Print</button></div>';}).join("")||'<p style="font-size:12px;color:#666">Abhi koi order nahi hai.</p>';
    var w=document.createElement("div");w.id="secAdmin";w.innerHTML='<div class="box" style="border:2px solid #2874f0"><h3 style="color:#2874f0">Shipping Label ('+o.length+')</h3><input id="tidIn" placeholder="EM-XXXXXX"><button class="btn-blue" onclick="mkLbl(document.getElementById(\'tidIn\').value)">Generate Label</button>'+list+'<div id="lblOut"></div></div>';
    m.insertBefore(w,m.firstChild);
  }
},400);
var DB_URL = ""; // Yahan apna Firebase link dalein (jaise: https://firebaseio.com)

function syncCloudOrder(orderObj) {
  if (!DB_URL) return;
  fetch(DB_URL.replace(/\/$/, "") + "/orders/" + orderObj.trackingId + ".json", {
    method: "PUT",
    body: JSON.stringify(orderObj)
  }).catch(function() {});
}

// Customer ke liye Photo ke saath Return / Replacement Request
window.reqReturn = function(tid, type) {
  var overlay = document.createElement("div");
  overlay.id = "retModal";
  overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:15px";
  overlay.innerHTML =
    '<div style="background:#fff;border-radius:10px;max-width:350px;width:100%;padding:16px">' +
    '<h3 style="color:#b91c1c;margin-bottom:8px">' + type + ' Request (' + tid + ')</h3>' +
    '<label style="font-size:12px;font-weight:bold">1. Karan likhein (Reason):</label>' +
    '<input id="retReason" placeholder="Jaise: Size chhota hai / Damage hai">' +
    '<label style="font-size:12px;font-weight:bold;display:block;margin-top:8px">2. Saman ki Saf Photo khinchein/chunein:</label>' +
    '<input type="file" id="retPhoto" accept="image/*">' +
    '<div id="retPrev" style="margin-top:8px;text-align:center"></div>' +
    '<div style="display:flex;gap:8px;margin-top:12px">' +
    '<button onclick="document.getElementById(\'retModal\').remove()" style="flex:1;background:#eee;border:none;padding:9px;border-radius:5px;font-weight:bold">Cancel</button>' +
    '<button onclick="submitReturnWithPhoto(\'' + tid + '\',\'' + type + '\')" class="btn-green" style="flex:1;margin:0">Submit Request</button>' +
    '</div></div>';
  document.body.appendChild(overlay);

  document.getElementById("retPhoto").onchange = function(e) {
    var f = e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function(ev) {
      var im = new Image();
      im.onload = function() {
        var cv = document.createElement("canvas");
        cv.width = 450; cv.height = 450;
        cv.getContext("2d").drawImage(im, 0, 0, 450, 450);
        window._retImgData = cv.toDataURL("image/jpeg", 0.75);
        document.getElementById("retPrev").innerHTML = '<img src="' + window._retImgData + '" style="width:120px;height:120px;object-fit:cover;border-radius:6px;border:1px solid #ccc">';
      };
      im.src = ev.target.result;
    };
    r.readAsDataURL(f);
  };
};

window.submitReturnWithPhoto = function(tid, type) {
  var reason = (document.getElementById("retReason").value || "").trim();
  if (!reason) return alert("Kripya karan (Reason) likhein!");
  var photo = window._retImgData || "";
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var updated = null;
  for (var i = 0; i < list.length; i++) {
    if (list[i].trackingId === tid) {
      list[i].status = type + " Requested";
      list[i].reason = reason;
      list[i].returnImg = photo;
      updated = list[i];
      break;
    }
  }
  localStorage.setItem("em_orders", JSON.stringify(list));
  if (updated) syncCloudOrder(updated);
  document.getElementById("retModal").remove();
  if (typeof openMyOrdersBox === "function") openMyOrdersBox();
  var msg = "Hello Express Mart,\nMujhe " + type + " chahiye.\nTracking ID: " + tid + "\nReason: " + reason;
  window.location.href = "https://wa.me" + encodeURIComponent(msg);
};
function handleAdminRet(tid, status) {
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  for (var i = 0; i < list.length; i++) {
    if (list[i].trackingId === tid) {
      list[i].status = status;
      if (typeof syncCloudOrder === "function") syncCloudOrder(list[i]);
      break;
    }
  }
  localStorage.setItem("em_orders", JSON.stringify(list));
  var box = document.getElementById("adminRetBox");
  if (box) box.remove();
}

setInterval(function() {
  var m = document.getElementById("main");
  if (m && m.innerText.indexOf("Add Product") !== -1 && !document.getElementById("adminRetBox")) {
    var orders = JSON.parse(localStorage.getItem("em_orders") || "[]");
    var reqs = orders.filter(function(x) { return x.status && x.status.indexOf("Requested") !== -1; });
    var html = reqs.length ? reqs.map(function(x) {
      var imgHtml = x.returnImg ? '<div style="margin:6px 0"><img src="' + x.returnImg + '" style="width:110px;height:110px;object-fit:cover;border-radius:6px;border:1px solid #ef4444"></div>' : '<small style="color:#666">(No photo uploaded)</small>';
      return '<div style="border:1px solid #fca5a5;background:#fef2f2;padding:10px;border-radius:6px;margin-top:8px;font-size:12px">' +
        '<b>' + x.trackingId + '</b> • <span style="color:#b91c1c;font-weight:bold">' + x.status + '</span><br>' +
        '<b>Customer:</b> ' + x.customerName + '<br><b>Reason:</b> ' + (x.reason || "N/A") + imgHtml +
        '<div style="display:flex;gap:8px;margin-top:6px">' +
        '<button onclick="handleAdminRet(\'' + x.trackingId + '\',\'Return Approved\')" style="flex:1;background:#16a34a;color:#fff;border:none;padding:6px;border-radius:4px;font-weight:bold">✅ Approve</button>' +
        '<button onclick="handleAdminRet(\'' + x.trackingId + '\',\'Return Rejected\')" style="flex:1;background:#dc2626;color:#fff;border:none;padding:6px;border-radius:4px;font-weight:bold">❌ Reject</button>' +
        '</div></div>';
    }).join("") : '<p style="color:#666;font-size:12px;margin-top:6px">Abhi koi Return/Replacement request nahi hai.</p>';

    var d = document.createElement("div");
    d.id = "adminRetBox";
    d.className = "box no-print";
    d.style.border = "2px solid #dc2626";
    d.innerHTML = '<h3 style="color:#b91c1c">↩️ Return & Replacement Requests (' + reqs.length + ')</h3>' + html;
    m.insertBefore(d, m.firstChild);
  }
}, 500);
