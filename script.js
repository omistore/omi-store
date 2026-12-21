/* =========================

   OMI STORE

   JAVASCRIPT

========================= */

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
const categoryMenuToggle = document.getElementById("categoryMenuToggle");
const navCategoryMenu = document.getElementById("navCategoryMenu");

// Faqja hapet gjithmonë në fillim, edhe kur adresa ka #produktet ose kur rifreskohet.
if (window.location.hash && document.getElementById("ballina")) {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
}
window.scrollTo(0, 0);
let userMovedPage = false;
["wheel", "touchstart", "keydown", "mousedown"].forEach((type) => {
    window.addEventListener(type, () => { userMovedPage = true; }, { once: true, passive: true });
});
window.addEventListener("load", () => {
    if (userMovedPage) return;
    window.scrollTo(0, 0);
    setTimeout(() => { if (!userMovedPage) window.scrollTo(0, 0); }, 60);
});

if (/\/index\.html$/i.test(window.location.pathname) || window.location.hash === "#ballina") {
    const cleanPath = window.location.pathname.replace(/\/index\.html$/i, "/");
    const cleanHash = window.location.hash === "#ballina" ? "" : window.location.hash;
    window.history.replaceState(null, "", cleanPath + window.location.search + cleanHash);
}

function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !nav) return;
    const header = document.querySelector(".header");
    if (header) document.documentElement.style.setProperty("--omi-header-h", `${Math.round(header.getBoundingClientRect().bottom)}px`);
    nav.classList.toggle("active", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    setCategoryMenuOpen(false);
}

if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
        setMobileMenuOpen(!nav.classList.contains("active"));
    });

    document.querySelectorAll(".nav a").forEach((link) => {
        link.addEventListener("click", () => setMobileMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
        if (!nav.classList.contains("active")) return;
        if (nav.contains(event.target) || menuToggle.contains(event.target)) return;
        setMobileMenuOpen(false);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && nav.classList.contains("active")) setMobileMenuOpen(false);
    });
}

if (categoryMenuToggle) {
    categoryMenuToggle.addEventListener("click", () => {
        setCategoryMenuOpen(categoryMenuToggle.getAttribute("aria-expanded") !== "true");
    });
}

function setCategoryMenuOpen(isOpen) {
    if (!categoryMenuToggle || !navCategoryMenu) return;
    categoryMenuToggle.setAttribute("aria-expanded", String(isOpen));
    navCategoryMenu.hidden = !isOpen;
    nav?.classList.toggle("categories-open", isOpen);
}

const searchInput = document.getElementById("searchInput");
const productCount = document.getElementById("productCount");
const noResults = document.getElementById("noResults");
const categoryFilters = document.getElementById("categoryFilters");
const defaultStoreCategories = ["Për shtëpinë", "Mjete pune", "Dekore", "Për fëmijë", "Elektrike"];
let storeCategories = [...defaultStoreCategories];
let activeCategory = "";

