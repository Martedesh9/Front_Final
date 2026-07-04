const visitPage = document.getElementById("visitPage");

const params = new URLSearchParams(window.location.search);
const wineryId = Number(params.get("id"));

const loadVisit = async () => {
  // booking is only for logged-in users
  if (!isLoggedIn()) {
    visitPage.innerHTML = `
      <div class="notice">
        <h1>ჯავშნისთვის საჭიროა შესვლა</h1>
        <p>გთხოვთ, ჯერ შეხვიდე ანგარიშში.</p>
        <a href="auth.html" class="btn">შესვლა</a>
      </div>`;
    return;
  }

  try {
    const wineries = await fetchAllWineries();
    const winery = wineries.find((w) => w.id === wineryId);

    if (!winery) {
      visitPage.innerHTML = "<p class='loading'>მარანი ვერ მოიძებნა.</p>";
      return;
    }

    showForm(winery);
  } catch (error) {
    visitPage.innerHTML = "<p class='loading'>მონაცემები ვერ ჩაიტვირთა.</p>";
  }
};

const showForm = (winery) => {
  const { id, name, region, location, visitPrice, gallery } = winery;

  visitPage.innerHTML = `
    <h1 class="visit-title">ვიზიტი ${name}ში</h1>
    <div class="visit-layout">

      <div class="visit-info">
        <span class="badge">${region} · ${location}</span>
        <h2 class="section-title left">რა შედის ვიზიტში</h2>
        <ul class="included">
          <li><span>🍷 დეგუსტაცია · 5 ღვინო</span><span>90 წუთი</span></li>
          <li><span>🍽 ქართული სუფრა</span><span>2 საათი</span></li>
          <li><span>🍇 მარნის ტური</span><span>30 წუთი</span></li>
        </ul>
        <p class="visit-price-label">ფასი ერთ პერსონაზე</p>
        <p class="visit-price">₾${visitPrice}</p>
        <img class="visit-img" src="${gallery[0]}" alt="${name}" />
      </div>

      <div class="visit-form-card">
        <h2>დაჯავშნე ვიზიტი</h2>
        <form id="visitForm" novalidate>
          <label for="date">თარიღი</label>
          <input type="date" id="date" />
          <span class="error" id="dateError"></span>

          <label for="guests">სტუმრების რაოდენობა</label>
          <input type="number" id="guests" min="1" value="2" />
          <span class="error" id="guestsError"></span>

          <label for="name">თქვენი სახელი</label>
          <input type="text" id="name" />
          <span class="error" id="nameError"></span>

          <label for="phone">ტელეფონი</label>
          <input type="text" id="phone" placeholder="+995 599 00 00 00" />
          <span class="error" id="phoneError"></span>

          <button type="submit" class="btn">ჯავშნის გაგზავნა</button>
        </form>
      </div>

    </div>`;

  const form = document.getElementById("visitForm");
  form.addEventListener("submit", (event) => handleSubmit(event, winery));
};

const showError = (input, id, message) => {
  input.classList.add("invalid");
  document.getElementById(id).textContent = message;
};

const clearError = (input, id) => {
  input.classList.remove("invalid");
  document.getElementById(id).textContent = "";
};

const handleSubmit = (event, winery) => {
  event.preventDefault();

  const date = document.getElementById("date");
  const guests = document.getElementById("guests");
  const name = document.getElementById("name");
  const phone = document.getElementById("phone");

  let valid = true;

  if (date.value === "") {
    showError(date, "dateError", "აირჩიეთ თარიღი");
    valid = false;
  } else {
    clearError(date, "dateError");
  }

  if (Number(guests.value) < 1) {
    showError(guests, "guestsError", "მინიმუმ 1 სტუმარი");
    valid = false;
  } else {
    clearError(guests, "guestsError");
  }

  if (name.value.trim() === "") {
    showError(name, "nameError", "შეიყვანეთ სახელი");
    valid = false;
  } else {
    clearError(name, "nameError");
  }

  if (phone.value.trim().length < 9) {
    showError(phone, "phoneError", "შეიყვანეთ სწორი ნომერი");
    valid = false;
  } else {
    clearError(phone, "phoneError");
  }

  if (valid) {
    const guestsNum = Number(guests.value);
    const total = winery.visitPrice * guestsNum;

    addBooking({
      wineryId: winery.id,
      wineryName: winery.name,
      date: date.value,
      guests: guestsNum,
      total: total,
    });

    showConfirmation(winery, date.value, guestsNum, total);
  }
};

const showConfirmation = (winery, date, guests, total) => {
  visitPage.innerHTML = `
    <div class="confirm">
      <div class="confirm-icon">✓</div>
      <h1>ჯავშანი დადასტურდა!</h1>
      <p>${winery.name} მალე დაგიკავშირდებათ თქვენი ვიზიტის დასადასტურებლად.</p>
      <div class="confirm-card">
        <div class="confirm-row"><span>მარანი</span><strong>${winery.name}</strong></div>
        <div class="confirm-row"><span>თარიღი</span><strong>${date}</strong></div>
        <div class="confirm-row"><span>სტუმრები</span><strong>${guests} პერსონა</strong></div>
        <div class="confirm-row"><span>სრული ფასი</span><strong class="price">₾${total}</strong></div>
      </div>
      <a href="index.html" class="btn">მთავარზე დაბრუნება</a>
    </div>`;
};

loadVisit();
