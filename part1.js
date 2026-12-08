// Express Mart - Kauriram (273413) | Master Plan Step 1: part1.js (Clean & Fixed)
const STORE_CONFIG = {
  area: "Kauriram",
  pincode: "273413",
  whatsapp: "919278189704",
  supportPhone: "9278189704",
  upiId: "8858819704-1@okbizaxis",
  mc: "BCR2DN4T2CF6JM25",
  promoCode: "EXPRESS50",
  replacementPlanCost: 49
};

const NORMAL_CATEGORIES = [
  "All",
  "Men's Wear",
  "Women's Wear",
  "Men's Shoe & Slippers",
  "Women's Shoe & Slippers",
  "Sunglasses",
  "Cosmetics",
  "Bags",
  "Lifestyle",
  "Baby Care",
  "Mobile Accessories",
  "Boys & Girls Wear",
  "Kids Shoe & Slippers",
  "Kids Sunglasses",
  "Home Appliances"
];

let storeProducts = JSON.parse(localStorage.getItem("em_master_products")) || [
  { id: 1, section: "normal", category: "Men's Wear", name: "Men's कॉटन कैजुअल शर्ट", mrp: 899, price: 449, sizes: ["M", "L", "XL"], isElectronic: false, images: [], icon: "👕" },
  { id: 2, section: "normal", category: "Women's Wear", name: "Women's जयपुरी कुर्ती सेट", mrp: 1199, price: 599, sizes: ["S", "M", "L", "XL"], isElectronic: false, images: [], icon: "👗" },
  { id: 3, section: "normal", category: "Men's Shoe & Slippers", name: "Men's स्पोर्ट्स रनिंग शूज व स्लिपर्स", mrp: 1299, price: 649, sizes: ["6", "7", "8", "9"], isElectronic: false, images: [], icon: "👟" },
  { id: 4, section: "normal", category: "Women's Shoe & Slippers", name: "Women's स्टाइलिश सैंडल व स्लिपर्स", mrp: 999, price: 499, sizes: ["4", "5", "6", "7", "8"], isElectronic: false, images: [], icon: "👡" },
  { id: 5, section: "normal", category: "Sunglasses", name: "UV प्रोटेक्टेड एविएटर सनग्लासेस", mrp: 699, price: 299, sizes: [], isElectronic: false, images: [], icon: "🕶️" },
  { id: 6, section: "normal", category: "Cosmetics", name: "हर्बल फेस वॉश व कॉस्मेटिक किट", mrp: 450, price: 249, sizes: [], isElectronic: false, images: [], icon: "💄" },
  { id: 7, section: "normal", category: "Bags", name: "वाटरप्रूफ कॉलेज व ट्रैवल बैग", mrp: 999, price: 499, sizes: [], isElectronic: false, images: [], icon: "🎒" },
  { id: 8, section: "normal", category: "Lifestyle", name: "स्टेनलेस स्टील थर्मस बोतल सेट", mrp: 599, price: 299, sizes: [], isElectronic: false, images: [], icon: "🧴" },
  { id: 9, section: "normal", category: "Baby Care", name: "बेबी सॉफ्ट डायपर व केयर पैक", mrp: 499, price: 349, sizes: ["S", "M", "L"], isElectronic: false, images: [], icon: "👶" },
  { id: 10, section: "normal", category: "Mobile Accessories", name: "फास्ट चार्जर व डेटा केबल (Genuine)", mrp: 799, price: 349, sizes: [], isElectronic: true, images: [], icon: "🔌" },
  { id: 11, section: "normal", category: "Boys & Girls Wear", name: "Boys & Girls पार्टी वियर ड्रेस", mrp: 799, price: 399, sizes: ["2-4 Yrs", "5-7 Yrs", "8-10 Yrs"], isElectronic: false, images: [], icon: "🧒" },
  { id: 12, section: "normal", category: "Kids Shoe & Slippers", name: "किड्स लाइट वाले स्पोर्ट्स शूज", mrp: 699, price: 349, sizes: ["1", "2", "3", "4"], isElectronic: false, images: [], icon: "👟" },
  { id: 13, section: "normal", category: "Kids Sunglasses", name: "किड्स फ्लेक्सिबल सनग्लासेस", mrp: 399, price: 149, sizes: [], isElectronic: false, images: [], icon: "🕶️" },
  { id: 14, section: "normal", category: "Home Appliances", name: "इलेक्ट्रिक केतली (1.5 लीटर)", mrp: 1199, price: 699, sizes: [], isElectronic: true, images: [], icon: "⚡" },
  { id: 15, section: "grocery", category: "Grocery", name: "आशीर्वाद आटा 5kg", mrp: 260, price: 235, sizes: [], images: [], icon: "🌾" },
  { id: 16, section: "grocery", category: "Grocery", name: "फॉर्च्यून सरसों तेल 1L", mrp: 175, price: 145, sizes: [], images: [], icon: "🫗" },
  { id: 17, section: "grocery", category: "Grocery", name: "अरहर (तूर) दाल 1kg", mrp: 180, price: 160, sizes: [], images: [], icon: "🍲" }
];

