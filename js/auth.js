const authCard = document.getElementById("authCard");
const profileView = document.getElementById("profileView");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

// tab switching
loginTab.addEventListener("click", () => {
  loginTab.classList.add("active");
  registerTab.classList.remove("active");
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");
});

registerTab.addEventListener("click", () => {
  registerTab.classList.add("active");
  loginTab.classList.remove("active");
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
});

const showError = (input, id, message) => {
  input.classList.add("invalid");
  document.getElementById(id).textContent = message;
};

const clearError = (input, id) => {
  input.classList.remove("invalid");
  document.getElementById(id).textContent = "";
};

const validEmail = (value) => value.includes("@") && value.includes(".");

const login = (email, role) => {
  localStorage.setItem("user", email);
  localStorage.setItem("role", role);
  updateAuthUI();
  renderProfile();
};

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const email = document.getElementById("loginEmail");
  const password = document.getElementById("loginPassword");
  const role = document.getElementById("loginRole").value;

  let valid = true;

  if (!validEmail(email.value)) {
    showError(email, "loginEmailError", "შეიყვანეთ სწორი მეილი");
    valid = false;
  } else {
    clearError(email, "loginEmailError");
  }

  if (password.value.length < 6) {
    showError(password, "loginPasswordError", "პაროლი უნდა იყოს მინ. 6 სიმბოლო");
    valid = false;
  } else {
    clearError(password, "loginPasswordError");
  }

  if (valid) {
    login(email.value, role);
  }
});

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("regName");
  const email = document.getElementById("regEmail");
  const password = document.getElementById("regPassword");
  const role = document.getElementById("regRole").value;

  let valid = true;

  if (name.value.trim() === "") {
    showError(name, "regNameError", "შეიყვანეთ სახელი");
    valid = false;
  } else {
    clearError(name, "regNameError");
  }

  if (!validEmail(email.value)) {
    showError(email, "regEmailError", "შეიყვანეთ სწორი მეილი");
    valid = false;
  } else {
    clearError(email, "regEmailError");
  }

  if (password.value.length < 6) {
    showError(password, "regPasswordError", "პაროლი უნდა იყოს მინ. 6 სიმბოლო");
    valid = false;
  } else {
    clearError(password, "regPasswordError");
  }

  if (valid) {
    login(email.value, role);
  }
});

// profile view (when logged in)
const renderProfile = () => {
  authCard.classList.add("hidden");
  profileView.classList.remove("hidden");

  const email = localStorage.getItem("user");
  const name = email.split("@")[0];
  const role = getRole();

  document.getElementById("avatar").textContent = name.charAt(0).toUpperCase();
  document.getElementById("profileName").textContent = name;
  document.getElementById("profileEmail").textContent = email;
  document.getElementById("profileRole").textContent = role;

  const guestSections = document.getElementById("guestSections");
  const makerSections = document.getElementById("makerSections");

  if (role === "მეღვინე") {
    guestSections.classList.add("hidden");
    makerSections.classList.remove("hidden");
    setupMaker();
  } else {
    makerSections.classList.add("hidden");
    guestSections.classList.remove("hidden");
    renderGuest();
  }
};

const renderGuest = () => {
  const cart = getCart();
  document.getElementById("cartSummary").innerHTML =
    cart.length === 0
      ? "<p class='muted-text'>კალათა ცარიელია.</p>"
      : cart
          .map(
            (i) =>
              `<div class="summary-row"><span>${i.name} · ${i.wineryName}</span><span class="price">₾${i.price}</span></div>`
          )
          .join("");

  const bookings = getBookings();
  document.getElementById("bookingsSummary").innerHTML =
    bookings.length === 0
      ? "<p class='muted-text'>ვიზიტის ჯავშანი ჯერ არ გაქვს.</p>"
      : bookings
          .map(
            (b) =>
              `<div class="summary-row"><span>${b.wineryName} · ${b.date} · ${b.guests} პერსონა</span><span class="price">₾${b.total}</span></div>`
          )
          .join("");

  renderFavorites();
};

