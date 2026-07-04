const cartItems = document.getElementById("cartItems");

const showCart = () => {
  if (!isLoggedIn()) {
    cartItems.innerHTML = `
      <div class="notice">
        <h2>შესვლა საჭიროა</h2>
        <p>კალათის სანახავად ჯერ შედი ანგარიშში.</p>
        <a href="auth.html" class="btn">შესვლა</a>
      </div>`;
    return;
  }

  const cart = getCart();

  if (cart.length === 0) {
    cartItems.innerHTML =
      "<p class='loading'>კალათა ცარიელია. <a href='products.html'>ნახე მეღვინეები</a></p>";
    return;
  }

  cartItems.innerHTML = "";

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  cart.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <img src="${item.image}" alt="${item.name}" />
      <div class="item-info">
        <h3>${item.name}</h3>
        <p>${item.wineryName}</p>
      </div>
      <p class="price">₾${item.price}</p>
      <button class="remove-btn">წაშლა</button>`;

    div.querySelector(".remove-btn").addEventListener("click", () => removeItem(index));
    cartItems.appendChild(div);
  });

  const totalRow = document.createElement("p");
  totalRow.className = "cart-total";
  totalRow.innerHTML = `სულ: <strong>₾${total}</strong>`;
  cartItems.appendChild(totalRow);
};

const removeItem = (index) => {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  showCart();
};

showCart();
