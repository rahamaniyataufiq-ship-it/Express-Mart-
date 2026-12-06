function goWa(){
  var txt = document.querySelector(".box p").innerText;
  var lines = txt.split("\n");
  var tid = (lines[0]||"").replace("Tracking ID: ","").trim();
  var item = (lines[1]||"").replace("Item: ","").trim();
  var det = (lines[2]||"").replace("Details: ","").trim();
  var custLine = (lines[3]||"").replace("Customer: ","").trim();
  var name = custLine.split("(")[0].trim();
  var phone = (custLine.split("(")[1]||"").replace(")","").trim();
  var addr = (lines[4]||"").replace("Address: ","").trim();
  if(typeof saveOrderRecord === "function" && tid){
    saveOrderRecord(tid, item, det, name, phone, addr);
  }
  window.location.href = "whatsapp://send?phone=919278189704&text=" + encodeURIComponent(txt);
}
