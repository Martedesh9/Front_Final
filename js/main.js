const API_URL = "data.json";

// login
const isLoggedIn = () => localStorage.getItem("user") !== null;
const getUserName = () => (localStorage.getItem("user") || "").split("@")[0];
const getRole = () => localStorage.getItem("role") || "სტუმარი";

// each user has their own data (cart, bookings, favorites)
const currentUser = () => localStorage.getItem("user") || "guest";

const readList = (base) => {
  const data = localStorage.getItem(`${base}_${currentUser()}`);
  return data ? JSON.parse(data) : [];
};

const writeList = (base, list) => {
  localStorage.setItem(`${base}_${currentUser()}`, JSON.stringify(list));
};

// cart (wine bottles)
const getCart = () => readList("cart");
const saveCart = (cart) => writeList("cart", cart);
const addToCart = (item) => {
  const cart = getCart();
  cart.push(item);
  saveCart(cart);
};

// visit bookings
const getBookings = () => readList("bookings");
const saveBookings = (bookings) => writeList("bookings", bookings);
const addBooking = (booking) => {
  const bookings = getBookings();
  bookings.push(booking);
  saveBookings(bookings);
};

// favorites (winery ids)
const getFavorites = () => readList("favorites");
const isFavorite = (id) => getFavorites().includes(id);
const toggleFavorite = (id) => {
  let favorites = getFavorites();
  if (favorites.includes(id)) {
    favorites = favorites.filter((favId) => favId !== id);
  } else {
    favorites.push(id);
  }
  writeList("favorites", favorites);
};

// maranis created by winemakers (shared for the whole site)
const getUserMaranis = () => {
  const data = localStorage.getItem("userMaranis");
  return data ? JSON.parse(data) : [];
};

const saveUserMaranis = (list) => localStorage.setItem("userMaranis", JSON.stringify(list));

// the marani that belongs to the current logged-in winemaker
const getMyMarani = () => getUserMaranis().find((m) => m.owner === localStorage.getItem("user")) || null;

// create or update the current winemaker's marani
const saveMyMarani = (marani) => {
  const list = getUserMaranis().filter((m) => m.owner !== marani.owner);
  list.push(marani);
  saveUserMaranis(list);
};

// all wineries = the built-in ones (data.json) + winemaker-created ones
const fetchAllWineries = async () => {
  const response = await fetch(API_URL);
  const json = await response.json();
  return [...json, ...getUserMaranis()];
};

// theme (shared for the whole site)
const applyTheme = () => {
  const theme = localStorage.getItem("theme");
  const btn = document.getElementById("themeBtn");
  if (theme === "dark") {
    document.body.classList.add("dark");
    if (btn) btn.textContent = "☀️";
  } else {
    document.body.classList.remove("dark");
    if (btn) btn.textContent = "🌙";
  }
};

const toggleTheme = () => {
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("theme", isDark ? "light" : "dark");
  applyTheme();
};

// show the user pill, cart and logout only for logged-in users
const updateAuthUI = () => {
  const loggedIn = isLoggedIn();
  const userPill = document.getElementById("userPill");
  const cartLink = document.getElementById("cartLink");
  const logoutLink = document.getElementById("logoutLink");

  if (userPill) {
    userPill.classList.toggle("hidden", !loggedIn);
    if (loggedIn) userPill.textContent = getUserName();
  }
  if (cartLink) cartLink.classList.toggle("hidden", !loggedIn);
  if (logoutLink) logoutLink.classList.toggle("hidden", !loggedIn);
};

const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
const themeBtn = document.getElementById("themeBtn");
const logoutLink = document.getElementById("logoutLink");

if (menuBtn) {
  menuBtn.addEventListener("click", () => nav.classList.toggle("open"));
}

if (themeBtn) {
  themeBtn.addEventListener("click", toggleTheme);
}

if (logoutLink) {
  logoutLink.addEventListener("click", (event) => {
    event.preventDefault();
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    location.href = "index.html";
  });
}

applyTheme();
updateAuthUI();