function normalizeCategoryText(value) {
    return String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function getProductCategory(category) {
    const categoryText = String(category ?? "").trim();
    const normalizedCategory = normalizeCategoryText(categoryText);
    if (normalizedCategory === "shtepi" || normalizedCategory === "per shtepine") return "Për shtëpinë";
    if (normalizedCategory === "per femije") return "Për fëmijë";
    if (normalizedCategory === "teknologji") return "Elektrike";
    return categoryText || "Të tjera";
}

function updateProductResults() {
    if (!searchInput || !noResults) return;
    if (document.getElementById("productGrid")?.getAttribute("aria-busy") === "true") {
        noResults.style.display = "none";
        return;
    }

    const searchValue = searchInput.value.toLowerCase().trim();
    let visibleProducts = 0;

    document.querySelectorAll(".product").forEach((product) => {
        const productName = product.dataset.name?.toLowerCase() || "";
        const matchesSearch = productName.includes(searchValue);
        const matchesCategory = !activeCategory || product.dataset.category === activeCategory;
        const isVisible = matchesSearch && matchesCategory;
        product.style.display = isVisible ? "" : "none";
        if (isVisible) visibleProducts++;
    });

    if (productCount) productCount.textContent = visibleProducts;
    noResults.style.display = visibleProducts === 0 ? "block" : "none";
}

function renderCategoryFilters() {
    const categories = [...storeCategories];

    if (activeCategory && !categories.includes(activeCategory)) activeCategory = "";
    if (categoryFilters) {
        categoryFilters.innerHTML = [
            `<button class="category-filter${activeCategory ? "" : " active"}" type="button" data-category-filter="" aria-pressed="${!activeCategory}">Të gjitha</button>`,
            ...categories.map((category) => (
                `<button class="category-filter${activeCategory === category ? " active" : ""}" type="button" data-category-filter="${escapeProductHtml(category)}" aria-pressed="${activeCategory === category}">${escapeProductHtml(category)}</button>`
            ))
        ].join("");
    }
    if (navCategoryMenu) {
        navCategoryMenu.innerHTML = categories.map((category) => (
            `<button class="nav-category-option${activeCategory === category ? " active" : ""}" type="button" data-nav-category="${escapeProductHtml(category)}" aria-pressed="${activeCategory === category}">${escapeProductHtml(category)}</button>`
        )).join("");
    }
}

function setupProductSearch() {
    if (!searchInput || !noResults) return;

    if (!searchInput.dataset.productSearchBound) {
        searchInput.addEventListener("input", updateProductResults);
        searchInput.dataset.productSearchBound = "true";
    }
    if (categoryFilters && !categoryFilters.dataset.categoryFiltersBound) {
        categoryFilters.addEventListener("click", (event) => {
            const button = event.target instanceof Element
                ? event.target.closest("[data-category-filter]")
                : null;
            if (!button) return;
            activeCategory = button.dataset.categoryFilter || "";
            renderCategoryFilters();
            updateProductResults();
        });
        categoryFilters.dataset.categoryFiltersBound = "true";
    }
    if (navCategoryMenu && !navCategoryMenu.dataset.categoryFiltersBound) {
        navCategoryMenu.addEventListener("click", (event) => {
            const button = event.target instanceof Element
                ? event.target.closest("[data-nav-category]")
                : null;
            if (!button) return;
            activeCategory = button.dataset.navCategory || "";
            renderCategoryFilters();
            updateProductResults();
            setMobileMenuOpen(false);
            document.getElementById("produktet")?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        navCategoryMenu.dataset.categoryFiltersBound = "true";
    }

    renderCategoryFilters();
    updateProductResults();
}

function escapeProductHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function resolveCartImageUrl(value) {
    const image = String(value ?? "").trim().replace(/^\.\/(https?:\/\/)/i, "$1");
    if (!image) return "./logo.png";
    if (/^(https?:|data:|blob:)/i.test(image)) return image;
    if (image.startsWith("/")) return image;
    return `./${image.replace(/^\.?\//, "")}`;
}

function bindCartImageFallbacks(container) {
    container?.querySelectorAll("img[data-cart-image]").forEach((image) => {
        image.addEventListener("error", () => {
            if (image.dataset.fallbackApplied) return;
            image.dataset.fallbackApplied = "true";
            image.src = "./logo.png";
        }, { once: true });
    });
}

async function loadProductsFromSupabase() {
    const grid = document.getElementById("productGrid");
    if (!grid) return;

    grid.setAttribute("aria-busy", "true");
    try {
        if (!window.OmiSupabase) throw new Error("Supabase nuk është i gatshëm.");
        let products;
        let siteSettings;
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                [products, siteSettings] = await Promise.all([
                    window.OmiSupabase.getActiveProducts(),
                    window.OmiSupabase.getSiteSettings()
                ]);
                break;
            } catch (error) {
                if (attempt === 2) throw error;
                await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
            }
        }
        const configuredCategories = Array.isArray(siteSettings.categories)
            ? [...new Set(siteSettings.categories.filter((category) => typeof category === "string" && category.trim()))]
            : [];
        storeCategories = configuredCategories.length ? configuredCategories : [...defaultStoreCategories];
        grid.innerHTML = products.map((product) => {
            const oldPrice = product.old_price ? Number(product.old_price) : null;
            const price = Number(product.price);
            const stock = Number(product.stock || 0);
            const description = product.description || product.category || "";
            const specs = Array.isArray(product.specifications)
                ? product.specifications.join(" • ")
                : (product.specifications || "");
            const imageUrls = window.OmiSupabase.getProductImages(product);
            const image = imageUrls[0] || "logo.png";
            const category = getProductCategory(product.category);
            const badge = oldPrice && oldPrice > price ? "Oferta" : category;

            return `
                <article class="product" data-name="${escapeProductHtml(product.name.toLowerCase())}" data-category="${escapeProductHtml(category)}" data-price="${price}" data-old-price="${oldPrice || ""}" data-image="${escapeProductHtml(image)}" data-images="${escapeProductHtml(JSON.stringify(imageUrls))}" data-stock="${stock}" data-description="${escapeProductHtml(description)}" data-specifications="${escapeProductHtml(specs)}">
                    <div class="product-image">
                        <img src="${escapeProductHtml(image)}" alt="${escapeProductHtml(product.name)}" loading="lazy" decoding="async"${stock > 0 ? ' role="button" tabindex="0"' : ""} />
                        <span class="product-badge ${oldPrice && oldPrice > price ? "sale" : ""}">${escapeProductHtml(badge)}</span>
                        ${oldPrice && oldPrice > price ? `<span class="product-discount">-${Math.round((oldPrice - price) / oldPrice * 100)}%</span>` : ""}
                    </div>
                    <div class="product-info">
                        <h3>${escapeProductHtml(product.name)}</h3>
                        <button class="product-details-button" type="button"${stock <= 0 ? " disabled" : ""}>Shiko detajet</button>
                        <div class="price">${oldPrice && oldPrice > price ? `<del>${oldPrice.toFixed(2).replace(".00", "")}€</del> ` : ""}${price.toFixed(2).replace(".00", "")}€</div>
                        <button class="btn-buy add-to-cart" type="button" data-product="${escapeProductHtml(product.name)}"${stock <= 0 ? " disabled" : ""}>${stock <= 0 ? "Jashtë stokut" : "Shto në shportë"}</button>
                    </div>
                </article>`;
        }).join("");
        grid.querySelectorAll(".product-image img").forEach((image) => {
            image.addEventListener("error", () => {
                if (image.dataset.fallbackApplied) return;
                image.dataset.fallbackApplied = "true";
                image.src = "./favicon.png";
            }, { once: true });
        });
        synchronizeCartStock(products);
        enforceOutOfStockCards();
        siteSettingsHeroDealId = typeof siteSettings?.hero_deal_product === "string" ? siteSettings.hero_deal_product : "";
        renderWeeklyTop(products, siteSettings?.weekly_top);
        if (products.length === 0) {
            grid.innerHTML = "";
            noResults.style.display = "block";
        }
        grid.removeAttribute("aria-busy");
        setupProductSearch();
    } catch (error) {
        grid.removeAttribute("aria-busy");
        grid.innerHTML = `<div class="no-results" role="alert" style="grid-column:1/-1;display:block"><h3>Produktet nuk u ngarkuan</h3><p>Kontrolloni lidhjen e internetit dhe provoni përsëri.</p><button class="btn-buy" id="retryProductsButton" type="button">Provo përsëri</button><details><summary>Detaje teknike</summary><code>${escapeProductHtml(error.message)}</code></details></div>`;
        document.getElementById("retryProductsButton")?.addEventListener("click", () => loadProductsFromSupabase(), { once: true });
        if (productCount) productCount.textContent = "0";
    }
}

const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const emri = document.getElementById("emri")?.value.trim() || "";
        const mesazhi = document.getElementById("mesazhi")?.value.trim() || "";

        if (!emri || !mesazhi) {
            alert("Ju lutem plotësoni emrin dhe mesazhin.");
            return;
        }

        const tekst = `Përshëndetje, jam ${emri}. ${mesazhi}`;
        const messengerURL = `https://m.me/61575553802511?text=${encodeURIComponent(tekst)}`;
        window.open(messengerURL, "_blank", "noopener,noreferrer");
        contactForm.reset();
    });
}

