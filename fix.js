function goWa(){
  var txt = document.querySelector(".box p").innerText;
  var lines = txt.split("\n");
  var tid = (lines[0]||"").replace("Tracking ID:","").trim();
  var item = (lines[1]||"").replace("Item:","").trim();
  var det = (lines[2]||"").replace("Details:","").trim();
  var custLine = (lines[3]||"").replace("Customer:","").trim();
  var name = custLine.split("(")[0].trim();
  var phone = (custLine.split("(")[1]||"").replace(")","").trim();
  var addr = (lines[4]||"").replace("Address:","").trim();
  var mode = document.getElementById("paySel") ? document.getElementById("paySel").value : "COD";
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  if(tid && !list.some(function(o){return o.trackingId===tid;})){
    list.unshift({trackingId:tid, item:item+" ("+det+")", customerName:name, phone:phone, address:addr, total:(item.match(/Rs\.?\s*(\d+)/i)||[0,"299"])[1], paymentMode:mode});
    localStorage.setItem("em_orders", JSON.stringify(list));
    localStorage.setItem("orders", JSON.stringify(list));
  }
  window.location.href = "whatsapp://send?phone=919278189704&text=" + encodeURIComponent(txt + "\nPayment: " + mode);
}
