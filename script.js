const root = document.documentElement;
    const savedTheme = localStorage.getItem("woawlu-theme");
    if (savedTheme) {
      root.dataset.theme = savedTheme;
    }

    const themeToggle = document.getElementById("themeToggle");
    themeToggle.addEventListener("click", () => {
      const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = nextTheme;
      localStorage.setItem("woawlu-theme", nextTheme);
    });

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });
    navLinks.addEventListener("click", (event) => {
      if (event.target.matches("a")) {
        navLinks.classList.remove("is-open");
        menuToggle.setAttribute("aria-label", "Open menu");
      }
    });

    const loader = document.getElementById("loader");
    const loaderFill = document.getElementById("loaderFill");
    const loaderCount = document.getElementById("loaderCount");
    let progress = 0;
    const loadingTimer = setInterval(() => {
      progress += Math.ceil((100 - progress) / 8);
      if (progress >= 100) {
        progress = 100;
        clearInterval(loadingTimer);
        setTimeout(() => loader.classList.add("is-hidden"), 280);
      }
      loaderFill.style.width = `${progress}%`;
      loaderCount.textContent = `${progress}%`;
    }, 36);

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

    const canvas = document.getElementById("wavefield");
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let phase = 0;

    function resizeCanvas() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function drawWavefield() {
      ctx.clearRect(0, 0, width, height);
      const themeIsLight = root.dataset.theme === "light";
      const lines = 7;
      for (let i = 0; i < lines; i += 1) {
        const yBase = height * (0.18 + i * 0.115);
        const amplitude = 22 + i * 5;
        const hue = i % 3 === 0 ? "155,108,255" : i % 3 === 1 ? "245,204,82" : "72,213,196";
        ctx.beginPath();
        for (let x = -40; x <= width + 40; x += 18) {
          const y = yBase
            + Math.sin((x * 0.008) + phase + i * 0.6) * amplitude
            + Math.cos((x * 0.004) - phase * 0.7 + i) * 18;
          if (x === -40) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle = `rgba(${hue}, ${themeIsLight ? 0.16 : 0.22})`;
        ctx.lineWidth = 1.4 + i * 0.2;
        ctx.stroke();
      }
      phase += 0.006;
      if (!reduceMotion) {
        requestAnimationFrame(drawWavefield);
      }
    }

    resizeCanvas();
    drawWavefield();
    window.addEventListener("resize", resizeCanvas);