const backToTop = document.getElementById("backToTop");

if (backToTop) {
    window.addEventListener("scroll", () => {
        backToTop.classList.toggle("show", window.scrollY > 500);
    });

    backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

document.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => {
        console.warn(`Fotoja nuk u gjet: ${image.src}`);
        image.style.opacity = "0.3";
    });
});

const currentYear = new Date().getFullYear();
const copyright = document.querySelector(".copyright");

if (copyright) {
    copyright.innerHTML = `© ${currentYear} OMI STORE. Të gjitha të drejtat të rezervuara.`;
}

const cartStorageKey = "omiStoreCart";
const cartTrigger = document.getElementById("cartTrigger");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartClose = document.getElementById("cartClose");
const cartItems = document.getElementById("cartItems");
const headerCartCount = document.getElementById("headerCartCount");
const drawerCount = document.getElementById("drawerCount");
const cartTotal = document.getElementById("cartTotal");
const clearCart = document.getElementById("clearCart");
const checkoutBtn = document.getElementById("checkoutBtn");
const productDialog = document.getElementById("productDialog");
const productDialogImage = document.getElementById("productDialogImage");
const productDialogImageStage = document.getElementById("productDialogImageStage");
const productDialogTitle = document.getElementById("productDialogTitle");
const productDialogPrice = document.getElementById("productDialogPrice");
const productDialogDescription = document.getElementById("productDialogDescription");
const productDialogSpecifications = document.getElementById("productDialogSpecifications");
const productDialogThumbnails = document.getElementById("productDialogThumbnails");
const productDialogQuantityControls = document.getElementById("productDialogQuantityControls");
const productDialogQuantity = document.getElementById("productDialogQuantity");
const productDialogAvailability = document.getElementById("productDialogAvailability");
const productDialogAdd = document.getElementById("productDialogAdd");
let productDialogImages = [];
let productDialogProduct = null;
let productDialogQuantityValue = 1;
let productZoom = 1;
let productZoomOffset = { x: 0, y: 0 };
let productImageDrag = null;
let productImageMoved = false;
const productImagePointers = new Map();
let productPinchStartDistance = 0;
let productPinchStartZoom = 1;

