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
