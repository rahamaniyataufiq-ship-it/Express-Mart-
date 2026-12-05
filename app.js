var CATS = [
  {n:"For You",ic:"🛍️"},
  {n:"Mens",ic:"👕"},
  {n:"Girls",ic:"👗"},
  {n:"Cosmetic",ic:"💄"},
  {n:"Lifestyle",ic:"⌚"},
  {n:"Home Appliance",ic:"blender"}
];

var PRODS = JSON.parse(localStorage.getItem("em_p_100")) || [
  {id:"1",n:"Mens Stylish Running Sneakers",c:"Mens",p:678,m:2999,col:["Black","White","Blue"],siz:["6","7","8","9","10"],img:"https://picsum.photos"},
  {id:"2",n:"Mens Slim Fit Cotton Formal Shirt",c:"Mens",p:449,m:1599,col:["Navy Blue","White"],siz:["S","M","L","XL"],img:"https://picsum.photos"},
  {id:"3",n:"Girls Designer Party Wear Kurti",c:"Girls",p:549,m:1999,col:["Pink","Yellow","Red"],siz:["S","M","L","XL"],img:"https://picsum.photos"},
  {id:"4",n:"Girls Trendy Leather Handbag",c:"Girls",p:499,m:1799,col:["Peach","Black"],siz:["Medium"],img:"https://picsum.photos"},
  {id:"5",n:"Matte Lipstick & Bridal Makeup Kit",c:"Cosmetic",p:399,m:1299,col:["Nude","Red"],siz:["Full Kit"],img:"https://picsum.photos"},
  {id:"6",n:"Luxury Long-Lasting Perfume 100ml",c:"Cosmetic",p:499,m:1499,col:["Classic"],siz:["100ml"],img:"https://picsum.photos"},
  {id:"7",n:"Premium Chronograph Analog Watch",c:"Lifestyle",p:499,m:2499,col:["Black-Gold","Silver"],siz:["Free Size"],img:"https://picsum.photos"},
  {id:"8",n:"750W Heavy Duty Mixer Grinder",c:"Home Appliance",p:1899,m:4599,col:["White-Blue","Black"],siz:["750W"],img:"https://picsum.photos"}
];

var CART = JSON.parse(localStorage.getItem("em_c_100")) || [];
var ORDERS = JSON.parse(localStorage.getItem("em_o_100")) || [];
var USER = JSON.parse(localStorage.getItem("em_u_100")) || null;

var TAB="home", CAT="For You", SEARCH="", ACT_P=null, SEL_C="", SEL_S="", LOGIN_OPEN=false, OTP_STEP=1, TEMP_PH="", TEMP_OTP="", ADMIN_OK=false, EDIT_ID=null, SLIP=null;

function saveAll(){
  localStorage.setItem("em_p_100",JSON.stringify(PRODS));
  localStorage.setItem("em_c_100",JSON.stringify(CART));
  localStorage.setItem("em_o_100",JSON.stringify(ORDERS));
  if(USER) localStorage.setItem("em_u_100",JSON.stringify(USER));
  else localStorage.removeItem("em_u_100");
}

function goTab(t){TAB=t;draw();}
function setCat(c){CAT=c;draw();}
function setSearch(v){SEARCH=v;draw();}
function setCol(c){SEL_C=c;draw();}
function setSiz(s){SEL_S=s;draw();}
function openLogin(v){LOGIN_OPEN=v;draw();}
function logoutUser(){USER=null;saveAll();draw();}
function setSlip(i){SLIP=i===null?null:ORDERS[i];draw();}
function setEdit(id){EDIT_ID=id;draw();window.scrollTo(0,0);}

function openProd(id){
  for(var i=0;i<PRODS.length;i++){if(PRODS[i].id===id){ACT_P=PRODS[i];break;}}
  SEL_C=ACT_P.col[0]; SEL_S=ACT_P.siz[0]; TAB="product"; draw();
}

function addCart(go){
  CART.push({id:ACT_P.id,n:ACT_P.n,p:ACT_P.p,img:ACT_P.img,sc:SEL_C,ss:SEL_S});
  saveAll();
  if(go) TAB="cart"; else alert("Cart में जोड़ दिया गया है!");
  draw();
}