function showProductDialogImage(index) {
    const image = productDialogImages[index];
    if (!image) return;
    productDialogImage.src = image;
    setProductZoom(1);
    productDialogThumbnails.querySelectorAll("[data-image-index]").forEach((button) => {
        button.classList.toggle("active", Number(button.dataset.imageIndex) === index);
    });
}

function updateProductDialogPurchase() {
    if (!productDialogProduct) return;

    const name = productDialogProduct.querySelector("h3")?.textContent.trim() || "";
    const stock = Number(productDialogProduct.dataset.stock || 0);
    const inCart = cart.find((item) => item.name === name)?.quantity || 0;
    const available = Math.max(0, stock - inCart);
    productDialogQuantityValue = available > 0
        ? Math.min(Math.max(1, productDialogQuantityValue), available)
        : 0;

    productDialogQuantity.textContent = productDialogQuantityValue;
    productDialogQuantityControls.querySelector("[data-dialog-quantity='decrease']").disabled = productDialogQuantityValue <= 1;
    productDialogQuantityControls.querySelector("[data-dialog-quantity='increase']").disabled = productDialogQuantityValue >= available;
    const inStock = available > 0;
    productDialogAvailability.textContent = inStock
        ? "Në stok"
        : stock > 0 ? "Nuk ka më stok të lirë." : "Jashtë stokut";
    productDialogAvailability.classList.toggle("is-in-stock", inStock);
    productDialogAvailability.classList.toggle("is-out-of-stock", !inStock);
    productDialogAdd.disabled = productDialogQuantityValue < 1;
    productDialogAdd.textContent = available > 0
        ? "Shto në shportë"
        : stock > 0 ? "Në shportë" : "Jashtë stokut";
}

function setProductZoom(zoom) {
    productZoom = Math.min(3, Math.max(1, zoom));
    if (productZoom === 1) productZoomOffset = { x: 0, y: 0 };
    productDialogImage.style.transform = `translate3d(${productZoomOffset.x}px, ${productZoomOffset.y}px, 0) scale(${productZoom})`;
    productDialogImage.classList.toggle("zoomed", productZoom > 1);
    productDialogImage.setAttribute("aria-label", productZoom > 1 ? "Rivendos madhësinë e fotos" : "Zmadhoni foton");
}

function clampProductZoomOffset(x, y) {
    const bounds = productDialogImageStage.getBoundingClientRect();
    const maxX = bounds.width * (productZoom - 1) / 2;
    const maxY = bounds.height * (productZoom - 1) / 2;
    return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y))
    };
}

function formatProductPrice(value) {
    return `${Number(value).toFixed(2).replace(/\.00$/, "")}€`;
}

