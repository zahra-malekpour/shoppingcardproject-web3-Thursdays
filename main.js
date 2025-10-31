let productsData = [];
let shoppingCartItems = [];

document.addEventListener("DOMContentLoaded", () => {

  const productsContainer = document.getElementById("products");
  const basketUL = document.getElementById("shoppingBasket-items");
  const totalPriceEl = document.getElementById("total-price");
  const clearCartBtn = document.getElementById("clear-cart");


  function showCustomAlert(message) {
    const alertDiv = document.getElementById('customAlert');
    document.getElementById('customAlertMessage').textContent = message;
    alertDiv.style.display = 'flex';

    document.getElementById('customAlertClose').onclick = () => {
      alertDiv.style.display = 'none';
  };
}

  
  fetch("./data.json")
    .then(res => res.json())
    .then(data => {
      productsData = data;
      renderProducts();
      loadCartFromLocalStorage();
    })
    .catch(err => console.error("خطا در خواندن JSON:", err));

  
  function renderProducts() {
    productsContainer.innerHTML = "";
    productsData.forEach(product => {
      const productCardContainer = document.createElement("div");
      productCardContainer.className = "col-12 col-md-6 col-lg-4";
      productCardContainer.innerHTML = `
        <div class="card h-100">
          <img src="${product.image}" class="card-img-top" alt="${product.name}">
          <div class="card-body d-flex flex-column gap-1">
            <p class="card-title fw-bold text-truncate">${product.name}</p>
            <p>موجودی: <span>${product.stock}</span> عدد</p>
            <div class="d-flex justify-content-between mb-2">
              <div><span class="badge rounded-pill bg-danger">%${product.discount}</span></div>
              <div><span>${product.price.toLocaleString()}</span> <span>تومان</span></div>
            </div>
            <a href="#" class="btn btn-warning text-center fw-bold d-block mx-auto mt-auto btn-click"${product.stock <= 0 ? "disabled" : ""}>افزودن به سبد خرید</a>
          </div>
        </div>
      `;
      productsContainer.appendChild(productCardContainer);

      const addToCartButton = productCardContainer.querySelector(".btn-click");
      addToCartButton.addEventListener("click", (e) => {
        e.preventDefault();
        addToCart(product);
      });
    });
  }

  function addToCart(product) {
     if (product.stock <= 0) {
      showCustomAlert("موجودی این محصول تمام شده است!");
      return;
    }
    const existing = shoppingCartItems.find(i => i.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      shoppingCartItems.push({ ...product, quantity: 1 });
    }
    product.stock -= 1;
    saveCartToLocalStorage();
    renderProducts();
    renderShoppingBasketItems();
  }


  function renderShoppingBasketItems() {
    basketUL.innerHTML = "";
    let total = 0;

    shoppingCartItems.forEach((item, index) => {
      const li = document.createElement("li");
      const discountedPrice = item.price * (1 - item.discount / 100);
    li.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <div class="product-info">
        <span class="product-name">${item.name}</span>
        <small>موجودی: ${productsData.find(p => p.id === item.id)?.stock ?? 0} عدد</small>
        <small>تخفیف: ${item.discount}%</small>
      </div>
      <div class="price-box">
        <div class="original">${item.price.toLocaleString()} تومان</div>
        <div class="discounted">${(discountedPrice * item.quantity).toLocaleString()} تومان</div>
        <div class="d-flex justify-content-end align-items-center mt-1">
          <button class="quantity-btn">+</button>
          <span class="mx-1">${item.quantity}</span>
          <button class="quantity-btn">−</button>
        </div>
        <button class="remove-btn mt-1">حذف</button>
      </div>
    `;
      basketUL.appendChild(li);

      li.querySelector(".remove-btn").addEventListener("click", () => {
        const removedItem = shoppingCartItems.splice(index, 1)[0];
        const product = productsData.find(p => p.id === removedItem.id);
        product.stock += removedItem.quantity;
        saveCartToLocalStorage();
        renderProducts();
        renderShoppingBasketItems();
      });

      li.querySelectorAll(".quantity-btn")[0].addEventListener("click", () => {
        const product = productsData.find(p => p.id === item.id);

         if (product.stock <= 0) {
          showCustomAlert("موجودی تمام شده!");
          return;
        }

        item.quantity += 1;
        product.stock -= 1;
        saveCartToLocalStorage();
        renderProducts();
        renderShoppingBasketItems();
      });

      li.querySelectorAll(".quantity-btn")[1].addEventListener("click", () => {
        item.quantity -= 1;
        const product = productsData.find(p => p.id === item.id);
        product.stock += 1;
        if (item.quantity <= 0) {
          shoppingCartItems.splice(index, 1);
        }
        saveCartToLocalStorage();
        renderProducts();
        renderShoppingBasketItems();
      });

      total += discountedPrice * item.quantity;
    });

    totalPriceEl.textContent = total.toLocaleString();
  }

  clearCartBtn.addEventListener("click", () => {
    shoppingCartItems.forEach(item => {
      const product = productsData.find(p => p.id === item.id);
      product.stock += item.quantity;
    });
    shoppingCartItems = [];
    saveCartToLocalStorage();
    renderProducts();
    renderShoppingBasketItems();
  });

  function saveCartToLocalStorage() {
    localStorage.setItem("shoppingCart", JSON.stringify(shoppingCartItems));
    localStorage.setItem("productsStock", JSON.stringify(productsData.map(p => ({ id: p.id, stock: p.stock }))));
  }

  function loadCartFromLocalStorage() {
    const savedCart = JSON.parse(localStorage.getItem("shoppingCart"));
    const savedStock = JSON.parse(localStorage.getItem("productsStock"));

    if (savedStock) {
      savedStock.forEach(s => {
        const product = productsData.find(p => p.id === s.id);
        if (product) product.stock = s.stock;
      });
    }

    if (savedCart) {
      shoppingCartItems = savedCart;
      renderShoppingBasketItems();
    }
  }

});
