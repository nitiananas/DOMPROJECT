// ===== STATE =====
let products = [
  {
    id: crypto.randomUUID(),
    name: "Wireless Headphones",
    price: 1599,
    imageUrl:
      "https://m.media-amazon.com/images/I/61o5vtgOSBL._AC_UF1000,1000_QL80_.jpg",
    description:
      "Comfortable over-ear wireless headphones with noise cancellation.",
    category: "Electronics",
  },
];

let editingProductId = null; // null = create mode, otherwise the id of the product being edited

// ===== DOM REFERENCES =====
const productList = document.getElementById("product-list");
const modal = document.getElementById("product-modal");
const form = document.getElementById("product-form");
const createBtn = document.getElementById("create-product-btn");
const cancelBtn = document.getElementById("cancel-product-btn");
const modalHeading = modal.querySelector("h2");
const themeToggle = document.getElementById("theme-toggle");

// ===== BUILD A SINGLE PRODUCT CARD =====
function createProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";
  card.dataset.id = product.id;

  const img = document.createElement("img");
  img.src = product.imageUrl;
  img.alt = product.name;

  // PROPAGATION DEMO: clicking the image stops the click from bubbling
  // up to the delegated listener on #product-list below.
  img.addEventListener("click", (e) => {
    e.stopPropagation();
    alert(`Previewing: ${product.name}`);
  });

  const body = document.createElement("div");
  body.className = "product-card-body";

  const title = document.createElement("h3");
  title.textContent = product.name;

  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = product.category;

  const desc = document.createElement("p");
  desc.textContent = product.description;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = `Rs.${Number(product.price).toFixed(2)}`;

  const actions = document.createElement("div");
  actions.className = "product-card-actions";

  const editBtn = document.createElement("button");
  editBtn.textContent = "Edit";
  editBtn.dataset.action = "edit";

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete";
  deleteBtn.dataset.action = "delete";

  const dupAboveBtn = document.createElement("button");
  dupAboveBtn.textContent = "⬆ Copy";
  dupAboveBtn.dataset.action = "duplicate-above";

  const dupBelowBtn = document.createElement("button");
  dupBelowBtn.textContent = "⬇ Copy";
  dupBelowBtn.dataset.action = "duplicate-below";

  // APPEND: building the actions row from multiple nodes at once
  actions.append(editBtn, deleteBtn, dupAboveBtn, dupBelowBtn);

  // APPEND: assembling the card body
  body.append(title, category, desc, price, actions);

  // APPEND: assembling the full card
  card.append(img, body);

  return card;
}

// ===== INITIAL RENDER =====
function renderAllProducts() {
  productList.innerHTML = ""; // clear before a full re-render
  products.forEach((product) => {
    const card = createProductCard(product);
    productList.append(card); // append → keeps array order, adds to the end
  });
}

renderAllProducts();

// ===== MODAL OPEN / CLOSE =====
function openModalForCreate() {
  editingProductId = null;
  modalHeading.textContent = "Create Product";
  form.reset();
  modal.classList.remove("hidden");
}

function openModalForEdit(product) {
  editingProductId = product.id;
  modalHeading.textContent = "Edit Product";
  form.elements.productName.value = product.name;
  form.elements.price.value = product.price;
  form.elements.imageUrl.value = product.imageUrl;
  form.elements.description.value = product.description;
  form.elements.category.value = product.category;
  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
  form.reset();
  editingProductId = null;
}

createBtn.addEventListener("click", openModalForCreate);
cancelBtn.addEventListener("click", closeModal);

// Close the modal when the dark overlay itself is clicked (not the inner content)
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    closeModal();
  }
});

// ===== FORM SUBMIT: CREATE OR EDIT =====
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const formData = new FormData(form);
  const productData = {
    name: formData.get("productName").trim(),
    price: parseFloat(formData.get("price")),
    imageUrl: formData.get("imageUrl").trim(),
    description: formData.get("description").trim(),
    category: formData.get("category"),
  };

  if (editingProductId) {
    updateProduct(editingProductId, productData);
  } else {
    addProduct(productData);
  }

  closeModal();
});

// ===== CREATE =====
function addProduct(data) {
  const newProduct = { id: crypto.randomUUID(), ...data };
  products.unshift(newProduct); // keep the array in sync, newest first

  const card = createProductCard(newProduct);
  productList.prepend(card); // PREPEND → newest product appears at the very top
}

// ===== UPDATE (EDIT) =====
function updateProduct(id, data) {
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return;

  products[index] = { ...products[index], ...data };

  const oldCard = productList.querySelector(`[data-id="${id}"]`);
  const newCard = createProductCard(products[index]);
  oldCard.replaceWith(newCard); // swap the stale DOM node for a freshly built one
}

// ===== DELETE =====
function deleteProduct(id, cardElement) {
  products = products.filter((p) => p.id !== id);
  cardElement.remove();
}

// ===== DUPLICATE — uses before() / after() =====
function duplicateProduct(id, cardElement, position) {
  const original = products.find((p) => p.id === id);
  if (!original) return;

  const copy = {
    ...original,
    id: crypto.randomUUID(),
    name: `${original.name} (Copy)`,
  };
  const index = products.findIndex((p) => p.id === id);
  const newCard = createProductCard(copy);

  if (position === "above") {
    products.splice(index, 0, copy); // insert into the array just before original
    cardElement.before(newCard); // BEFORE → insert DOM node just above original
  } else {
    products.splice(index + 1, 0, copy); // insert into the array just after original
    cardElement.after(newCard); // AFTER → insert DOM node just below original
  }
}

// ===== EVENT DELEGATION: ONE LISTENER HANDLES EVERY CARD BUTTON =====
productList.addEventListener("click", (e) => {
  const actionBtn = e.target.closest("button[data-action]");

  if (actionBtn) {
    const card = actionBtn.closest(".product-card");
    const id = card.dataset.id;
    const action = actionBtn.dataset.action;

    switch (action) {
      case "edit": {
        const product = products.find((p) => p.id === id);
        if (product) openModalForEdit(product);
        break;
      }
      case "delete":
        deleteProduct(id, card);
        break;
      case "duplicate-above":
        duplicateProduct(id, card, "above");
        break;
      case "duplicate-below":
        duplicateProduct(id, card, "below");
        break;
    }
    return;
  }

  // PROPAGATION DEMO continued: clicks anywhere else on a card (title,
  // description, etc.) bubble up to here and get logged. Clicking the
  // image does NOT reach this point, because stopPropagation() inside
  // the image's own listener stops the bubble early. Open devtools
  // console and compare clicking the image vs. clicking the title.
  const card = e.target.closest(".product-card");
  if (card) {
    console.log(`Viewing details for product ${card.dataset.id}`);
  }
});

// ===== DARK / LIGHT MODE TOGGLE =====
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀ Light Mode" : "🌙 Dark Mode";
  localStorage.setItem("theme", theme);
}

themeToggle.addEventListener("click", () => {
  const current =
    document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light";
  applyTheme(current === "dark" ? "light" : "dark");
});

// Apply whatever theme was saved last time, defaulting to light
applyTheme(localStorage.getItem("theme") || "light");