function openProductDialog(product) {
    if (!product || !productDialog) return;
    const stock = Number(product.dataset.stock);
    if (Number.isFinite(stock) && stock <= 0) return;

    const price = Number(product.dataset.price);
    const oldPrice = Number(product.dataset.oldPrice || 0);
    const name = product.querySelector("h3")?.textContent.trim() || "";
    const description = product.dataset.description || "Përshkrimi nuk është shtuar ende.";
    const specifications = product.dataset.specifications || "";
    productDialogProduct = product;
    productDialogQuantityValue = 1;
    try {
        productDialogImages = JSON.parse(product.dataset.images || "[]");
    } catch {
        productDialogImages = [];
    }
    if (!Array.isArray(productDialogImages) || productDialogImages.length === 0) {
        productDialogImages = product.dataset.image ? [product.dataset.image] : ["logo.png"];
    }

    productDialogThumbnails.innerHTML = productDialogImages.length > 1
        ? productDialogImages.map((image, index) => `
            <button class="product-dialog-thumbnail${index === 0 ? " active" : ""}" type="button" data-image-index="${index}" aria-label="Foto ${index + 1} e ${escapeProductHtml(name)}">
                <img src="${escapeProductHtml(image)}" alt="" />
            </button>`).join("")
        : "";
    productDialogImage.alt = name;
    showProductDialogImage(0);
    productDialogTitle.textContent = name;
    productDialogPrice.replaceChildren();
    if (oldPrice > price) {
        const previousPrice = document.createElement("del");
        previousPrice.className = "product-dialog-old-price";
        previousPrice.textContent = formatProductPrice(oldPrice);

        const discountedPrice = document.createElement("span");
        discountedPrice.className = "product-dialog-current-price";
        discountedPrice.textContent = formatProductPrice(price);

        productDialogPrice.append(previousPrice, discountedPrice);
    } else {
        productDialogPrice.textContent = formatProductPrice(price);
    }
    productDialogDescription.textContent = description;
    productDialogSpecifications.textContent = specifications;
    productDialogSpecifications.hidden = !specifications;
    productDialog.showModal();
    updateProductDialogPurchase();
}

document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".product-details-button, .product-image img");
    if (trigger) openProductDialog(trigger.closest(".product"));
});

document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const image = event.target.closest(".product-image img[role='button']");
    if (!image) return;

    event.preventDefault();
    openProductDialog(image.closest(".product"));
});

productDialogThumbnails?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-image-index]");
    if (button) showProductDialogImage(Number(button.dataset.imageIndex));
});

productDialogQuantityControls?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-dialog-quantity]");
    if (!button || button.disabled) return;
    productDialogQuantityValue += button.dataset.dialogQuantity === "increase" ? 1 : -1;
    updateProductDialogPurchase();
});

productDialogAdd?.addEventListener("click", () => {
    if (productDialogProduct) addProductToCart(productDialogProduct, productDialogQuantityValue);
});

productDialogImage?.addEventListener("click", () => {
    if (productImageMoved) {
        productImageMoved = false;
        return;
    }
    setProductZoom(productZoom === 1 ? 2 : 1);
});

productDialogImage?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    setProductZoom(productZoom === 1 ? 2 : 1);
});

function getProductPinchDistance() {
    const [first, second] = [...productImagePointers.values()];
    return first && second ? Math.hypot(first.x - second.x, first.y - second.y) : 0;
}

function finishProductImagePointer(event) {
    productImagePointers.delete(event.pointerId);
    productPinchStartDistance = 0;
    if (productImagePointers.size === 1 && productZoom > 1) {
        const [pointerId, point] = [...productImagePointers.entries()][0];
        productImageDrag = {
            pointerId,
            x: point.x,
            y: point.y,
            offsetX: productZoomOffset.x,
            offsetY: productZoomOffset.y
        };
    } else {
        productImageDrag = null;
    }
}

productDialogImage?.addEventListener("pointerdown", (event) => {
    if (productImagePointers.size === 0) productImageMoved = false;
    productImagePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (event.isTrusted) productDialogImage.setPointerCapture(event.pointerId);

    if (productImagePointers.size === 2) {
        productImageMoved = true;
        productImageDrag = null;
        productPinchStartDistance = Math.max(1, getProductPinchDistance());
        productPinchStartZoom = productZoom;
    } else if (productImagePointers.size === 1 && productZoom > 1) {
        productImageDrag = {
            pointerId: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            offsetX: productZoomOffset.x,
            offsetY: productZoomOffset.y
        };
    }
});

productDialogImage?.addEventListener("pointermove", (event) => {
    if (!productImagePointers.has(event.pointerId)) return;
    productImagePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (productImagePointers.size >= 2 && productPinchStartDistance > 0) {
        event.preventDefault();
        productImageMoved = true;
        setProductZoom(productPinchStartZoom * getProductPinchDistance() / productPinchStartDistance);
        return;
    }

    if (!productImageDrag || productImageDrag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - productImageDrag.x;
    const deltaY = event.clientY - productImageDrag.y;
    if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) productImageMoved = true;
    productZoomOffset = clampProductZoomOffset(productImageDrag.offsetX + deltaX, productImageDrag.offsetY + deltaY);
    setProductZoom(productZoom);
});