const renderFavorites = async () => {
  const favIds = getFavorites();
  const el = document.getElementById("favSummary");

  if (favIds.length === 0) {
    el.innerHTML = "<p class='muted-text'>ჯერ ფავორიტი მარანი არ გაქვს.</p>";
    return;
  }

  try {
    const wineries = await fetchAllWineries();
    const favs = wineries.filter((w) => favIds.includes(w.id));
    el.innerHTML = favs
      .map(
        (w) =>
          `<div class="summary-row"><a href="marani.html?id=${w.id}">${w.name}</a><span class="muted-text">${w.region}</span></div>`
      )
      .join("");
  } catch (error) {
    el.innerHTML = "<p class='muted-text'>ვერ ჩაიტვირთა.</p>";
  }
};

// winemaker: first create a marani, then add wines to it
const setupMaker = () => {
  const marani = getMyMarani();
  const createCard = document.getElementById("createMaraniCard");
  const dashboard = document.getElementById("maraniDashboard");

  if (!marani) {
    createCard.classList.remove("hidden");
    dashboard.classList.add("hidden");
    document.getElementById("createMaraniBtn").addEventListener("click", createMarani);
  } else {
    createCard.classList.add("hidden");
    dashboard.classList.remove("hidden");
    renderMaraniInfo(marani);
    renderMyWines();
    document.getElementById("addWineBtn").addEventListener("click", addWine);
  }
};

const createMarani = () => {
  const name = document.getElementById("mName");
  const msg = document.getElementById("maraniMsg");

  if (name.value.trim() === "") {
    msg.textContent = "შეავსე მარნის სახელი";
    return;
  }

  const photo = document.getElementById("mPhoto").value.trim();

  saveMyMarani({
    id: Date.now(),
    owner: localStorage.getItem("user"),
    name: name.value,
    region: document.getElementById("mRegion").value,
    location: document.getElementById("mLocation").value || "—",
    founded: document.getElementById("mFounded").value || "—",
    hectares: document.getElementById("mHectares").value || "—",
    visitPrice: Number(document.getElementById("mVisitPrice").value) || 100,
    description: document.getElementById("mDesc").value || "",
    image: photo,
    gallery: photo ? [photo] : [],
    wines: [],
    priceFrom: 0,
  });

  setupMaker();
};

const renderMaraniInfo = (marani) => {
  document.getElementById("maraniInfo").innerHTML = `
    <div class="summary-row">
      <strong>${marani.name}</strong>
      <a href="marani.html?id=${marani.id}">გვერდის ნახვა →</a>
    </div>
    <p class="muted-text">${marani.region} · ${marani.location} · დაარსდა ${marani.founded} · ${marani.hectares}ჰა</p>`;
};

// keep priceFrom in sync with the wine list
const recompute = (marani) => {
  marani.priceFrom = marani.wines.length ? Math.min(...marani.wines.map((w) => Number(w.price))) : 0;
};

const renderMyWines = () => {
  const marani = getMyMarani();
  const wines = marani ? marani.wines : [];
  const el = document.getElementById("myWines");

  el.innerHTML =
    wines.length === 0
      ? "<p class='muted-text'>ჯერ ღვინო არ დაგიმატებია.</p>"
      : wines
          .map(
            (w, index) =>
              `<div class="summary-row">
                 <span>${w.name} · ${w.type || ""}</span>
                 <span><span class="price">₾${w.price}</span>
                 <button class="link-btn" data-index="${index}">წაშლა</button></span>
               </div>`
          )
          .join("");

  el.querySelectorAll(".link-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const marani = getMyMarani();
      marani.wines.splice(Number(btn.dataset.index), 1);
      recompute(marani);
      saveMyMarani(marani);
      renderMyWines();
    });
  });
};

const addWine = () => {
  const marani = getMyMarani();
  const name = document.getElementById("wName");
  const price = document.getElementById("wPrice");
  const saved = document.getElementById("winesSaved");

  if (name.value.trim() === "" || price.value.trim() === "") {
    saved.textContent = "შეავსე მინიმუმ დასახელება და ფასი";
    return;
  }

  const photo = document.getElementById("wPhoto").value.trim();
  marani.wines.push({
    name: name.value,
    type: document.getElementById("wType").value,
    price: Number(price.value) || 0,
    image: photo,
  });
  recompute(marani);
  saveMyMarani(marani);
  renderMyWines();

  ["wName", "wType", "wGrape", "wYear", "wPrice", "wDesc", "wPhoto"].forEach((id) => {
    document.getElementById(id).value = "";
  });
  saved.textContent = "ღვინო დაემატა ✓";
};

if (isLoggedIn()) {
  renderProfile();
}
