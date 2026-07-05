document.addEventListener("DOMContentLoaded", () => {
  // --- STATE MANAGEMENT ---
  let state = {
    cart: JSON.parse(localStorage.getItem("stardust_cart")) || [],
    activeCategory: "all",
    searchQuery: "",
    sortBy: "featured",
    theme: localStorage.getItem("stardust_theme") || "light",
  };

  // --- DOM SELECTORS ---
  const body = document.body;
  const html = document.documentElement;
  const booksGrid = document.getElementById("books-grid");
  const searchInput = document.getElementById("search-input");
  const categoryChipsContainer = document.getElementById("category-chips");
  const sortSelect = document.getElementById("sort-select");
  const themeToggleBtn = document.getElementById("theme-toggle");

  // Cart elements
  const cartTrigger = document.getElementById("cart-trigger");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartDrawerOverlay = document.getElementById("cart-drawer-overlay");
  const cartCloseBtn = document.getElementById("cart-close");
  const cartItemsList = document.getElementById("cart-items-list");
  const cartCountBadge = document.getElementById("cart-count");
  const cartQtyTotal = document.getElementById("cart-qty-total");
  const cartSubtotalVal = document.getElementById("cart-subtotal-val");
  const checkoutTriggerBtn = document.getElementById("checkout-trigger-btn");

  // Quick view Modal elements
  const quickviewModal = document.getElementById("quickview-modal");
  const modalClose = document.getElementById("modal-close");
  const modalContent = document.getElementById("modal-content");

  // Checkout Modal elements
  const checkoutModal = document.getElementById("checkout-modal");
  const checkoutClose = document.getElementById("checkout-close");
  const paymentForm = document.getElementById("payment-form");
  const checkoutFormView = document.getElementById("checkout-form-view");
  const checkoutSuccessView = document.getElementById("checkout-success-view");
  const checkoutTotalVal = document.getElementById("checkout-total-val");
  const successOrderId = document.getElementById("success-order-id");
  const successCloseBtn = document.getElementById("success-close-btn");

  // Inputs for formatting
  const cardInput = document.getElementById("checkout-card");
  const expiryInput = document.getElementById("checkout-expiry");
  const cvvInput = document.getElementById("checkout-cvv");

  // Toast Container
  const toastContainer = document.getElementById("toast-container");

  // --- INITIALIZATION ---
  function init() {
    initTheme();
    renderCatalog();
    renderCart();
    setupEventListeners();
  }

  // --- THEME HANDLING ---
  function initTheme() {
    html.setAttribute("data-theme", state.theme);
  }

  function toggleTheme() {
    state.theme = state.theme === "light" ? "dark" : "light";
    html.setAttribute("data-theme", state.theme);
    localStorage.setItem("stardust_theme", state.theme);
    showToast(`Switched to ${state.theme} mode!`, "info");
  }

  // --- TOAST NOTIFICATIONS ---
  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    let iconSvg = "";
    if (type === "success") {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    } else if (type === "info") {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
    } else {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
    }

    toast.innerHTML = `${iconSvg} <span>${message}</span>`;
    toastContainer.appendChild(toast);

    // Remove toast from DOM after animation completes (3 seconds total)
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  // --- DYNAMIC RENDERING FOR BOOKS CATALOG ---
  function getCoverHTML(book) {
    return `
            <div class="book-cover-container">
                <div class="book-cover-gradient" style="background: ${book.coverGradient}">
                    <div class="book-tag">${book.category}</div>
                    <div class="book-cover-title">${book.title}</div>
                    <!-- Aesthetic abstract shape -->
                    <svg style="position: absolute; right: 10px; bottom: 10px; width: 60px; height: 60px; opacity: 0.15;" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#fff" stroke-width="4"/>
                        <circle cx="50" cy="50" r="20" fill="#fff"/>
                    </svg>
                    <div class="book-cover-author">${book.author}</div>
                </div>
            </div>
        `;
  }

  function renderCatalog() {
    booksGrid.innerHTML = "";

    // Filter books
    let filteredBooks = window.BOOKS.filter((book) => {
      const matchesCategory =
        state.activeCategory === "all" ||
        book.category === state.activeCategory;
      const matchesSearch =
        book.title.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(state.searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    // Sort books
    if (state.sortBy === "price-low") {
      filteredBooks.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === "price-high") {
      filteredBooks.sort((a, b) => b.price - a.price);
    } else if (state.sortBy === "rating") {
      filteredBooks.sort((a, b) => b.rating - a.rating);
    } else {
      // Default Sort: Featured (boolean) first, then by ID
      filteredBooks.sort((a, b) => {
        if (a.featured === b.featured) return a.id - b.id;
        return a.featured ? -1 : 1;
      });
    }

    // Handle empty state
    if (filteredBooks.length === 0) {
      booksGrid.innerHTML = `
                <div class="empty-state">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                        <line x1="9" y1="9" x2="15" y2="15"></line>
                        <line x1="15" y1="9" x2="9" y2="15"></line>
                    </svg>
                    <h3>No Books Found</h3>
                    <p>We couldn't find any books matching your search filters.</p>
                </div>
            `;
      return;
    }

    // Generate Cards
    filteredBooks.forEach((book) => {
      const card = document.createElement("div");
      card.className = "book-card glass-panel";
      card.innerHTML = `
                ${getCoverHTML(book)}
                <div class="book-info">
                    <span class="book-category">${book.category}</span>
                    <h3 class="book-title">${book.title}</h3>
                    <span class="book-author">By ${book.author}</span>
                    <div class="book-rating">
                        <!-- Star Icon -->
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                        <span>${book.rating.toFixed(1)}</span>
                    </div>
                    <div class="book-footer">
                        <span class="book-price">$${book.price.toFixed(2)}</span>
                        <button class="add-to-cart-btn" data-id="${book.id}" aria-label="Add to cart">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                    </div>
                </div>
            `;

      // Card click triggers detailed Quick View
      card.addEventListener("click", (e) => {
        // Prevent quick view trigger if clicking add-to-cart button
        if (e.target.closest(".add-to-cart-btn")) return;
        openQuickView(book.id);
      });

      // Add to cart click event
      const addBtn = card.querySelector(".add-to-cart-btn");
      addBtn.addEventListener("click", () => {
        addCartItem(book.id);
      });

      booksGrid.appendChild(card);
    });
  }

  // --- SHOPPING CART LOGIC ---
  function renderCart() {
    cartItemsList.innerHTML = "";
    let totalQuantity = 0;
    let subtotal = 0.0;

    if (state.cart.length === 0) {
      cartItemsList.innerHTML = `
                <div class="cart-empty-state">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="9" cy="21" r="1"></circle>
                        <circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                    <p>Your shopping cart is empty</p>
                </div>
            `;
      checkoutTriggerBtn.disabled = true;
      checkoutTriggerBtn.style.opacity = "0.5";
      checkoutTriggerBtn.style.cursor = "not-allowed";
    } else {
      checkoutTriggerBtn.disabled = false;
      checkoutTriggerBtn.style.opacity = "1";
      checkoutTriggerBtn.style.cursor = "pointer";

      state.cart.forEach((cartItem) => {
        const book = window.BOOKS.find((b) => b.id === cartItem.bookId);
        if (!book) return;

        const itemPrice = book.price * cartItem.quantity;
        totalQuantity += cartItem.quantity;
        subtotal += itemPrice;

        const itemElement = document.createElement("div");
        itemElement.className = "cart-item";
        itemElement.innerHTML = `
                    <div class="cart-item-cover">
                        <div class="book-cover-gradient" style="background: ${book.coverGradient}; padding: 10px 6px;">
                            <div class="book-cover-title" style="font-size: 0.6rem; text-shadow: 0 1px 2px rgba(0,0,0,0.5);">${book.title}</div>
                        </div>
                    </div>
                    <div class="cart-item-details">
                        <div>
                            <h4 class="cart-item-title">${book.title}</h4>
                            <span class="cart-item-author">${book.author}</span>
                        </div>
                        <div class="cart-item-footer">
                            <div class="cart-item-qty">
                                <button class="qty-btn dec-btn" data-id="${book.id}">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                </button>
                                <span class="qty-val">${cartItem.quantity}</span>
                                <button class="qty-btn inc-btn" data-id="${book.id}">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                </button>
                            </div>
                            <span class="cart-item-price">$${itemPrice.toFixed(2)}</span>
                            <button class="cart-item-remove" data-id="${book.id}">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                        </div>
                    </div>
                `;

        // Add button click listeners inside cart drawer
        itemElement
          .querySelector(".dec-btn")
          .addEventListener("click", () => updateCartQty(book.id, -1));
        itemElement
          .querySelector(".inc-btn")
          .addEventListener("click", () => updateCartQty(book.id, 1));
        itemElement
          .querySelector(".cart-item-remove")
          .addEventListener("click", () => removeCartItem(book.id));

        cartItemsList.appendChild(itemElement);
      });
    }

    // Update badge counts and summary elements
    cartCountBadge.textContent = totalQuantity;
    cartQtyTotal.textContent = totalQuantity;
    cartSubtotalVal.textContent = `$${subtotal.toFixed(2)}`;
    checkoutTotalVal.textContent = `$${subtotal.toFixed(2)}`;

    // Hide/Show badge depending on quantity
    if (totalQuantity === 0) {
      cartCountBadge.style.display = "none";
    } else {
      cartCountBadge.style.display = "flex";
    }

    // Save cart state
    localStorage.setItem("stardust_cart", JSON.stringify(state.cart));
  }

  function addCartItem(bookId) {
    const existingItem = state.cart.find((item) => item.bookId === bookId);
    const book = window.BOOKS.find((b) => b.id === bookId);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      state.cart.push({ bookId, quantity: 1 });
    }

    renderCart();
    showToast(`"${book.title}" added to cart!`);
  }

  function updateCartQty(bookId, delta) {
    const item = state.cart.find((item) => item.bookId === bookId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      state.cart = state.cart.filter((item) => item.bookId !== bookId);
      const book = window.BOOKS.find((b) => b.id === bookId);
      showToast(`"${book.title}" removed from cart.`, "info");
    }
    renderCart();
  }

  function removeCartItem(bookId) {
    state.cart = state.cart.filter((item) => item.bookId !== bookId);
    const book = window.BOOKS.find((b) => b.id === bookId);
    showToast(`"${book.title}" removed from cart.`, "info");
    renderCart();
  }

  // --- QUICK VIEW MODAL LOGIC ---
  function openQuickView(bookId) {
    const book = window.BOOKS.find((b) => b.id === bookId);
    if (!book) return;

    modalContent.innerHTML = `
            <div class="modal-book-cover">
                ${getCoverHTML(book)}
            </div>
            <div class="modal-book-info">
                <span class="book-category">${book.category}</span>
                <h2>${book.title}</h2>
                <div class="author-name">By ${book.author}</div>
                <div class="book-rating">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                    <span>${book.rating.toFixed(1)} <span>/ 5.0</span></span>
                </div>
                <p class="book-description">${book.description}</p>
                
                <div class="book-metadata-list">
                    <div class="meta-item">
                        <span>Publisher</span>
                        <span>${book.publisher}</span>
                    </div>
                    <div class="meta-item">
                        <span>Published Year</span>
                        <span>${book.publishedYear}</span>
                    </div>
                    <div class="meta-item">
                        <span>Pages</span>
                        <span>${book.pages} pages</span>
                    </div>
                    <div class="meta-item">
                        <span>Category</span>
                        <span>${book.category}</span>
                    </div>
                </div>

                <div class="modal-actions">
                    <span class="modal-price">$${book.price.toFixed(2)}</span>
                    <button class="btn-primary modal-add-btn" id="modal-add-btn">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="9" cy="21" r="1"></circle>
                            <circle cx="20" cy="21" r="1"></circle>
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                        </svg>
                        <span>Add To Cart</span>
                    </button>
                </div>
            </div>
        `;

    // Add action button logic
    document.getElementById("modal-add-btn").addEventListener("click", () => {
      addCartItem(book.id);
      closeQuickView();
    });

    quickviewModal.classList.add("open");
    body.style.overflow = "hidden"; // Lock main scroll
  }

  function closeQuickView() {
    quickviewModal.classList.remove("open");
    body.style.overflow = "";
  }

  // --- CHECKOUT MODAL LOGIC ---
  function openCheckout() {
    checkoutFormView.style.display = "block";
    checkoutSuccessView.style.display = "none";

    // Hide cart drawer if it is open
    closeCartDrawer();

    checkoutModal.classList.add("open");
    body.style.overflow = "hidden";
  }

  function closeCheckout() {
    checkoutModal.classList.remove("open");
    body.style.overflow = "";
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();

    // Form field double check (validation is largely handled by browser pattern matching)
    const nameVal = document.getElementById("checkout-name").value.trim();
    const emailVal = document.getElementById("checkout-email").value.trim();
    const addressVal = document.getElementById("checkout-address").value.trim();
    const cardVal = cardInput.value.replace(/\s/g, "");

    if (!nameVal || !emailVal || !addressVal || cardVal.length < 16) {
      showToast("Please check your card details and address fields!", "error");
      return;
    }

    // Generate simulated Order ID
    const randomHex = () =>
      Math.floor((1 + Math.random()) * 0x10000)
        .toString(16)
        .substring(1)
        .toUpperCase();
    const orderId = `ST-${randomHex()}-${randomHex()}`;

    // Success Transition
    successOrderId.textContent = orderId;
    checkoutFormView.style.display = "none";
    checkoutSuccessView.style.display = "block";

    // Clear global cart state
    state.cart = [];
    renderCart();
    showToast("Payment Authorized successfully!", "success");
  }

  // --- CART DRAWER OVERLAY CONTROLS ---
  function openCartDrawer() {
    cartDrawer.classList.add("open");
    cartDrawerOverlay.classList.add("open");
    body.style.overflow = "hidden";
  }

  function closeCartDrawer() {
    cartDrawer.classList.remove("open");
    cartDrawerOverlay.classList.remove("open");
    body.style.overflow = "";
  }

  // --- EVENT LISTENERS ---
  function setupEventListeners() {
    // Sticky Header scroll trigger
    window.addEventListener("scroll", () => {
      const navbar = document.querySelector(".navbar");
      if (window.scrollY > 20) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    });

    // Theme Toggle
    themeToggleBtn.addEventListener("click", toggleTheme);

    // Search Input handler
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderCatalog();
    });

    // Category Selection
    categoryChipsContainer.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;

      // Remove active classes
      categoryChipsContainer
        .querySelectorAll(".chip")
        .forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");

      state.activeCategory = chip.dataset.category;
      renderCatalog();
    });

    // Sort Selector
    sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });

    // Cart Drawer buttons
    cartTrigger.addEventListener("click", openCartDrawer);
    cartCloseBtn.addEventListener("click", closeCartDrawer);
    cartDrawerOverlay.addEventListener("click", closeCartDrawer);

    // Modal general dismiss
    modalClose.addEventListener("click", closeQuickView);
    quickviewModal.addEventListener("click", (e) => {
      if (e.target === quickviewModal) closeQuickView();
    });

    checkoutClose.addEventListener("click", closeCheckout);
    checkoutModal.addEventListener("click", (e) => {
      if (e.target === checkoutModal) closeCheckout();
    });

    // Trigger Checkout Modal
    checkoutTriggerBtn.addEventListener("click", openCheckout);

    // Submit Checkout Form
    paymentForm.addEventListener("submit", handleCheckoutSubmit);
    successCloseBtn.addEventListener("click", () => {
      closeCheckout();
      paymentForm.reset();
    });

    // --- CHECKOUT FORM DYNAMIC FORMATTING ---

    // Format Card Number input: insert spaces every 4 characters
    cardInput.addEventListener("input", (e) => {
      let val = e.target.value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
      let formatted = "";
      for (let i = 0; i < val.length; i++) {
        if (i > 0 && i % 4 === 0) {
          formatted += " ";
        }
        formatted += val[i];
      }
      e.target.value = formatted;
    });

    // Format Expiry Date input: insert slash MM/YY
    expiryInput.addEventListener("input", (e) => {
      let val = e.target.value.replace(/\D/g, "");
      if (val.length >= 2) {
        e.target.value = val.substring(0, 2) + "/" + val.substring(2, 4);
      } else {
        e.target.value = val;
      }
    });

    // Force only digits in CVV
    cvvInput.addEventListener("input", (e) => {
      e.target.value = e.target.value.replace(/\D/g, "");
    });
  }

  // Initialize the application
  init();
});