productDialogImage?.addEventListener("pointerup", finishProductImagePointer);
productDialogImage?.addEventListener("pointercancel", finishProductImagePointer);

productDialog?.querySelector(".product-dialog-close")?.addEventListener("click", () => {
    productDialog.close();
});

let cart = JSON.parse(localStorage.getItem(cartStorageKey) || "[]");

function saveCart() {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    renderCart();
}

function openCart() {
    cartDrawer?.classList.add("open");
    cartOverlay?.classList.add("open");
    cartDrawer?.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeCart() {
    cartDrawer?.classList.remove("open");
    cartOverlay?.classList.remove("open");
    cartDrawer?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

function cartQuantity() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function cartAmount() {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function synchronizeCartStock(products) {
    let changed = false;
    cart = cart.filter((item) => {
        const product = products.find((entry) => entry.name === item.name);
        if (!product) return true;

        const stock = Math.max(0, Number(product.stock || 0));
        item.stock = stock;
        if (stock <= 0) {
            changed = true;
            return false;
        }
        if (item.quantity > stock) {
            item.quantity = stock;
            changed = true;
        }
        return true;
    });
    if (changed) saveCart();
}

function enforceOutOfStockCards() {
    document.querySelectorAll("#productGrid .product").forEach((card) => {
        const stock = Number(card.dataset.stock);
        if (!Number.isFinite(stock)) return;
        const button = card.querySelector(".add-to-cart");
        const detailsButton = card.querySelector(".product-details-button");
        const image = card.querySelector(".product-image img");
        const outOfStock = stock <= 0;
        card.classList.toggle("is-out-of-stock", outOfStock);
        if (button) {
            button.disabled = outOfStock;
            button.textContent = outOfStock ? "Jashtë stokut" : "Shto në shportë";
        }
        if (detailsButton) detailsButton.disabled = outOfStock;
        if (image) {
            if (outOfStock) {
                image.removeAttribute("role");
                image.tabIndex = -1;
            } else {
                image.setAttribute("role", "button");
                image.tabIndex = 0;
            }
        }
    });
}

function renderCart() {
    if (!cartItems) return;

    const quantity = cartQuantity();
    const total = cartAmount();

    if (headerCartCount) headerCartCount.textContent = quantity;
    if (drawerCount) drawerCount.textContent = `(${quantity})`;
    if (cartTotal) cartTotal.textContent = `${total.toFixed(2).replace(".00", "")}€`;
    if (checkoutBtn) checkoutBtn.classList.toggle("disabled", quantity === 0);

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="cart-empty">
                <div><span>🛒</span><strong>Shporta është bosh</strong><p>Shto produkte për të vazhduar.</p></div>
            </div>`;
        return;
    }

    cartItems.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <img data-cart-image src="${escapeProductHtml(resolveCartImageUrl(item.image))}" alt="${escapeProductHtml(item.name)}" />
            <div>
                <h3>${escapeProductHtml(item.name)}</h3>
                <div class="cart-item-price">${item.price}€</div>
                <div class="qty-controls" aria-label="Sasia për ${escapeProductHtml(item.name)}">
                    <button type="button" data-cart-action="decrease" data-index="${index}" aria-label="Ul sasinë">−</button>
                    <strong>${item.quantity}</strong>
                    <button type="button" data-cart-action="increase" data-index="${index}" aria-label="Rrit sasinë"${item.stock !== undefined && item.quantity >= item.stock ? " disabled" : ""}>+</button>
                </div>
            </div>
            <button class="cart-remove" type="button" data-cart-action="remove" data-index="${index}" aria-label="Hiq produktin">×</button>
        </div>
    `).join("");
    bindCartImageFallbacks(cartItems);
}

function addProductToCart(card, quantity, feedbackButton = null) {
    const name = card.querySelector("h3")?.textContent.trim() || "";
    const price = Number(card.dataset.price);
    const image = resolveCartImageUrl(card.dataset.image);
    const stock = Number(card.dataset.stock || 0);
    const existing = cart.find((item) => item.name === name);

    if (!Number.isInteger(quantity) || quantity < 1 || stock <= 0 || (existing?.quantity || 0) + quantity > stock) {
        updateProductDialogPurchase();
        return false;
    }

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({ name, price, image, quantity, stock });
    }

    saveCart();
    if (feedbackButton) {
        feedbackButton.textContent = "U shtua ✓";
        setTimeout(() => { feedbackButton.textContent = "Shto në shportë"; }, 900);
    }
    if (productDialog?.open) productDialog.close();
    openCart();
    return true;
}

document.addEventListener("click", (event) => {
    const button = event.target.closest(".add-to-cart");
    if (!button || button.disabled) return;

    const card = button.closest(".product");
    if (!card) return;
    addProductToCart(card, 1, button);
});

cartItems?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;

    const index = Number(button.dataset.index);
    const action = button.dataset.cartAction;

    if (action === "increase" && button.disabled === false && (cart[index].stock === undefined || cart[index].quantity < cart[index].stock)) {
        cart[index].quantity += 1;
    }
    if (action === "decrease") cart[index].quantity -= 1;
    if (action === "remove") cart.splice(index, 1);

    if (action === "decrease" && cart[index]?.quantity <= 0) cart.splice(index, 1);
    saveCart();
});

