(function () {
  const screens = Array.from(document.querySelectorAll(".screen"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  let currentStep = 0;
  let isTransitioning = false;

  // ============================================================
  // 1. CARGAR CONTENIDO DESDE CONFIG.JS
  // ============================================================
  function hydrateContent() {
    if (typeof CONFIG === "undefined") return;

    document.title = CONFIG.tituloPestana;

    // Pantalla 1: Intro
    const introTitle = document.getElementById("intro-title");
    const introSuffix = CONFIG.intro.emojiTitulo
      ? ` <span class="emoji">${escapeHtml(CONFIG.intro.emojiTitulo)}</span>`
      : "";
    introTitle.innerHTML = `${escapeHtml(CONFIG.intro.titulo)}${introSuffix}`;
    const introKaomoji = document.getElementById("intro-kaomoji");
    if (introKaomoji) {
      introKaomoji.textContent = CONFIG.intro.kaomoji || "";
    }
    document.getElementById("intro-subtitle").textContent = CONFIG.intro.subtitulo;
    document.getElementById("btn-to-memories").textContent = CONFIG.intro.boton;

    // Pantalla 2: Fotos
    const memoriesTitle = document.getElementById("memories-title");
    const memoriesSuffix = CONFIG.recuerdos.emojiTitulo
      ? ` <span class="emoji">${escapeHtml(CONFIG.recuerdos.emojiTitulo)}</span>`
      : "";
    memoriesTitle.innerHTML = `${escapeHtml(CONFIG.recuerdos.titulo)}${memoriesSuffix}`;
    document.getElementById("btn-to-envelope").textContent = CONFIG.recuerdos.boton;
    renderPolaroids(CONFIG.recuerdos.fotos);

    // Pantalla 3: Sobre (botón directo "Ver carta")
    document.getElementById("envelope-text").textContent = CONFIG.sobre.texto;
    document.getElementById("btn-open-letter").textContent = CONFIG.sobre.boton;

    // Pantalla 4: Carta
    document.getElementById("letter-title").textContent = CONFIG.carta.titulo;
    const letterHearts = document.getElementById("letter-hearts");
    if (letterHearts) {
      letterHearts.textContent = CONFIG.carta.corazones || "";
      letterHearts.hidden = !CONFIG.carta.corazones;
    }
    document.getElementById("btn-restart").textContent = CONFIG.carta.botonFinal;

    const letterBody = document.getElementById("letter-body");
    letterBody.innerHTML = "";
    CONFIG.carta.parrafos.forEach((texto) => {
      const p = document.createElement("p");
      p.textContent = texto;
      letterBody.appendChild(p);
    });
    if (CONFIG.carta.firma) {
      const firmaEl = document.createElement("p");
      firmaEl.className = "letter-signature";
      firmaEl.textContent = CONFIG.carta.firma;
      letterBody.appendChild(firmaEl);
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ============================================================
  // 2. POLAROIDS CON RESPALDO BONITO SI AÚN NO HAY FOTOS
  // ============================================================
  function renderPolaroids(fotos) {
    const grid = document.getElementById("polaroidGrid");
    grid.innerHTML = "";

    fotos.forEach((foto, index) => {
      const card = document.createElement("figure");
      card.className = "polaroid-card";
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", foto.caption || `Foto ${index + 1}`);

      const frame = document.createElement("div");
      frame.className = "polaroid-frame";

      const img = document.createElement("img");
      img.src = foto.src;
      img.alt = foto.alt || foto.caption || `Recuerdo ${index + 1}`;
      img.loading = "lazy";

      let imageLoaded = false;

      img.addEventListener("load", () => {
        imageLoaded = true;
      });

      img.addEventListener("error", () => {
        imageLoaded = false;
        frame.innerHTML = `
          <div class="polaroid-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="3"></rect>
              <circle cx="8.5" cy="9.5" r="1.5"></circle>
              <path d="M21 15l-4.5-4.5a1.5 1.5 0 0 0-2.1 0L7 18"></path>
            </svg>
            <span>${escapeHtml(foto.caption || `Foto ${index + 1}`)}</span>
            <small>${escapeHtml(foto.src)}</small>
          </div>
        `;
      });

      frame.appendChild(img);
      card.appendChild(frame);

      if (foto.caption) {
        const caption = document.createElement("figcaption");
        caption.className = "polaroid-caption";
        caption.textContent = foto.caption;
        card.appendChild(caption);
      }

      const openPreview = () => {
        if (imageLoaded) {
          openLightbox(foto.src, foto.caption || "");
        }
      };

      card.addEventListener("click", openPreview);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openPreview();
        }
      });

      grid.appendChild(card);
    });
  }

  // ============================================================
  // 3. LIGHTBOX PARA VER FOTOS EN GRANDE
  // ============================================================
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    lightboxCaption.textContent = caption;
    lightboxCaption.style.display = caption ? "block" : "none";
    lightbox.hidden = false;
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = "";
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxBackdrop.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });

  // ============================================================
  // 4. NAVEGACIÓN ENTRE PANTALLAS
  // ============================================================
  function goToStep(nextStep) {
    if (isTransitioning || nextStep === currentStep) return;
    if (nextStep < 0 || nextStep >= screens.length) return;

    isTransitioning = true;
    const prevScreen = screens[currentStep];
    const nextScreen = screens[nextStep];

    prevScreen.classList.remove("active");
    prevScreen.classList.add("leaving");

    setTimeout(() => {
      prevScreen.hidden = true;
      prevScreen.classList.remove("leaving");

      nextScreen.hidden = false;
      // Forzar reflujo para disparar transición CSS suavemente
      void nextScreen.offsetWidth;
      nextScreen.classList.add("active");

      currentStep = nextStep;
      updateDots();
      window.scrollTo({ top: 0, behavior: "smooth" });
      isTransitioning = false;
    }, 280);
  }

  function updateDots() {
    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentStep);
      dot.setAttribute("aria-current", idx === currentStep ? "step" : "false");
    });
  }

  document.getElementById("btn-to-memories").addEventListener("click", () => {
    goToStep(1);
  });

  document.getElementById("btn-to-envelope").addEventListener("click", () => {
    goToStep(2);
  });

  document.getElementById("btn-open-letter").addEventListener("click", (e) => {
    spawnHeartBurst(e.currentTarget);
    goToStep(3);
  });

  document.getElementById("btn-restart").addEventListener("click", () => {
    goToStep(0);
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = Number(dot.dataset.goto);
      goToStep(target);
    });
  });

  // ============================================================
  // 5. ESTALLIDO SUAVE DE CORAZONES AL ABRIR LA CARTA
  // ============================================================
  function spawnHeartBurst(anchorEl) {
    const rect = anchorEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const symbols = ["💙", "🩵", "✨", "💙", "🤍"];

    for (let i = 0; i < 12; i++) {
      const el = document.createElement("span");
      el.className = "burst-heart";
      el.textContent = symbols[i % symbols.length];

      const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.4;
      const dist = 55 + Math.random() * 65;
      const bx = Math.cos(angle) * dist;
      const by = Math.sin(angle) * dist - 20;

      el.style.left = `${cx}px`;
      el.style.top = `${cy}px`;
      el.style.setProperty("--bx", `${bx.toFixed(1)}px`);
      el.style.setProperty("--by", `${by.toFixed(1)}px`);
      el.style.setProperty("--brot", `${((Math.random() - 0.5) * 50).toFixed(0)}deg`);

      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1000);
    }
  }

  // ============================================================
  // 6. FONDO AMBIENTAL (CORAZONES AZUL PASTEL + SILUETAS KAWAII)
  // ============================================================
  function createAmbientItems() {
    const container = document.getElementById("ambientBg");

    const heartSvg = (color, uid) => `
      <svg width="34" height="34" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="hg-${uid}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.7"/>
            <stop offset="55%" stop-color="${color}" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#5D87EB" stop-opacity="0.95"/>
          </radialGradient>
        </defs>
        <path d="M18 31C18 31 5 22.8 5 13.4C5 8.8 8.6 5.5 12.8 5.5C15.4 5.5 17.2 7 18 8.8C18.8 7 20.6 5.5 23.2 5.5C27.4 5.5 31 8.8 31 13.4C31 22.8 18 31 18 31Z" fill="url(#hg-${uid})"/>
      </svg>
    `;

    const kawaiiSilhouetteSvg = `
      <svg width="48" height="48" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 24C16 15 20 11 25 14C28 16 29 19 29 21" fill="#FFFFFF" stroke="#B7C6E6" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M46 24C48 15 44 11 39 14C36 16 35 19 35 21" fill="#FFFFFF" stroke="#B7C6E6" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="32" cy="36" rx="19" ry="16" fill="#FFFFFF" stroke="#B7C6E6" stroke-width="2.2"/>
        <circle cx="25" cy="35" r="2.1" fill="#A6B7DC"/>
        <circle cx="39" cy="35" r="2.1" fill="#A6B7DC"/>
        <path d="M29 40C30.2 42 31.4 42 32 40.3C32.6 42 33.8 42 35 40" stroke="#A6B7DC" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;

    const itemsCount = 16;
    const blueShades = ["#8BB1FF", "#A3C2FF", "#7BA3F7", "#B8D0FF"];

    for (let i = 0; i < itemsCount; i++) {
      const node = document.createElement("div");
      node.className = "float-item";

      const isSilhouette = i % 3 === 0;
      node.innerHTML = isSilhouette
        ? kawaiiSilhouetteSvg
        : heartSvg(blueShades[i % blueShades.length], i);

      const left = (i / itemsCount) * 96 + Math.random() * 4;
      const duration = 14 + Math.random() * 14;
      const delay = -Math.random() * duration;
      const scale = isSilhouette ? 0.8 + Math.random() * 0.45 : 0.65 + Math.random() * 0.6;
      const maxOpacity = isSilhouette ? 0.34 : 0.28 + Math.random() * 0.16;

      node.style.left = `${left.toFixed(1)}%`;
      node.style.animationDuration = `${duration.toFixed(1)}s`;
      node.style.animationDelay = `${delay.toFixed(1)}s`;
      node.style.setProperty("--scale", scale.toFixed(2));
      node.style.setProperty("--max-opacity", maxOpacity.toFixed(2));
      node.style.setProperty("--drift-x", `${((Math.random() - 0.5) * 44).toFixed(0)}px`);
      node.style.setProperty("--drift-end", `${((Math.random() - 0.5) * 38).toFixed(0)}px`);
      node.style.setProperty("--rot-start", `${((Math.random() - 0.5) * 24).toFixed(0)}deg`);
      node.style.setProperty("--rot-mid", `${((Math.random() - 0.5) * 24).toFixed(0)}deg`);
      node.style.setProperty("--rot-end", `${((Math.random() - 0.5) * 24).toFixed(0)}deg`);

      container.appendChild(node);
    }
  }

  hydrateContent();
  createAmbientItems();
})();
