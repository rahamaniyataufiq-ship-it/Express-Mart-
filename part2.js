function zoomImg(idx){
  var it=DATA[idx],arr=it.imgs||[it.img||DEF];
  var z=document.getElementById("zBox")||document.createElement("div");z.id="zBox";
  z.style.cssText="position:fixed;inset:0;background:#000;z-index:9999;display:flex;flex-direction:column;justify-content:space-between;padding:12px";
  document.body.appendChild(z);
  z.innerHTML="<button onclick=\"this.parentNode.style.display='none'\" style='align-self:flex-end;background:red;color:#fff;border:none;padding:7px 14px;border-radius:6px'>Close X</button><div style='flex:1;overflow:auto;display:flex;align-items:center;justify-content:center'><img src='"+arr[0]+"' onclick=\"this.style.width=this.style.width==='220%'?'100%':'220%'\" style='width:100%;max-width:none'></div><div style='color:#fff;text-align:center'>"+it.n+" (Tap photo to Zoom)</div>";
}
function showHome(){
  var s=(document.getElementById("q").value||"").toLowerCase();
  document.getElementById("cats").innerHTML=CATS.map(function(c){return"<button class='"+(CUR===c?"act":"")+"' onclick=\"CUR='"+c.replace("'","\\'")+"';showHome()\">"+c+"</button>";}).join("");
  var h="<div class='grid'>";
  for(var i=0;i<DATA.length;i++){
    var it=DATA[i],arr=it.imgs||[it.img||DEF];
    if(CUR!=="All"&&it.c!==CUR)continue;
    if(s&&it.n.toLowerCase().indexOf(s)===-1)continue;
    var th=arr.length>1?"<div style='display:flex;gap:4px;margin-top:4px'>"+arr.map(function(u){return"<img src='"+u+"' onclick=\"document.getElementById('mimg"+i+"').src='"+u+"'\" style='width:30px;height:30px;border-radius:4px;border:1px solid #2874f0'>"}).join("")+"</div>":"";
    h+="<div class='card'><div><img id='mimg"+i+"' src='"+arr[0]+"' onclick='zoomImg("+i+")' onerror=\"this.src='"+DEF+"'\">"+th+"<div style='font-size:10px;color:#2874f0;font-weight:bold;margin-top:4px'>"+it.c+"</div><div style='font-size:13px;font-weight:bold'>"+it.n+"</div><div style='font-size:14px;font-weight:bold'>Rs."+it.p+"</div><select id='c"+i+"'>"+it.col.split(",").map(function(x){return"<option>Color: "+x.trim()+"</option>";}).join("")+"</select><select id='s"+i+"'>"+it.siz.split(",").map(function(x){return"<option>Size: "+x.trim()+"</option>";}).join("")+"</select></div><button class='btn' onclick='buy("+i+")'>Order Now (COD)</button></div>";
  }
  document.getElementById("main").innerHTML=h+"</div>";
}
var CUR_MSG="";
function goWa(){
  window.top.location.href="https://whatsapp.com"+encodeURIComponent(CUR_MSG);
}
function buy(i){
  if(!USER){PIDX=i;openLogin();return;}
  var it=DATA[i],c=document.getElementById("c"+i).value,s=document.getElementById("s"+i).value,tid="EM-"+Math.floor(100000+Math.random()*900000);
  CUR_MSG="ORDER CONFIRMED\nTracking ID: "+tid+"\nName: "+USER.n+"\nMobile: "+USER.p+"\nAddress: "+USER.a+"\nProduct: "+it.n+" (Rs."+it.p+")\n"+c+" | "+s;
  document.getElementById("main").innerHTML="<div class='box' style='border:2px solid #2874f0'><h3 style='color:#2874f0'>Confirm Order</h3><p style='font-size:13px;margin:8px 0'><b>Tracking ID:</b> "+tid+"<br><b>Item:</b> "+it.n+" (Rs."+it.p+")<br><b>Details:</b> "+c+", "+s+"<br><b>Customer:</b> "+USER.n+" ("+USER.p+")<br><b>Address:</b> "+USER.a+"</p><button onclick='goWa()' style='width:100%;border:none;background:#25D366;color:#fff;padding:12px;border-radius:6px;font-weight:bold;margin-top:10px;font-size:14px'>Send Order on WhatsApp</button><button onclick='showHome()' style='width:100%;border:none;background:none;margin-top:10px;color:#666'>Cancel</button></div>";
}
function goWa(){
  var u = "https:" + "https://wa.me" + encodeURIComponent(CUR_MSG);
  var a = document.createElement("a");
  a.href = u;
  a.target = "_top";
  document.body.appendChild(a);
  a.click();
}