cartTrigger?.addEventListener("click", openCart);
cartClose?.addEventListener("click", closeCart);
cartOverlay?.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCart();
});
clearCart?.addEventListener("click", () => {
    cart = [];
    saveCart();
});

checkoutBtn?.addEventListener("click", (event) => {
    if (cart.length === 0) event.preventDefault();
});

/* ===== TOP PRODUKTET E JAVËS ===== */
const WEEKLY_TOP_LIMIT = 4;
// Produkti që del te "Oferta e javës" në ballinë (Go Kart Lamborgini).
// Nëse mbaron stoku ose fshihet, del automatikisht produkti #1 i top javës.
const HERO_DEAL_PRODUCT_ID = "b6ede2c3-4d30-49d4-abb1-acd9dded120f";
let siteSettingsHeroDealId = "";
let weeklyTopTimer = null;

function pickWeeklyTopProducts(products, chosenIds = []) {
    const items = products
        .map((product, index) => {
            const price = Number(product.price);
            const oldPrice = Number(product.old_price || 0);
            const discount = oldPrice > price && oldPrice > 0 ? (oldPrice - price) / oldPrice : 0;
            return { product, index, price, oldPrice, discount, stock: Number(product.stock || 0) };
        })
        .filter((item) => item.stock > 0 && Number.isFinite(item.price));
    const ids = Array.isArray(chosenIds) ? chosenIds.map(String).filter(Boolean) : [];
    if (ids.length) {
        const chosen = ids
            .map((id) => items.find((item) => String(item.product.id) === id))
            .filter(Boolean);
        const rest = items
            .filter((item) => !chosen.includes(item))
            .sort((a, b) => (b.discount - a.discount) || (a.index - b.index));
        return [...chosen, ...rest].slice(0, WEEKLY_TOP_LIMIT);
    }
    return items
        .sort((a, b) => (b.discount - a.discount) || (a.index - b.index))
        .slice(0, WEEKLY_TOP_LIMIT);
}

function updateWeeklyTopCountdown() {
    const countdown = document.getElementById("weeklyTopCountdown");
    if (!countdown) return;
    const now = new Date();
    const end = new Date(now);
    end.setDate(now.getDate() + ((7 - now.getDay()) % 7));
    end.setHours(23, 59, 59, 999);
    const remaining = Math.max(0, end - now);
    const values = {
        days: Math.floor(remaining / 86400000),
        hours: Math.floor(remaining / 3600000) % 24,
        minutes: Math.floor(remaining / 60000) % 60
    };
    countdown.querySelectorAll("[data-unit]").forEach((element) => {
        const value = values[element.dataset.unit];
        element.textContent = element.dataset.unit === "days" ? value : String(value).padStart(2, "0");
    });
}

