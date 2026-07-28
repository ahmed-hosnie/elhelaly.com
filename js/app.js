// ==========================================================================
// أكاديمية الهلالي التجارية - المنطق البرمجي للمنيو المبوب
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  let searchQuery = '';
  let cart = JSON.parse(localStorage.getItem('hilali_cart')) || [];

  // DOM Elements
  const navTabsContainer = document.getElementById('navTabsContainer');
  const categorySections = document.getElementById('categorySections');
  const desktopSearchInput = document.getElementById('desktopSearchInput');
  const mobileSearchInput = document.getElementById('mobileSearchInput');

  // Cart Elements
  const cartToggleBtn = document.getElementById('cartToggleBtn');
  const cartCloseBtn = document.getElementById('cartCloseBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const cartBody = document.getElementById('cartBody');
  const cartCountBadge = document.getElementById('cartCountBadge');
  const cartTotalPrice = document.getElementById('cartTotalPrice');
  const sendWhatsappOrderBtn = document.getElementById('sendWhatsappOrderBtn');
  const custName = document.getElementById('custName');
  const custPhone = document.getElementById('custPhone');
  const custAddress = document.getElementById('custAddress');

  // Toast Element
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');

  // Categories Metadata
  const CATEGORIES_LIST = [
    { id: 'spices', name: '🌶️ أولاً: بهارات وتوابل', icon: 'fa-pepper-hot' },
    { id: 'herbs', name: '🌿 ثانياً: أعشاب ونباتات', icon: 'fa-leaf' },
    { id: 'dried', name: '🧂 ثالثاً: منتجات مجففة مطحونة وأطعمة', icon: 'fa-stroopwafel' },
    { id: 'flours', name: '🥣 رابعاً: دقيق ومنتجات غذائية', icon: 'fa-wheat-awn' },
    { id: 'honey', name: '🍯 خامساً: عسل ونحل وزيوت', icon: 'fa-jar' },
    { id: 'tahini', name: '🥜 سادساً: طحينة وزبدة سوداني', icon: 'fa-mortar-pestle' },
    { id: 'sweets', name: '🍫 سابعاً: صوصات، نوتيلا وحلويات', icon: 'fa-cookie-bite' },
    { id: 'dates', name: '🌴 ثامناً: منتجات تمر وعجوة', icon: 'fa-seedling' },
    { id: 'broth', name: '🥣 تاسعاً: مرقة طبيعية', icon: 'fa-bowl-food' }
  ];

  init();

  function init() {
    renderNavTabs();
    renderAllCategorySections();
    updateCartUI();
    setupSearchListeners();
    setupCartListeners();
  }

  // 1. Render Sticky Quick Nav Tabs
  function renderNavTabs() {
    navTabsContainer.innerHTML = CATEGORIES_LIST.map(cat => `
      <a href="#cat-${cat.id}" class="nav-tab-btn">
        <i class="fa-solid ${cat.icon}"></i>
        <span>${cat.name.split(':')[1] || cat.name}</span>
      </a>
    `).join('');
  }

  // 2. Render Every Category Separately in its Own Section (NO IMAGES)
  function renderAllCategorySections() {
    const q = searchQuery.trim().toLowerCase();

    let html = '';
    let totalItemsFound = 0;

    CATEGORIES_LIST.forEach(cat => {
      // Filter products for this specific category
      let categoryProducts = HILALI_PRODUCTS.filter(p => p.category === cat.id);

      // Search Query Filter
      if (q !== '') {
        categoryProducts = categoryProducts.filter(p => 
          p.name.toLowerCase().includes(q) || 
          p.desc.toLowerCase().includes(q)
        );
      }

      totalItemsFound += categoryProducts.length;

      // Only render category section if it has items matching
      if (categoryProducts.length > 0) {
        html += `
          <section class="category-section-block" id="cat-${cat.id}">
            <div class="category-section-header">
              <i class="fa-solid ${cat.icon}"></i>
              <h3>${cat.name}</h3>
              <span>${categoryProducts.length} منتج</span>
            </div>

            <div class="menu-items-grid">
              ${categoryProducts.map(p => `
                <div class="menu-item-card">
                  <div class="menu-item-header">
                    <h4 class="menu-item-title">${p.name}</h4>
                    <div class="menu-item-icon">
                      <i class="fa-solid ${p.icon}"></i>
                    </div>
                  </div>
                  
                  <p class="menu-item-desc">${p.desc}</p>

                  <div class="menu-item-footer">
                    <select class="weight-select-inline" id="weight-${p.id}">
                      ${p.weightOptions.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
                    </select>

                    <div class="menu-item-price">
                      ${p.unitPrice} <small>ج.م</small>
                    </div>

                    <button class="btn-add-item" onclick="addToCart('${p.id}')">
                      <i class="fa-solid fa-plus"></i> إضافة
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>
        `;
      }
    });

    if (totalItemsFound === 0) {
      categorySections.innerHTML = `
        <div style="text-align:center; padding: 60px 16px; background:#fff; border-radius:14px; border:1px dashed #ccc;">
          <i class="fa-solid fa-magnifying-glass-minus" style="font-size:3rem; color:#888; margin-bottom:12px;"></i>
          <h3 style="font-size:1.2rem; margin-bottom:6px;">لم نجد نتائج تطابق "${searchQuery}"</h3>
          <p style="color:#666; font-size:0.9rem;">تأكد من كتابة اسم البهار أو العشبة بشكل صحيح</p>
        </div>
      `;
    } else {
      categorySections.innerHTML = html;
    }
  }

  // 3. Search Listeners
  function setupSearchListeners() {
    desktopSearchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      mobileSearchInput.value = searchQuery;
      renderAllCategorySections();
    });

    mobileSearchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      desktopSearchInput.value = searchQuery;
      renderAllCategorySections();
    });
  }

  // 4. Cart Logic
  window.addToCart = function(productId) {
    const product = HILALI_PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const weightSelect = document.getElementById(`weight-${productId}`);
    const selectedWeight = weightSelect ? weightSelect.value : product.weightOptions[0];

    const existingIndex = cart.findIndex(item => item.id === productId && item.weight === selectedWeight);

    if (existingIndex > -1) {
      cart[existingIndex].qty += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.unitPrice,
        weight: selectedWeight,
        qty: 1
      });
    }

    saveCart();
    updateCartUI();
    showToast(`تمت إضافة ${product.name} (${selectedWeight}) للسلة 🛒`);
  };

  window.changeQty = function(index, delta) {
    if (cart[index]) {
      cart[index].qty += delta;
      if (cart[index].qty <= 0) {
        cart.splice(index, 1);
      }
      saveCart();
      updateCartUI();
    }
  };

  window.removeFromCart = function(index) {
    if (cart[index]) {
      cart.splice(index, 1);
      saveCart();
      updateCartUI();
    }
  };

  function saveCart() {
    localStorage.setItem('hilali_cart', JSON.stringify(cart));
  }

  function updateCartUI() {
    const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
    cartCountBadge.textContent = totalCount;

    const totalPrice = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    cartTotalPrice.textContent = `${totalPrice} ج.م`;

    if (cart.length === 0) {
      cartBody.innerHTML = `
        <div style="text-align:center; padding: 40px 16px; color: var(--text-muted);">
          <i class="fa-solid fa-basket-shopping" style="font-size:2.8rem; margin-bottom:12px; color:#ccc;"></i>
          <p style="font-size:0.95rem; font-weight:700;">سلة طلباتك فارغة</p>
          <p style="font-size:0.85rem;">تصفح أقسام المنيو وأضف المنتجات</p>
        </div>
      `;
    } else {
      cartBody.innerHTML = cart.map((item, idx) => `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <p>العبوة: ${item.weight} | ${item.price * item.qty} ج.م</p>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="changeQty(${idx}, -1)">-</button>
            <span style="font-weight:800; font-size:0.85rem;">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
            <button class="cart-item-remove" onclick="removeFromCart(${idx})" style="margin-right:6px; color:#e53935; background:none;">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
      `).join('');
    }
  }

  // 5. Drawer & WhatsApp Direct Order
  function setupCartListeners() {
    cartToggleBtn.addEventListener('click', () => {
      cartDrawer.classList.add('active');
      cartBackdrop.classList.add('active');
    });

    const closeCart = () => {
      cartDrawer.classList.remove('active');
      cartBackdrop.classList.remove('active');
    };

    cartCloseBtn.addEventListener('click', closeCart);
    cartBackdrop.addEventListener('click', closeCart);

    sendWhatsappOrderBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        alert('سلة الطلبات فارغة!');
        return;
      }

      const name = custName.value.trim() || 'غير محدد';
      const phone = custPhone.value.trim() || 'غير محدد';
      const address = custAddress.value.trim() || 'غير محدد';

      let orderText = `*طلب جديد من منيو أكاديمية الهلالي التجارية 🌿*\n`;
      orderText += `----------------------------------------\n`;

      cart.forEach((item, i) => {
        orderText += `${i + 1}. *${item.name}*\n   العبوة: ${item.weight} | العدد: ${item.qty} | السعر: ${item.price * item.qty} ج.م\n`;
      });

      const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
      orderText += `----------------------------------------\n`;
      orderText += `💰 *إجمالي الطلب:* ${total} ج.م\n\n`;
      orderText += `👤 *بيانات العميل:*\n`;
      orderText += `- *الاسم:* ${name}\n`;
      orderText += `- *الهاتف:* ${phone}\n`;
      orderText += `- *العنوان:* ${address}\n`;
      orderText += `----------------------------------------\n`;
      orderText += `💚 *أكاديمية الهلالي التجارية - جودة وطبيعة وثقة*`;

      const encodedMsg = encodeURIComponent(orderText);
      const whatsappUrl = `https://wa.me/201552539963?text=${encodedMsg}`;

      window.open(whatsappUrl, '_blank');
    });
  }

  function showToast(message) {
    toastMsg.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }
});
