document.addEventListener("DOMContentLoaded", () => {
  const loader = document.getElementById("loader");
  window.addEventListener("load", () => setTimeout(() => loader?.classList.add("hide"), 250));
  setTimeout(() => loader?.classList.add("hide"), 2500);

  const navbar = document.getElementById("navbar");
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = [...document.querySelectorAll(".nav-link")];

  const closeMenu = () => {
    navMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  };
  menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.forEach(link => link.addEventListener("click", closeMenu));

  const updateNavbar = () => navbar.classList.toggle("scrolled", window.scrollY > 25);
  updateNavbar();
  window.addEventListener("scroll", updateNavbar, { passive: true });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  const sections = [...document.querySelectorAll("main section[id]")];
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach(section => sectionObserver.observe(section));

  const filterButtons = [...document.querySelectorAll(".filter-btn")];
  const artCards = [...document.querySelectorAll(".art-card")];
  filterButtons.forEach(button => button.addEventListener("click", () => {
    filterButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    artCards.forEach(card => card.classList.toggle("hide", filter !== "all" && card.dataset.category !== filter));
  }));

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const artworkButtons = [...document.querySelectorAll(".art-image")];
  let currentIndex = 0;
  const visibleArtwork = () => artworkButtons.filter(button => !button.closest(".art-card").classList.contains("hide"));
  const showArtwork = index => {
    const items = visibleArtwork();
    if (!items.length) return;
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    const bg = getComputedStyle(item).backgroundImage;
    const match = bg.match(/url\\(["']?(.*?)["']?\\)/);
    if (!match) return;
    lightboxImage.src = match[1];
    lightboxImage.alt = item.dataset.title;
    lightboxCaption.textContent = `${item.dataset.title} — ${item.dataset.categoryLabel}`;
  };
  const openLightbox = button => {
    const items = visibleArtwork();
    currentIndex = items.indexOf(button);
    showArtwork(currentIndex);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };
  artworkButtons.forEach(button => button.addEventListener("click", () => openLightbox(button)));
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrev").addEventListener("click", () => showArtwork(currentIndex - 1));
  document.getElementById("lightboxNext").addEventListener("click", () => showArtwork(currentIndex + 1));
  lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", event => {
    if (!lightbox.classList.contains("open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showArtwork(currentIndex - 1);
    if (event.key === "ArrowRight") showArtwork(currentIndex + 1);
  });

  const orderForm = document.getElementById("orderForm");
  const toast = document.getElementById("toast");
  const whatsappNumber = "6281234567890"; // GANTI dengan nomor WhatsApp tujuan, gunakan kode negara tanpa tanda +
  let toastTimer;
  const showToast = message => {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  };
  orderForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!orderForm.reportValidity()) return;
    const name = document.getElementById("customerName").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const artType = document.getElementById("artType").value;
    const message = document.getElementById("orderMessage").value.trim();
    const text = [
      "Halo ART.DISMA, saya ingin bertanya mengenai karya seni.",
      "",
      `Nama: ${name}`,
      email ? `Email: ${email}` : "",
      `Kategori karya: ${artType}`,
      `Pesan: ${message}`
    ].filter(Boolean).join("\\n");
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    showToast("Pesan disiapkan. Lanjutkan pengiriman melalui WhatsApp.");
  });

  document.getElementById("year").textContent = new Date().getFullYear();
});