function renderWeeklyTop(products, chosenIds = []) {
    const section = document.getElementById("top-javes");
    const track = document.getElementById("weeklyTopTrack");
    if (!section || !track) return;

    const adminIds = Array.isArray(chosenIds) ? chosenIds.filter(Boolean) : [];
    const topProducts = pickWeeklyTopProducts(products || [], adminIds.length ? adminIds : [siteSettingsHeroDealId || HERO_DEAL_PRODUCT_ID]);
    if (topProducts.length < 1) {
        section.hidden = true;
        return;
    }

    track.innerHTML = topProducts.map((item, rank) => {
        const { product, index, price, oldPrice, discount, stock } = item;
        const image = window.OmiSupabase.getProductImages(product)[0] || "logo.png";
        const name = product.name || "";
        const lowStock = stock <= 5;
        return `
            <article class="weekly-top-card" data-grid-index="${index}">
                <div class="weekly-top-media">
                    <span class="weekly-top-rank">#${rank + 1}</span>
                    ${discount > 0 ? `<span class="weekly-top-discount">-${Math.round(discount * 100)}%</span>` : ""}
                    <img src="${escapeProductHtml(image)}" alt="${escapeProductHtml(name)}" loading="lazy" decoding="async" data-weekly-action="details" role="button" tabindex="0" />
                </div>
                <div class="weekly-top-body">
                    <h3>${escapeProductHtml(name)}</h3>
                    <div class="weekly-top-rating" aria-label="Vlerësim nga klientët">
                        <span aria-hidden="true">★★★★★</span>
                        <small>${lowStock ? `Vetëm ${stock} copë në stok` : "Bestseller i javës"}</small>
                    </div>
                    <div class="weekly-top-price">
                        ${discount > 0 ? `<del>${formatProductPrice(oldPrice)}</del>` : ""}
                        <strong>${formatProductPrice(price)}</strong>
                    </div>
                    <div class="weekly-top-actions">
                        <button class="weekly-top-buy" type="button" data-weekly-action="cart">Shto në shportë</button>
                        <button class="weekly-top-view" type="button" data-weekly-action="details" aria-label="Shiko detajet e ${escapeProductHtml(name)}">
                            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
                        </button>
                    </div>
                </div>
            </article>`;
    }).join("");

    track.querySelectorAll("img").forEach((image) => {
        image.addEventListener("error", () => {
            if (image.dataset.fallbackApplied) return;
            image.dataset.fallbackApplied = "true";
            image.src = "./favicon.png";
        }, { once: true });
    });

    const heroDealId = (siteSettingsHeroDealId || HERO_DEAL_PRODUCT_ID);
    const heroPick = pickWeeklyTopProducts(products || [], [heroDealId])[0];
    renderHeroDeal(!adminIds.length && heroPick && String(heroPick.product.id) === heroDealId ? heroPick : topProducts[0]);
    section.hidden = false;
    updateWeeklyTopCountdown();
    if (!weeklyTopTimer) weeklyTopTimer = setInterval(updateWeeklyTopCountdown, 30000);
}

function renderHeroDeal(item) {
    const deal = document.getElementById("heroDeal");
    if (!deal || !item) return;
    const image = window.OmiSupabase.getProductImages(item.product)[0] || "logo.png";
    const dealImage = document.getElementById("heroDealImage");
    dealImage.src = image;
    dealImage.alt = item.product.name || "";
    dealImage.addEventListener("error", () => { dealImage.src = "./favicon.png"; }, { once: true });
    document.getElementById("heroDealName").textContent = item.product.name || "";
    const discount = document.getElementById("heroDealDiscount");
    discount.textContent = item.discount > 0 ? `-${Math.round(item.discount * 100)}%` : "";
    discount.hidden = !(item.discount > 0);
    document.getElementById("heroDealOld").textContent = item.discount > 0 ? formatProductPrice(item.oldPrice) : "";
    document.getElementById("heroDealPrice").textContent = formatProductPrice(item.price);
    deal.setAttribute("aria-label", `Oferta e javës: ${item.product.name}, ${formatProductPrice(item.price)}`);
    deal.dataset.gridIndex = String(item.index);
    deal.hidden = false;
}

document.getElementById("heroDeal")?.addEventListener("click", (event) => {
    const deal = event.currentTarget;
    const gridCard = document.querySelectorAll("#productGrid .product")[Number(deal.dataset.gridIndex)];
    if (!gridCard) return;
    event.preventDefault();
    openProductDialog(gridCard);
});

function getWeeklyTopGridCard(element) {
    const card = element.closest(".weekly-top-card");
    if (!card) return null;
    return document.querySelectorAll("#productGrid .product")[Number(card.dataset.gridIndex)] || null;
}

document.getElementById("weeklyTopTrack")?.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-weekly-action]");
    if (!trigger) return;
    const gridCard = getWeeklyTopGridCard(trigger);
    if (!gridCard) return;
    if (trigger.dataset.weeklyAction === "cart") {
        if (addProductToCart(gridCard, 1)) {
            trigger.textContent = "U shtua ✓";
            setTimeout(() => { trigger.textContent = "Shto në shportë"; }, 900);
        }
    } else {
        openProductDialog(gridCard);
    }
});

document.getElementById("weeklyTopTrack")?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const image = event.target.closest("img[data-weekly-action]");
    if (!image) return;
    event.preventDefault();
    const gridCard = getWeeklyTopGridCard(image);
    if (gridCard) openProductDialog(gridCard);
});

renderCart();
setupProductSearch();
loadProductsFromSupabase();
