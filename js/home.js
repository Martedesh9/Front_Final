const featuredGrid = document.getElementById("featuredGrid");

const loadFeatured = async () => {
  try {
    const response = await fetch(API_URL);
    const wineries = await response.json();
    const featured = wineries.slice(0, 3);

    featuredGrid.innerHTML = "";

    featured.forEach((winery) => {
      const { id, image, name, region, location, wines, priceFrom } = winery;
      const picture = image
        ? `<img src="${image}" alt="${name}" />`
        : `<div class="no-image">🍷</div>`;
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <div class="card-img">
          <a href="marani.html?id=${id}">${picture}</a>
        </div>
        <span class="badge">${region} · ${location}</span>
        <h3><a href="marani.html?id=${id}">${name}</a></h3>
        <p class="card-meta">${wines.length} ღვინო · ₾${priceFrom}-დან</p>`;
      featuredGrid.appendChild(card);
    });
  } catch (error) {
    featuredGrid.innerHTML = "<p class='loading'>მონაცემები ვერ ჩაიტვირთა.</p>";
  }
};

loadFeatured();