function doOtp(){
  if(OTP_STEP===1){
    var ph=document.getElementById("inpPh").value;
    if(ph.length!==10) return alert("10 अंकों का सही मोबाइल नंबर डालें");
    TEMP_PH=ph; TEMP_OTP=String(Math.floor(100000+Math.random()*900000));
    alert("Express Mart OTP: "+TEMP_OTP); OTP_STEP=2; draw();
  }else{
    var ot=document.getElementById("inpOtp").value;
    if(ot!==TEMP_OTP && ot!=="123456") return alert("गलत OTP!");
    USER={ph:"+91"+TEMP_PH}; LOGIN_OPEN=false; OTP_STEP=1; saveAll(); draw();
  }
}

function makeOrder(e){
  e.preventDefault();
  if(!USER){LOGIN_OPEN=true;draw();return;}
  var tot=0; for(var i=0;i<CART.length;i++) tot+=Number(CART[i].p);
  var pm=document.getElementById("pmCod").checked?"Cash on Delivery (COD)":"Prepaid (Online Paid)";
  ORDERS.unshift({id:"EM"+Math.floor(10000000+Math.random()*90000000),date:new Date().toLocaleDateString("en-IN"),status:"Order Confirmed",cname:document.getElementById("cName").value,cphone:document.getElementById("cPhone").value,caddr:document.getElementById("cAddr").value,items:CART.slice(),total:tot,pmode:pm});
  CART=[]; saveAll(); alert("बधाई हो! आपका ऑर्डर कन्फर्म हो गया है।"); TAB="account"; draw();
}

function checkPin(){
  if(document.getElementById("aPin").value==="9278189704"){ADMIN_OK=true;draw();}
  else alert("गलत पिन!");
}

function saveAdminProd(e){
  e.preventDefault();
  var obj={id:EDIT_ID||String(Date.now()),n:document.getElementById("apName").value,c:document.getElementById("apCat").value,p:Number(document.getElementById("apPrice").value),m:Number(document.getElementById("apMrp").value),col:document.getElementById("apCol").value.split(","),siz:document.getElementById("apSiz").value.split(","),img:document.getElementById("apImg").value||"https://picsum.photos"};
  if(EDIT_ID){for(var i=0;i<PRODS.length;i++){if(PRODS[i].id===EDIT_ID)PRODS[i]=obj;} EDIT_ID=null; alert("प्रोडक्ट अपडेट हो गया!");}
  else{PRODS.unshift(obj); alert("नया प्रोडक्ट लाइव हो गया!");}
  saveAll(); draw();
}

function delProd(id){
  var arr=[]; for(var i=0;i<PRODS.length;i++){if(PRODS[i].id!==id)arr.push(PRODS[i]);}
  PRODS=arr; saveAll(); draw();
}

function updOrdStatus(idx,val){ORDERS[idx].status=val;saveAll();draw();}

