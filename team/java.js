// ==== MENU ITEMS ====
const menuItems = [
  { id: 1, name: "Boondi Laddu(250g)", category: "sweets", price: 150, image:"boondi laddu.png", description: "Sweet boondi laddus" },
  { id: 2, name: "Rava Laddu(250g)", category: "sweets", price: 120, image:"ravva laddu.png", description: "Rava based laddus" },
  { id: 3, name: "Mothichur Laddu(250g)", category: "sweets", price: 200, image:"mothichu.png", description: "Classic mothichoor laddus" },
  { id: 4, name: "Sunnundalu(250g)", category: "sweets", price: 180, image:"sunnunda.png", description: "Sunnundalu delicacy" },
  { id: 5, name: "Avakai Pickle(250g)", category: "pickles", price: 190, image:"avakai.png", description: "Red mango avakai" },
  { id: 6, name: "Magai Avakai Pickle(250g)", category: "pickles", price: 230, image:"magai avakai.png", description: "Magai avakai" },
  { id: 7, name: "Gongura Pickle(250g)", category: "pickles", price: 800, image:"gongura.png", description: "Tangy gongura" },
  { id: 8, name: "Pandu Mirchi Pickle(250g)", category: "pickles", price: 200, image:"pandumirpa.png", description: "Spicy mirchi pickle" },
];

// ==== ELEMENTS ====
const menuGrid = document.getElementById("menuGrid");
const categoryButtons = document.querySelectorAll(".category-btn");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.querySelector(".cart-count");
const cartTotalEl = document.getElementById("cartTotal");

let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ==== RENDER MENU ====
function getCategoryIconHTML(cat) {
  const c = cat.toLowerCase();
  if (c === "sweets") return '<span class="cat-badge"><i class="fas fa-candy-cane"></i> Sweets</span>';
  if (c === "pickles") return '<span class="cat-badge"><i class="fas fa-jar"></i> Pickles</span>';
  return `<span class="cat-badge">${cat}</span>`;
}

function renderMenu(category = "all") {
  if (!menuGrid) return;
  menuGrid.innerHTML = "";
  const filter = category.toLowerCase();
  const filteredItems = filter === "all" ? menuItems : menuItems.filter(item => item.category.toLowerCase() === filter);
  filteredItems.forEach((item) => {
    const card = document.createElement("div");
    card.classList.add("menu-item");
    card.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <div class="menu-item-content">
        ${getCategoryIconHTML(item.category)}
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <div class="menu-item-footer">
          <span class="price">₹${item.price}</span>
          <button class="add-to-cart" onclick="addToCart(${item.id})">Add</button>
        </div>
      </div>
    `;
    menuGrid.appendChild(card);
  });
}

if (categoryButtons) {
  categoryButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelector(".category-btn.active").classList.remove("active");
      btn.classList.add("active");
      renderMenu(btn.dataset.category);
    });
  });
}

renderMenu();

// ==== CART ====
function toggleCart() {
  document.getElementById("cartSidebar").classList.toggle("open");
  renderCart();
}

function addToCart(id) {
  const item = menuItems.find(m => m.id === id);
  const exist = cart.find(c => c.id === id);
  if (exist) {
    exist.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  saveCart(); renderCart();
}

function updateQty(id, change) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += change;
  if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
  saveCart(); renderCart();
}

function saveCart(){ localStorage.setItem("cart", JSON.stringify(cart)); }

function renderCart() {
  if (!cartItemsEl) return;
  cartItemsEl.innerHTML = "";
  let total = 0;
  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p class="empty-cart">Your cart is empty</p>`;
  } else {
    cart.forEach(item => {
      total += item.price * item.qty;
      const el = document.createElement("div");
      el.classList.add("cart-item");
      el.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-info"><h4>${item.name}</h4><div>₹${item.price} × ${item.qty}</div></div>
        <div class="cart-item-controls">
          <button class="quantity-btn" onclick="updateQty(${item.id},-1)">-</button>
          <span>${item.qty}</span>
          <button class="quantity-btn" onclick="updateQty(${item.id},1)">+</button>
        </div>
      `;
      cartItemsEl.appendChild(el);
    });
  }
  cartCountEl.textContent = cart.reduce((a, b) => a + b.qty, 0);
  if (cartTotalEl) cartTotalEl.textContent = total;
}

// ==== CHECKOUT ====
function goToCheckout() {
  if (cart.length === 0) { alert("Your cart is empty!"); return; }
  document.getElementById("checkoutPage").style.display = "block";
  document.getElementById("cartSidebar").classList.remove("open");
  document.getElementById("checkoutPage").scrollIntoView({behavior:"smooth"});

  const cartList = document.getElementById("cartList");
  if (cartList) {
    cartList.innerHTML = "";
    let subtotal = 0;
    cart.forEach(item => {
      subtotal += item.price * item.qty;
      const div = document.createElement("div");
      div.style.marginBottom = "8px";
      div.innerHTML = `${item.name} × ${item.qty} = ₹${item.price * item.qty}`;
      cartList.appendChild(div);
    });
    const delivery = 0;
    const total = subtotal + delivery;
    document.getElementById("subtotal").textContent = `₹${subtotal}`;
    document.getElementById("delivery").textContent = `₹${delivery}`;
    document.getElementById("total").textContent = `₹${total}`;
    generateUPI(total);
  }
}

function backToShop() {
  document.getElementById("checkoutPage").style.display = "none";
  window.scrollTo({top:0, behavior:"smooth"});
}

function generateUPI(amount) {
  const upiId = "9392404467@ybl";
  const name = "VignaSai HomeFoods";
  const url = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`;
  const input = document.getElementById("upiLink");
  if (input) input.value = url;
  const qrContainer = document.getElementById("qrcode");
  if (qrContainer) {
    qrContainer.innerHTML = "";
    new QRCode(qrContainer, { text: url, width: 180, height: 180 });
  }
}

if (document.getElementById("copyLink")) {
  document.getElementById("copyLink").addEventListener("click", () => {
    const input = document.getElementById("upiLink");
    input.select();
    document.execCommand("copy");
    alert("UPI link copied!");
  });
}

if (document.getElementById("downloadQR")) {
  document.getElementById("downloadQR").addEventListener("click", () => {
    const canvas = document.querySelector("#qrcode canvas");
    const link = document.createElement("a");
    link.href = canvas.toDataURL();
    link.download = "upi_qr.png";
    link.click();
  });
}

if (document.getElementById("confirmBtn")) {
  document.getElementById("confirmBtn").addEventListener("click", () => {
    const name = document.getElementById("custName").value.trim();
    const phone = document.getElementById("custPhone").value.trim();
    const addr = document.getElementById("custAddr").value.trim();
    if (!name || !phone || !addr) {
      alert("Please fill all details!");
      return;
    }
    let orderText = "New Order from Vigna Sai Home Foods:%0a";
    orderText += `Name: ${name}%0aPhone: ${phone}%0aAddress: ${addr}%0a%0aItems:%0a`;
    cart.forEach(item => orderText += `${item.name} × ${item.qty} = ₹${item.price * item.qty}%0a`);
    const total = cart.reduce((a, b) => a + b.price * b.qty, 0);
    orderText += `%0aTotal: ₹${total}`;
    const whatsappNumber = "9392404467";
    window.open(`https://wa.me/${whatsappNumber}?text=${orderText}`, "_blank");
  });
}

// ==== Init ====
renderCart();
