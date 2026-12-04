const track = document.getElementById("bannerTrack");
const prevButton = document.getElementById("prevBanner");
const nextButton = document.getElementById("nextBanner");
const carousel = document.getElementById("bannerCarousel");
const indicators = document.querySelectorAll("#bannerIndicators button");

const originalSlides = Array.from(track.children);
const totalSlides = originalSlides.length;

const firstClone = originalSlides[0].cloneNode(true);
const lastClone = originalSlides[totalSlides - 1].cloneNode(true);

track.appendChild(firstClone);
track.insertBefore(lastClone, originalSlides[0]);

let currentIndex = 1;
let autoSlide;
let isTransitioning = false;

track.style.transform = `translateX(-${currentIndex * 100}%)`;

function updateIndicators() {
  const activeIndex = (currentIndex - 1 + totalSlides) % totalSlides;

  indicators.forEach((indicator, index) => {
    const active = index === activeIndex;

    indicator.classList.toggle("w-6", active);
    indicator.classList.toggle("w-3", !active);
    indicator.classList.toggle("bg-white", active);
    indicator.classList.toggle("bg-white/60", !active);
  });
}

function moveSlide() {
  if (isTransitioning) return;

  isTransitioning = true;
  track.style.transition = "transform 700ms ease-in-out";
  track.style.transform = `translateX(-${currentIndex * 100}%)`;

  updateIndicators();
}

function nextSlide() {
  if (isTransitioning) return;

  currentIndex++;
  moveSlide();
}

function prevSlide() {
  if (isTransitioning) return;

  currentIndex--;
  moveSlide();
}

track.addEventListener("transitionend", () => {
  if (currentIndex === totalSlides + 1) {
    track.style.transition = "none";
    currentIndex = 1;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
  }

  if (currentIndex === 0) {
    track.style.transition = "none";
    currentIndex = totalSlides;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
  }

  updateIndicators();
  isTransitioning = false;
});

indicators.forEach((indicator) => {
  indicator.addEventListener("click", () => {
    if (isTransitioning) return;

    currentIndex = Number(indicator.dataset.slide) + 1;
    moveSlide();
    startAutoSlide();
  });
});

function startAutoSlide() {
  clearInterval(autoSlide);

  autoSlide = setInterval(() => {
    nextSlide();
  }, 4000);
}

nextButton.addEventListener("click", () => {
  nextSlide();
  startAutoSlide();
});

prevButton.addEventListener("click", () => {
  prevSlide();
  startAutoSlide();
});

carousel.addEventListener("mouseenter", () => {
  clearInterval(autoSlide);
});

carousel.addEventListener("mouseleave", () => {
  startAutoSlide();
});

updateIndicators();
startAutoSlide();

const USD_TO_IDR = 18379;

function formatPrice(price) {
  const priceInRupiah = Math.round(price * USD_TO_IDR);

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(priceInRupiah);
}

function createProductCard(product) {
  const productCard = document.createElement("div");
  productCard.className =
    "flex flex-col relative box-border flex-[1_1_16.667%] max-w-[16.667%] px-2";

  const productImage = document.createElement("img");
  productImage.src = product.image;
  productImage.className =
    "w-full aspect-square object-contain rounded";

  const productInfo = document.createElement("div");
  productInfo.className = "w-full h-[116px] flex flex-col";

  const productTitle = document.createElement("p");
  productTitle.textContent = product.title;
  productTitle.className =
    "text-xs font-normal mb-1 leading-[18px] tracking-[.1px] whitespace-pre-wrap line-clamp-2 text-[#212121]";

  const productRating = document.createElement("div");
  productRating.className =
    "flex items-center gap-1 mb-1 mt-2 text-xs text-gray-600 leading-[18px]";

  productRating.innerHTML = `
    <span class="text-yellow-500">★</span>
    <span>${product.rating.rate.toFixed(1)}</span>
    <span class="text-gray-400">(${product.rating.count} ulasan)</span>
  `;

  const productLocation = document.createElement("div");
  productLocation.textContent = "Kab. Indramayu";
  productLocation.className =
    "h-[17px] whitespace-nowrap text-ellipsis overflow-hidden flex flex-col text-[#6d7588] text-xs font-normal leading-4 tracking-[.1px]";

  const productPrice = document.createElement("p");
  productPrice.textContent = formatPrice(product.price);
  productPrice.className =
    "text-sm font-bold leading-[18px] tracking-[.2px] mr-[2px] mb-1.5 whitespace-nowrap text-[#212121]";

  productInfo.appendChild(productTitle);
  productInfo.appendChild(productPrice);
  productInfo.appendChild(productRating);
  productInfo.appendChild(productLocation);

  productCard.appendChild(productImage);
  productCard.appendChild(productInfo);

  return productCard;
}

fetch("https://fakestoreapi.com/products")
  .then((response) => response.json())
  .then((products) => {
    const categories = [
      "electronics",
      "women's clothing",
      "men's clothing",
      "jewelery",
    ];

    const categoryNames = {
      electronics: "Elektronik",
      "women's clothing": "Pakaian Wanita",
      "men's clothing": "Pakaian Pria",
      jewelery: "Perhiasan",
    };

    const categoriesContainer = document.getElementById(
      "categoriesContainer"
    );

    categories.forEach((category) => {
      const categorySection = document.createElement("section");
      categorySection.className = "mt-4";

      const categoryTitle = document.createElement("h2");
      categoryTitle.textContent = categoryNames[category] || category;
      categoryTitle.className =
        "text-xl font-bold whitespace-nowrap overflow-hidden text-ellipsis text-[#1E2025] opacity-[0.96] mr-[10px] max-w-[250px] leading-[26px] mb-4.5 mt-3";

      const categoryHeader = document.createElement("div");
      categoryHeader.className = "flex items-baseline";

      const productsGrid = document.createElement("div");
      productsGrid.className = "flex flex-wrap";

      const filteredProducts = products.filter(
        (product) => product.category === category
      );

      filteredProducts.forEach((product) => {
        const productCard = createProductCard(product);

        productsGrid.appendChild(productCard);
      });

      const minimumPrice = Math.min(
        ...filteredProducts.map((product) => product.price)
      );

      const categoryDescription = document.createElement("p");
      categoryDescription.textContent =
        `Mulai dari ${formatPrice(minimumPrice)}`;

      categoryDescription.className =
        "text-[14px] text-[#656C7B] whitespace-nowrap overflow-hidden text-ellipsis leading-[22px] max-w-[400px]";

const seeAll = document.createElement("span");
seeAll.textContent = "Lihat Semua";
seeAll.className =
  "ml-auto text-[#00AA5B] text-[0.857143rem] font-bold cursor-pointer";

      categoryHeader.appendChild(categoryTitle);
      categoryHeader.appendChild(categoryDescription);
      categoryHeader.appendChild(seeAll);

      categorySection.appendChild(categoryHeader);
      categorySection.appendChild(productsGrid);

      categoriesContainer.appendChild(categorySection);
    });
  });