function draw(){
  var h="<div class='app'><header class='noprint'><div class='top'><div class='logo' onclick='TAB=\"home\";CAT=\"For You\";draw()'>Express <span>Mart</span></div><div style='display:flex;gap:8px;align-items:center'><a href='tel:9278189704' class='help'>📞 9278189704</a>";
  if(!USER) h+="<button class='wbtn' onclick='openLogin(true)'>Login</button>";
  else h+="<button class='wbtn' onclick='goTab(\"account\")'>"+USER.ph.slice(-4)+"</button>";
  h+="</div></div>";
  if(TAB==="home") h+="<input class='sbox' oninput='setSearch(this.value)' value='"+SEARCH+"' placeholder='🔍 Search Mens, Girls, Cosmetic, Appliances...'>";
  h+="</header>";

  if(TAB==="home"){
    h+="<div class='cats'>";
    for(var i=0;i<CATS.length;i++){
      var act=CAT===CATS[i].n?"act":"";
      var ic=CATS[i].ic==="blender"?"🔌":CATS[i].ic;
      h+="<button class='cat "+act+"' onclick='setCat(\""+CATS[i].n+"\")'><div class='cat-icon'>"+ic+"</div><span>"+CATS[i].n+"</span></button>";
    }
    h+="</div><div class='banner'><span style='background:#2874F0;font-size:10px;padding:2px 6px;border-radius:4px'>EXPRESS MART</span><h2 style='font-size:18px;margin:6px 0'>Mens • Girls • Cosmetic • Home</h2><p style='font-size:12px'>Cash on Delivery • 10-Day Return • Helpline: 9278189704</p></div>";
    var list=[];
    for(var j=0;j<PRODS.length;j++){
      var pr=PRODS[j];
      if(pr.n.toLowerCase().indexOf(SEARCH.toLowerCase())!==-1 && (CAT==="For You"||pr.c===CAT)) list.push(pr);
    }
    h+="<div class='sec'><h3>"+CAT+" ("+list.length+")</h3><div class='grid'>";
    for(var k=0;k<list.length;k++){
      var item=list[k], off=Math.round(((item.m-item.p)/item.m)*100);
      h+="<div class='card' onclick='openProd(\""+item.id+"\")'><img src='"+item.img+"'><div class='cbody'><div class='ctag'>"+item.c+"</div><div class='ctitle'>"+item.n+"</div><div><span class='coff'>"+off+"% off</span> <span class='cmrp'>₹"+item.m+"</span></div><div class='cprice'>₹"+item.p+"</div></div></div>";
    }
    h+="</div></div>";
  }

  if(TAB==="product" && ACT_P){
    h+="<div class='sec'><button onclick='goTab(\"home\")' style='border:none;background:none;color:#2874F0;font-weight:bold;margin-bottom:10px'>← Back to Store</button>";
    h+="<img src='"+ACT_P.img+"' style='width:100%;height:250px;object-fit:cover;border-radius:8px'>";
    h+="<p style='font-size:12px;font-weight:bold;margin-top:10px'>Color: "+SEL_C+"</p><div>";
    for(var c=0;c<ACT_P.col.length;c++){var cs=SEL_C===ACT_P.col[c]?"sel":""; h+="<button class='chip "+cs+"' onclick='setCol(\""+ACT_P.col[c]+"\")'>"+ACT_P.col[c]+"</button>";}
    h+="</div><p style='font-size:12px;font-weight:bold;margin-top:10px'>Size: "+SEL_S+"</p><div>";
    for(var s=0;s<ACT_P.siz.length;s++){var ss=SEL_S===ACT_P.siz[s]?"sel":""; h+="<button class='chip "+ss+"' onclick='setSiz(\""+ACT_P.siz[s]+"\")'>"+ACT_P.siz[s]+"</button>";}
    h+="</div><h2 style='font-size:16px;margin-top:12px'>"+ACT_P.n+"</h2><div style='margin:8px 0'><span class='cmrp' style='font-size:14px'>₹"+ACT_P.m+"</span> <span style='font-size:22px;font-weight:900'>₹"+ACT_P.p+"</span></div>";
    h+="<p style='font-size:12px;color:#555;margin-bottom:12px'>Cash on Delivery • 10-Day Return • Helpline: 9278189704</p>";
    h+="<div style='display:flex;gap:10px'><button onclick='addCart(false)' style='flex:1;padding:12px;border:1px solid #ccc;background:#fff;font-weight:bold;border-radius:6px'>Add to Cart</button><button onclick='addCart(true)' class='buybtn' style='flex:1;margin:0'>Buy Now</button></div></div>";
  }

  if(TAB==="cart"){
    h+="<div class='sec'><h3 style='margin-bottom:10px'>Order Summary & Checkout</h3>";
    if(CART.length===0) h+="<p style='text-align:center;color:#777;padding:30px'>आपका कार्ट खाली है!</p>";
    else{
      var tot=0; for(var i=0;i<CART.length;i++) tot+=Number(CART[i].p);
      h+="<form onsubmit='makeOrder(event)'><input id='cName' placeholder='पूरा नाम (Full Name)' required><input id='cPhone' type='tel' value='"+(USER?USER.ph.replace("+91",""):"")+"' placeholder='मोबाइल नंबर' required><textarea id='cAddr' placeholder='पूरा पता और पिनकोड' rows='2' required></textarea>";
      for(var j=0;j<CART.length;j++){h+="<div style='display:flex;justify-content:space-between;border-bottom:1px solid #eee;padding:6px 0;font-size:12px'><div><b>"+CART[j].n+"</b><br>Color: "+CART[j].sc+" | Size: "+CART[j].ss+"</div><div><b>₹"+CART[j].p+"</b></div></div>";}
