// ===================== OOP CLASSES =====================
class Product {
  constructor(name, price, category) {
    this.name = name;
    this.price = price;
    this.category = category;
    this.id = Date.now() + Math.random();
  }
  getDetails() {
    return `
      <strong>Category:</strong> ${this.category}<br>
      <strong>Price:</strong> $${this.price}
    `;
  }
}

class ElectronicProduct extends Product {
  constructor(name, price, warranty) {
    super(name, price, "Electronics");
    this.warranty = warranty;
  }
  getDetails() {
    return `
      <strong>Category:</strong> Electronics<br>
      <strong>Price:</strong> $${this.price}<br>
      <strong>Warranty:</strong> ${this.warranty}
    `;
  }
}

class GroceryProduct extends Product {
  constructor(name, price, expiryDate) {
    super(name, price, "Grocery");
    this.expiryDate = expiryDate;
  }
  getDetails() {
    return `
      <strong>Category:</strong> Grocery<br>
      <strong>Price:</strong> $${this.price}<br>
      <strong>Expiry Date:</strong> ${this.expiryDate}
    `;
  }
}

// ===================== ELEMENTS =====================
const nameInput = document.getElementById("productName");
const priceInput = document.getElementById("productPrice");
const categoryInput = document.getElementById("productCategory");
const extraInfoInput = document.getElementById("extraInfo");

const addBtn = document.getElementById("addProduct");
const deleteAllBtn = document.getElementById("deleteAll");
const selectDeleteBtn = document.getElementById("selectDelete");
const deleteSelectedBtn = document.getElementById("deleteSelected");

const productList = document.getElementById("productList");

const customModal = document.getElementById("customModal");
const modalTitle = document.getElementById("modalTitle");
const modalMessage = document.getElementById("modalMessage");
const closeModalBtn = document.getElementById("closeModalBtn");

let selectedMode = false;
let selectedSet = new Set();

// ===================== DYNAMIC PLACEHOLDER =====================
function updatePlaceholder() {
  if (categoryInput.value === "Electronics") {
    extraInfoInput.placeholder = "Warranty (e.g. 1 year)";
  } else {
    extraInfoInput.placeholder = "Expiry Date (e.g. 2025-12-31)";
  }
}
categoryInput.addEventListener("change", updatePlaceholder);
updatePlaceholder();

// ===================== MODAL =====================
function showModal(title, msg) {
  modalTitle.innerText = title;
  modalMessage.innerText = msg;
  customModal.style.display = "flex";
}
closeModalBtn.addEventListener("click", () => customModal.style.display = "none");
window.addEventListener("click", (e) => {
  if (e.target === customModal) customModal.style.display = "none";
});

// ===================== ADD PRODUCT =====================
addBtn.addEventListener("click", () => {
  const name = nameInput.value.trim();
  const price = priceInput.value.trim();
  const info = extraInfoInput.value.trim();
  const cat = categoryInput.value;

  if (!name || !price || !info) {
    showModal("Missing Fields", "Please fill all fields before adding a product.");
    return;
  }

  let product;
  if (cat === "Electronics") product = new ElectronicProduct(name, price, info);
  else product = new GroceryProduct(name, price, info);

  appendProductCard(product);

  // clear
  nameInput.value = "";
  priceInput.value = "";
  extraInfoInput.value = "";
});

// ===================== APPEND CARD =====================
function appendProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";
  card.dataset.id = product.id;

  card.innerHTML = `
    <input type="checkbox" class="selectBox" />
    <div class="delete-x" title="Delete">✖</div>
    <h3>${escapeHtml(product.name)}</h3>
    <p>${product.getDetails()}</p>
  `;

  // delete X
  card.querySelector(".delete-x").addEventListener("click", () => {
    card.remove();
    selectedSet.delete(product.id);
  });

  // checkbox behavior
  const cb = card.querySelector(".selectBox");
  cb.addEventListener("change", (e) => {
    if (e.target.checked) selectedSet.add(product.id);
    else selectedSet.delete(product.id);
  });

  productList.appendChild(card);

  // Fix: Set checkbox visibility based on current select mode
  cb.style.display = selectedMode ? "block" : "none";
}

// ===================== DELETE ALL =====================
deleteAllBtn.addEventListener("click", () => {
  productList.innerHTML = "";
  selectedSet.clear();
});

// ===================== SELECT & DELETE (shows checkboxes only) =====================
selectDeleteBtn.addEventListener("click", () => {
  selectedMode = !selectedMode;
  document.body.classList.toggle("select-mode", selectedMode);

  // reset selections visually & logically
  document.querySelectorAll(".selectBox").forEach(cb => cb.checked = false);
  selectedSet.clear();
  
  // Update visibility for all checkboxes
  toggleCheckboxes(selectedMode);
});

// ===================== DELETE SELECTED (removes checked cards) =====================
deleteSelectedBtn.addEventListener("click", () => {
  if (selectedSet.size === 0) {
    showModal("No selection", "Please select item(s) first using Select & Delete.");
    return;
  }

  selectedSet.forEach(id => {
    const el = document.querySelector(`[data-id="${id}"]`);
    if (el) el.remove();
  });
  selectedSet.clear();
  // keep select mode on so user can continue selecting if they want
});

// ===================== HELPERS =====================
function toggleCheckboxes(show) {
  document.querySelectorAll(".product-card .selectBox").forEach(cb => {
    cb.style.display = show ? "block" : "none";
  });
}

// small escape to avoid html injection if user pastes content
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}