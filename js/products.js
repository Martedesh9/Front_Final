const productsGrid = document.getElementById("productsGrid");
const filters = document.getElementById("filters");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const favOnly = document.getElementById("favOnly");

let allWineries = [];
let currentRegion = "all";

const loadWineries = async () => {
  try {
    allWineries = await fetchAllWineries();
    render();
  } catch (error) {
    productsGrid.innerHTML = "<p class='loading'>მონაცემები ვერ ჩაიტვირთა.</p>";
  }
};

const render = () => {
  let list = [...allWineries];

  if (currentRegion !== "all") {
    list = list.filter((w) => w.region === currentRegion);
  }

  const text = searchInput.value.toLowerCase().trim();
  if (text !== "") {
    list = list.filter((w) => w.name.toLowerCase().includes(text));
  }

  if (favOnly.checked) {
    list = list.filter((w) => isFavorite(w.id));
  }

  const sort = sortSelect.value;
  if (sort === "price-asc") {
    list.sort((a, b) => a.priceFrom - b.priceFrom);
  } else if (sort === "price-desc") {
    list.sort((a, b) => b.priceFrom - a.priceFrom);
  } else if (sort === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name, "ka"));
  }

  showWineries(list);
};

const showWineries = (wineries) => {
  productsGrid.innerHTML = "";

  if (wineries.length === 0) {
    productsGrid.innerHTML = "<p class='loading'>მარანი ვერ მოიძებნა.</p>";
    return;
  }

  wineries.forEach((winery) => {
    const { id, image, name, region, location, wines, priceFrom } = winery;
    const heart = isFavorite(id) ? "♥" : "♡";
    const activeClass = isFavorite(id) ? "active" : "";
    const picture = image
      ? `<img src="${image}" alt="${name}" />`
      : `<div class="no-image">🍷</div>`;

    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="card-img">
        <a href="marani.html?id=${id}">${picture}</a>
        <button class="fav-btn ${activeClass}">${heart}</button>
      </div>
      <span class="badge">${region} · ${location}</span>
      <h3><a href="marani.html?id=${id}">${name}</a></h3>
      <p class="card-meta">${wines.length} ღვინო · ₾${priceFrom}-დან</p>`;

    const favBtn = card.querySelector(".fav-btn");
    favBtn.addEventListener("click", () => {
      toggleFavorite(id);
      if (favOnly.checked) {
        render();
      } else {
        favBtn.textContent = isFavorite(id) ? "♥" : "♡";
        favBtn.classList.toggle("active");
      }
    });

    productsGrid.appendChild(card);
  });
};

filters.addEventListener("click", (event) => {
  if (!event.target.classList.contains("filter-btn")) return;
  filters.querySelectorAll(".filter-btn").forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");
  currentRegion = event.target.dataset.region;
  render();
});

searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);
favOnly.addEventListener("change", render);

loadWineries();
