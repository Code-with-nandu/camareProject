(() => {
  const body = document.body;
  const themeToggle = document.querySelector(".theme-toggle");
  const themeIcon = themeToggle.querySelector("i");
  const themeLabel = themeToggle.querySelector(".theme-label");
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".main-nav");
  const toast = document.querySelector("#kpi-toast");

  const savedTheme = localStorage.getItem("gsm-theme");
  if (savedTheme === "dark") body.classList.add("dark-mode");

  const updateThemeButton = () => {
    const dark = body.classList.contains("dark-mode");
    themeIcon.className = dark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    themeLabel.textContent = dark ? "Light mode" : "Dark mode";
    themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    document.querySelector('meta[name="theme-color"]').content = dark ? "#111522" : "#f5f7fb";
  };
  updateThemeButton();
  themeToggle.addEventListener("click", () => {
    body.classList.toggle("dark-mode");
    localStorage.setItem("gsm-theme", body.classList.contains("dark-mode") ? "dark" : "light");
    updateThemeButton();
  });

  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    menuToggle.querySelector("i").className = isOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars";
  });
  mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.querySelector("i").className = "fa-solid fa-bars";
  }));

  const counters = document.querySelectorAll(".counter");
  const countUp = (counter) => {
    const target = Number(counter.dataset.target);
    const duration = 1100;
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased).toLocaleString("en-IN");
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(countUp);
  }

  let toastTimer;
  document.querySelectorAll(".kpi-card").forEach((card) => {
    const showDetail = () => {
      toast.textContent = card.dataset.detail;
      toast.classList.add("show");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3000);
    };
    card.addEventListener("click", showDetail);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showDetail();
      }
    });
  });

  const search = document.querySelector("#component-search");
  const componentRows = [...document.querySelectorAll("#component-table tbody tr:not(.empty-row)")];
  const emptyRow = document.querySelector(".empty-row");
  const componentCount = document.querySelector("#component-count");
  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    componentRows.forEach((row) => {
      const match = row.textContent.toLowerCase().includes(query);
      row.hidden = !match;
      if (match) visible += 1;
    });
    emptyRow.hidden = visible !== 0;
    componentCount.textContent = `${visible} ${visible === 1 ? "component" : "components"}`;
  });

  document.querySelectorAll(".comparison-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".comparison-tab").forEach((otherTab) => {
        const selected = otherTab === tab;
        otherTab.classList.toggle("active", selected);
        otherTab.setAttribute("aria-selected", String(selected));
      });
      document.querySelectorAll(".comparison-panel").forEach((panel) => {
        panel.hidden = panel.id !== tab.dataset.panel;
      });
    });
  });

  const modal = document.querySelector("#digifort-modal");
  const closeModalButton = modal.querySelector(".modal-close");
  let lastFocusedElement;
  const openModal = () => {
    lastFocusedElement = document.activeElement;
    modal.hidden = false;
    closeModalButton.focus();
    document.addEventListener("keydown", handleModalKeydown);
  };
  const closeModal = () => {
    modal.hidden = true;
    document.removeEventListener("keydown", handleModalKeydown);
    if (lastFocusedElement) lastFocusedElement.focus();
  };
  const handleModalKeydown = (event) => {
    if (event.key === "Escape") closeModal();
    if (event.key === "Tab") {
      event.preventDefault();
      closeModalButton.focus();
    }
  };
  document.querySelectorAll("[data-open-modal]").forEach((button) => button.addEventListener("click", openModal));
  closeModalButton.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  const roadmapSteps = [
    {
      title: "Audit existing 500-camera CCTV infrastructure",
      copy: "Inventory camera locations, network health, recording capacity, retention, and current operational workflows to establish a reliable baseline.",
      icon: "fa-clipboard-check"
    },
    {
      title: "Check existing VMS licenses and Access Control hardware",
      copy: "Verify VMS editions, camera entitlements, renewal terms, controller models, reader interfaces, and integration capabilities before selecting a platform.",
      icon: "fa-magnifying-glass-chart"
    },
    {
      title: "Develop custom Sevak Management Application",
      copy: "Define the Sevak profile, roles, approval permissions, audit trail, and reporting needs for a secure HOD-facing web application.",
      icon: "fa-laptop-code"
    },
    {
      title: "Integrate RFID Card Readers with the database",
      copy: "Connect reader and controller events to the central Sevak records, validating card identifiers, event timestamps, and access mappings.",
      icon: "fa-address-card"
    },
    {
      title: "Implement Card Expiry, Extension, and Approval Tracking",
      copy: "Add expiry alerts, extension requests, approval workflows, validity history, and clear reporting for cards that need action.",
      icon: "fa-calendar-check"
    },
    {
      title: "Integrate camera events with the dashboard",
      copy: "Surface relevant camera events and links in the dashboard, then test event handling, permissions, and operational response with users.",
      icon: "fa-tower-broadcast"
    }
  ];
  const stepButtons = [...document.querySelectorAll(".step-button")];
  const stepPanel = document.querySelector("#step-panel");
  const detailIcon = document.querySelector(".detail-icon i");
  stepButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      stepButtons.forEach((otherButton) => {
        const selected = otherButton === button;
        otherButton.classList.toggle("active", selected);
        otherButton.setAttribute("aria-selected", String(selected));
      });
      const step = roadmapSteps[index];
      stepPanel.setAttribute("aria-labelledby", button.id);
      document.querySelector("#active-step-number").textContent = String(index + 1).padStart(2, "0");
      document.querySelector("#step-detail-title").textContent = step.title;
      document.querySelector("#step-detail-copy").textContent = step.copy;
      detailIcon.className = `fa-solid ${step.icon}`;
    });
  });

  document.querySelector("#current-year").textContent = new Date().getFullYear();
})();
