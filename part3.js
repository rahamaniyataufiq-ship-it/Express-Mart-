function askPin(){document.getElementById("main").innerHTML="<div class='box'><h3>Admin Panel</h3><input type='password' id='pinIn' placeholder='PIN'><button class='btn btn-blue' onclick=\"if(document.getElementById('pinIn').value==='9278189704')showAdmin();else alert('Wrong PIN')\">Open</button></div>";}
function pickImg(el){
  TMP_IMGS=[];var f=el.files,b=document.getElementById("prvBox");b.innerHTML="";
  for(var k=0;k<Math.min(f.length,5);k++){(function(x){var r=new FileReader();r.onload=function(e){var im=new Image();im.onload=function(){var cv=document.createElement("canvas");cv.width=700;cv.height=700;cv.getContext("2d").drawImage(im,0,0,700,700);var d=cv.toDataURL("image/jpeg",0.8);TMP_IMGS.push(d);b.innerHTML+="<img src='"+d+"' style='width:50px;height:50px;margin-right:4px'>";};im.src=e.target.result;};r.readAsDataURL(x);})(f[k]);}
}
function showAdmin(){
  TMP_IMGS=[];var h="<div class='box'><h3>Add Product (Max 5 Photos)</h3><input type='file' accept='image/*' multiple onchange='pickImg(this)'><div id='prvBox' style='display:flex;margin-top:5px'></div><input id='pn' placeholder='Name'><select id='pc'>"+CATS.slice(1).map(function(x){return"<option>"+x+"</option>";}).join("")+"</select><input id='pp' type='number' placeholder='Price'><input id='pcol' placeholder='Colors'><input id='psiz' placeholder='Sizes'><button class='btn' onclick='addProd()'>Publish</button></div><div class='box'><h3>Products ("+DATA.length+")</h3>";
  for(var i=0;i<DATA.length;i++)h+="<div style='display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee'><span>"+DATA[i].n+"</span><button class='btn-red' onclick='DATA.splice("+i+",1);localStorage.setItem(\"em_d7\",JSON.stringify(DATA));showAdmin()'>Del</button></div>";
  document.getElementById("main").innerHTML=h+"</div>";
}
function addProd(){
  var n=document.getElementById("pn").value,p=document.getElementById("pp").value;if(!n||!p)return alert("Name & Price dalein");
  DATA.unshift({n:n,c:document.getElementById("pc").value,p:p,col:document.getElementById("pcol").value||"Standard",siz:document.getElementById("psiz").value||"Free Size",imgs:TMP_IMGS.length?TMP_IMGS:[DEF]});
  localStorage.setItem("em_d7",JSON.stringify(DATA));alert("Added!");showHome();
}
sync();showHome();
