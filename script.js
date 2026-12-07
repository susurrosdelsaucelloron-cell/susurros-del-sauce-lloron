const contacts = [
  { elementId: "whatsapp-1", number: "59167599789" },
  { elementId: "whatsapp-2", number: "59171431153" },
];

const serviceSelect = document.querySelector("#service-select");
const serviceButtons = document.querySelectorAll(".service-choice");
const galleryConsultButtons = document.querySelectorAll(".gallery-consult");
const galleryTabs = [...document.querySelectorAll(".gallery-tab")];
const galleryPanels = [...document.querySelectorAll("[data-gallery-panel]")];
const picker = document.querySelector("[data-service-picker]");
const pickerTrigger = document.querySelector("#service-picker-trigger");
const pickerMenu = document.querySelector("#service-picker-menu");
const pickerValue = document.querySelector("#service-picker-value");
const pickerOptions = [...document.querySelectorAll(".service-picker__option")];

function buildMessage(service) {
  if (service === "Información general") {
    return "Hola, vengo desde la página web de Susurros del Sauce Llorón. Quisiera recibir información sobre sus servicios, disponibilidad y precios. Muchas gracias.";
  }

  return `Hola, vengo desde la página web de Susurros del Sauce Llorón. Quisiera consultar por ${service}. Me interesa conocer la disponibilidad, el precio y cómo reservar. Muchas gracias.`;
}

function updateWhatsAppLinks() {
  const message = encodeURIComponent(buildMessage(serviceSelect.value));

  contacts.forEach(({ elementId, number }) => {
    const link = document.querySelector(`#${elementId}`);
    link.href = `https://wa.me/${number}?text=${message}`;
  });
}

function chooseService(value) {
  serviceSelect.value = value;
  pickerValue.textContent = value;

  pickerOptions.forEach((option) => {
    const isSelected = option.dataset.value === value;
    option.classList.toggle("is-selected", isSelected);
    option.setAttribute("aria-selected", String(isSelected));
  });

  updateWhatsAppLinks();
}

function openPicker() {
  pickerMenu.hidden = false;
  picker.classList.add("is-open");
  pickerTrigger.setAttribute("aria-expanded", "true");
}

function closePicker({ restoreFocus = false } = {}) {
  pickerMenu.hidden = true;
  picker.classList.remove("is-open");
  pickerTrigger.setAttribute("aria-expanded", "false");
  if (restoreFocus) pickerTrigger.focus();
}

function moveOptionFocus(direction) {
  const activeIndex = pickerOptions.indexOf(document.activeElement);
  const selectedIndex = pickerOptions.findIndex((option) => option.classList.contains("is-selected"));
  const startIndex = activeIndex >= 0 ? activeIndex : selectedIndex;
  const nextIndex = (startIndex + direction + pickerOptions.length) % pickerOptions.length;
  pickerOptions[nextIndex].focus();
}

pickerTrigger.addEventListener("click", () => {
  if (pickerMenu.hidden) openPicker();
  else closePicker();
});

pickerTrigger.addEventListener("keydown", (event) => {
  if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
  event.preventDefault();
  openPicker();
  pickerOptions.find((option) => option.classList.contains("is-selected")).focus();
});

pickerMenu.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    moveOptionFocus(1);
  }
  if (event.key === "ArrowUp") {
    event.preventDefault();
    moveOptionFocus(-1);
  }
  if (event.key === "Home") {
    event.preventDefault();
    pickerOptions[0].focus();
  }
  if (event.key === "End") {
    event.preventDefault();
    pickerOptions.at(-1).focus();
  }
  if (event.key === "Escape") closePicker({ restoreFocus: true });
});

pickerOptions.forEach((option) => {
  option.addEventListener("click", () => {
    chooseService(option.dataset.value);
    closePicker({ restoreFocus: true });
  });
});

document.addEventListener("click", (event) => {
  if (!picker.contains(event.target) && !pickerMenu.hidden) closePicker();
});

function activateGallery(panelName, { focusTab = false } = {}) {
  galleryTabs.forEach((tab) => {
    const isActive = tab.dataset.panel === panelName;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
    if (isActive && focusTab) tab.focus();
  });

  galleryPanels.forEach((panel) => {
    const isActive = panel.dataset.galleryPanel === panelName;
    panel.hidden = !isActive;
    panel.classList.toggle("is-active", isActive);
  });
}

galleryTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateGallery(tab.dataset.panel));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();

    let nextIndex = index;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + galleryTabs.length) % galleryTabs.length;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % galleryTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = galleryTabs.length - 1;

    activateGallery(galleryTabs[nextIndex].dataset.panel, { focusTab: true });
  });
});

serviceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    chooseService(button.dataset.service);
    activateGallery(button.dataset.panel);
    document.querySelector("#miradas").scrollIntoView({ behavior: "smooth" });
  });
});

galleryConsultButtons.forEach((button) => {
  button.addEventListener("click", () => {
    chooseService(button.dataset.service);
    document.querySelector("#contacto").scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => pickerTrigger.focus({ preventScroll: true }), 650);
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
document.querySelector("#current-year").textContent = new Date().getFullYear();
chooseService("Información general");
