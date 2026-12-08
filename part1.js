// Express Mart - Kauriram (273413) | Master Plan Step 1: part1.js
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

// 1. Welcome Popup (welcome.png)
function initWelcomePopup() {
  if (sessionStorage.getItem("em_welcome_seen")) return;
  const popup = document.createElement("div");
  popup.id = "em-welcome-overlay";
  popup.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;";
  popup.innerHTML = `
    <div style="background:#fff;border-radius:16px;padding:20px;max-width:340px;width:100%;text-align:center;border:3px solid #ffd400;">
      <img src="welcome.png" alt="Express Mart Welcome" style="width:100%;max-height:240px;object-fit:cover;border-radius:10px;margin-bottom:14px;" onerror="this.style.display='none'" />
      <h3 style="color:#004aad;margin-bottom:6px;">Express Mart में स्वागत है!</h3>
      <p style="font-size:13px;color:#444;margin-bottom:14px;">कौड़ीराम (273413) — 100% Genuine सामान व First Order पर 1Kg चीनी ₹9 में (Code: <b>EXPRESS50</b>)</p>
      <button onclick="closeWelcomePopup()" style="background:#0c831f;color:#fff;border:none;padding:12px 22px;border-radius:8px;font-weight:bold;width:100%;font-size:15px;">खरीदारी शुरू करें 🛍️</button>
    </div>
  `;
  document.body.appendChild(popup);
}

function closeWelcomePopup() {
  sessionStorage.setItem("em_welcome_seen", "1");
  const el = document.getElementById("em-welcome-overlay");
  if (el) el.remove();
}

// 2. Top 2-Step Boxes (Normal Order vs Grocery)
function renderTwoStepBoxes() {
  const container = document.getElementById("two-step-boxes");
  if (!container) return;

  const isNormal = currentSection === "normal";
  container.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 14px 6px;">
      <div onclick="switchStoreSection('normal')" style="cursor:pointer;padding:12px;border-radius:12px;text-align:center;border:2px solid ${isNormal ? '#ffd400' : '#d1d5db'};background:${isNormal ? 'linear-gradient(135deg,#004aad,#002b6b)' : '#fff'};color:${isNormal ? '#fff' : '#1f2937'};box-shadow:0 3px 8px rgba(0,0,0,0.08);">
        <div style="font-size:22px;margin-bottom:4px;">🛍️</div>
        <div style="font-weight:800;font-size:14px;">Normal Order</div>
        <div style="font-size:10.5px;opacity:0.85;margin-top:2px;">Fashion, Shoes, Electronics</div>
      </div>
      <div onclick="switchStoreSection('grocery')" style="cursor:pointer;padding:12px;border-radius:12px;text-align:center;border:2px solid ${!isNormal ? '#ffd400' : '#d1d5db'};background:${!isNormal ? 'linear-gradient(135deg,#0c831f,#065f14)' : '#fff'};color:${!isNormal ? '#fff' : '#1f2937'};box-shadow:0 3px 8px rgba(0,0,0,0.08);">
        <div style="font-size:22px;margin-bottom:4px;">🛒</div>
        <div style="font-weight:800;font-size:14px;">Grocery Store</div>
        <div style="font-size:10.5px;opacity:0.85;margin-top:2px;">किराना + ₹9 चीनी ऑफर</div>
      </div>
    </div>
  `;
}

// 3. Switch Between Normal Order & Grocery
function switchStoreSection(section) {
  currentSection = section;
  currentSubCategory = "All";
  renderTwoStepBoxes();

  const subBar = document.getElementById("sub-cats-bar");
  const chiniBanner = document.getElementById("chini-offer-banner");
  if (subBar) subBar.style.display = section === "normal" ? "flex" : "none";
  if (chiniBanner) chiniBanner.style.display = section === "grocery" ? "flex" : "none";

  renderSubCategoryChips();
  renderStoreCatalog();
}

function renderSubCategoryChips() {
  const bar = document.getElementById("sub-cats-bar");
  if (!bar) return;
  bar.innerHTML = NORMAL_CATEGORIES.map(cat => `
    <button class="chip ${currentSubCategory === cat ? "active" : ""}" onclick="selectNormalCategory('${cat.replace(/'/g, "\\'")}')">${cat}</button>
  `).join("");
}

function selectNormalCategory(cat) {
  currentSubCategory = cat;
  renderSubCategoryChips();
  renderStoreCatalog();
}

// 4. Render Genuine Products + ₹49 6-Month Replacement Warranty
function renderStoreCatalog(searchQuery = "") {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  let list = storeProducts.filter(p => p.section === currentSection);
  if (currentSection === "normal" && currentSubCategory !== "All") {
    list = list.filter(p => p.category === currentSubCategory);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    list = storeProducts.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }

  grid.innerHTML = list.map(p => {
    const discount = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
    const isElec = p.isElectronic || p.category === "Mobile Accessories" || p.category === "Home Appliances";

    const sizeSelect = (p.sizes && p.sizes.length)
      ? `<select id="size-select-${p.id}" style="width:100%;padding:5px;margin-bottom:6px;border-radius:6px;border:1px solid #ccc;font-size:12px;">${p.sizes.map(s => `<option value="${s}">Size: ${s}</option>`).join("")}</select>`
      : "";

    const warrantyHtml = isElec
      ? `<div style="background:#fff7ed;border:1px solid #fdba74;color:#9a3412;font-size:10px;padding:6px;border-radius:6px;margin-bottom:6px;line-height:1.35;">
           🛡️ <b>6 महीने के अंदर हाथों-हाथ Replacement (केवल ₹${STORE_CONFIG.replacementPlanCost})</b><br/>
           • सामान टूटा-फूटा न हो।<br/>
           • Customer Care जाने की ज़रूरत नहीं—केवल <b>Invoice डाउनलोड</b> रखें और <a href="tel:${STORE_CONFIG.supportPhone}" style="color:#004aad;font-weight:bold;">${STORE_CONFIG.supportPhone}</a> पर कॉल करके क्लेम क्लियर करवाएं।
           <label style="display:flex;align-items:center;gap:4px;margin-top:5px;font-weight:bold;color:#0c831f;cursor:pointer;font-size:11px;">
             <input type="checkbox" id="rep-plan-${p.id}" /> + ₹${STORE_CONFIG.replacementPlanCost} Replacement जोड़ें
           </label>
         </div>`
      : "";

    const hasPhotos = p.images && p.images.length > 0;
    const mediaHtml = hasPhotos