let currentSection = "normal";
let currentSubCategory = "All";
let lockedZoomScale = 1.3;

// Locked Zoom Viewer + Download All 5 Photos (ज़ूम कभी नहीं हटेगा)
function openLockedZoomViewer(productId) {
  const allItems = JSON.parse(localStorage.getItem("em_master_products")) || storeProducts;
  const p = allItems.find(item => item.id === productId);
  if (!p || !p.images || p.images.length === 0) {
    return alert("इस सामान की असली फोटो अभी अपलोड नहीं है। Admin Panel से 5 फोटो अपलोड करें।");
  }

  lockedZoomScale = 1.3;
  let viewer = document.getElementById("em-locked-zoom");
  if (!viewer) {
    viewer = document.createElement("div");
    viewer.id = "em-locked-zoom";
    viewer.style.cssText = "position:fixed;inset:0;background:#000;z-index:1000000;display:flex;flex-direction:column;justify-content:space-between;";
    document.body.appendChild(viewer);
  }

  viewer.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;background:#111;color:#fff;">
      <span style="font-size:13px;font-weight:bold;">${p.name}</span>
      <div style="display:flex;gap:6px;">
        <button onclick="downloadAllProductPhotos(${p.id})" style="background:#0c831f;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-size:12px;font-weight:bold;">📥 5 फोटो डाउनलोड</button>
        <button onclick="changeLockedZoom(-0.4)" style="background:#ffd400;border:none;padding:6px 10px;border-radius:6px;font-weight:bold;">➖</button>
        <button onclick="changeLockedZoom(0.4)" style="background:#ffd400;border:none;padding:6px 10px;border-radius:6px;font-weight:bold;">➕</button>
        <button onclick="document.getElementById('em-locked-zoom').style.display='none'" style="background:#ef4444;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:bold;">✕</button>
      </div>
    </div>
    <div style="flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;touch-action:pan-x pan-y pinch-zoom;">
      <img id="em-zoom-img" src="${p.images[0]}" style="max-width:95%;max-height:75vh;transform:scale(${lockedZoomScale});transition:transform 0.2s;" />
    </div>
    <div style="display:flex;gap:8px;justify-content:center;padding:10px;background:#111;overflow-x:auto;">
      ${p.images.map(src => `<img src="${src}" onclick="switchZoomSlide('${src}')" style="width:52px;height:52px;object-fit:cover;border-radius:6px;border:2px solid #ffd400;cursor:pointer;" />`).join("")}
    </div>
  `;
  viewer.style.display = "flex";
}

function switchZoomSlide(src) {
  const img = document.getElementById("em-zoom-img");
  if (img) {
    img.src = src;
    img.style.transform = `scale(${lockedZoomScale})`;
  }
}

function changeLockedZoom(delta) {
  lockedZoomScale = Math.min(3.5, Math.max(1, lockedZoomScale + delta));
  const img = document.getElementById("em-zoom-img");
  if (img) img.style.transform = `scale(${lockedZoomScale})`;
}

function downloadAllProductPhotos(productId) {
  const allItems = JSON.parse(localStorage.getItem("em_master_products")) || storeProducts;
  const p = allItems.find(item => item.id === productId);
  if (!p || !p.images) return;
  p.images.slice(0, 5).forEach((dataUrl, index) => {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `ExpressMart_${p.name.replace(/\s+/g, "_")}_${index + 1}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
}
