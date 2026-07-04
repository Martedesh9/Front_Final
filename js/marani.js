const detail = document.getElementById("detail");

const params = new URLSearchParams(window.location.search);
const wineryId = Number(params.get("id"));

const loadWinery = async () => {
  try {
    const wineries = await fetchAllWineries();
    const winery = wineries.find((w) => w.id === wineryId);

    if (!winery) {
      detail.innerHTML =
        "<p class='loading'>მარანი ვერ მოიძებნა. <a href='products.html'>ყველა მარანი</a></p>";
      return;
    }

    showWinery(winery);
  } catch (error) {
    detail.innerHTML = "<p class='loading'>მონაცემები ვერ ჩაიტვირთა.</p>";
  }
};

const showWinery = (winery) => {
  const { id, image, name, region, location, description, founded, hectares, wines } = winery;
  const mainPicture = image
    ? `<img class="detail-main" src="${image}" alt="${name}" />`
    : `<div class="detail-main no-image">🍷</div>`;

  const winesHtml = wines
    .map(
      (wine, index) => `
      <article class="wine-card">
        ${wine.image ? `<img src="${wine.image}" alt="${wine.name}" />` : `<div class="wine-img no-image">🍷</div>`}
        <div class="wine-info">
          <h3>${wine.name}</h3>
          <p>${wine.type}</p>
        </div>
        <p class="wine-price">₾${wine.price}</p>
        ${isLoggedIn() ? `<button class="wine-add" data-index="${index}">+</button>` : ""}
      </article>`
    )
    .join("");

  const bookButton = isLoggedIn()
    ? `<a href="visit.html?id=${id}" class="btn">ვიზიტის დაჯავშნა</a>`
    : `<a href="auth.html" class="btn">შესვლა ჯავშნისთვის</a>`;

  const heart = isFavorite(id) ? "♥" : "♡";

  detail.innerHTML = `
    <a href="products.html" class="back-link">← ყველა მეღვინე</a>
    <section class="detail-top">
      <div class="card-img">
        ${mainPicture}
        <button class="fav-btn ${isFavorite(id) ? "active" : ""}" id="favBtn">${heart}</button>
      </div>
      <div class="detail-info">
        <span class="badge">${region} · ${location}</span>
        <h1>${name}</h1>
        <p>${description}</p>
        <div class="stats">
          <div class="stat"><span class="stat-num">${founded}</span>დაარსდა</div>
          <div class="stat"><span class="stat-num">${wines.length}</span>ღვინო</div>
          <div class="stat"><span class="stat-num">${hectares}ჰა</span>ვენახი</div>
        </div>
        ${bookButton}
      </div>
    </section>
    <section class="wines-section">
      <h2 class="section-title left">ჩვენი ღვინოები</h2>
      <div class="wines">${winesHtml}</div>
    </section>`;

  const favBtn = document.getElementById("favBtn");
  favBtn.addEventListener("click", () => {
    toggleFavorite(id);
    favBtn.textContent = isFavorite(id) ? "♥" : "♡";
    favBtn.classList.toggle("active");
  });

  document.querySelectorAll(".wine-add").forEach((btn) => {
    btn.addEventListener("click", () => {
      const wine = wines[Number(btn.dataset.index)];
      addToCart({ name: wine.name, price: wine.price, image: wine.image, wineryName: name });
      btn.textContent = "✓";
      setTimeout(() => (btn.textContent = "+"), 1000);
    });
  });
};

loadWinery();
