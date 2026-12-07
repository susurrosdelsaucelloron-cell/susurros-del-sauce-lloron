import { isSupabaseConfigured, supabase } from "./supabase-client.js";

const serviceNames = {
  tarot: "Lecturas de Tarot",
  henna: "Tatuajes con Henna",
  bisuteria: "Bisutería",
  esotericos: "Productos Esotéricos",
};

const setupNotice = document.querySelector("#setup-notice");
const loginView = document.querySelector("#login-view");
const loginForm = document.querySelector("#login-form");
const loginButton = document.querySelector("#login-submit");
const loginStatus = document.querySelector("#login-status");
const dashboard = document.querySelector("#dashboard");
const adminEmail = document.querySelector("#admin-email");
const logoutButton = document.querySelector("#logout-button");
const uploadForm = document.querySelector("#upload-form");
const uploadButton = document.querySelector("#upload-submit");
const uploadStatus = document.querySelector("#upload-status");
const fileInput = document.querySelector("#image-file");
const filePickerTitle = document.querySelector("#file-picker-title");
const imagePreview = document.querySelector("#image-preview");
const contentList = document.querySelector("#content-list");
const refreshButton = document.querySelector("#refresh-button");

let currentItems = [];
let previewUrl = "";

function setStatus(element, message = "", type = "") {
  element.textContent = message;
  element.className = `form-status${type ? ` is-${type}` : ""}`;
}

function setBusy(button, isBusy, busyLabel) {
  if (!button.dataset.label) button.dataset.label = button.textContent;
  button.disabled = isBusy;
  button.textContent = isBusy ? busyLabel : button.dataset.label;
}

function showLogin() {
  loginView.hidden = false;
  dashboard.hidden = true;
}

function showDashboard(user) {
  adminEmail.textContent = user.email || "cuenta autorizada";
  loginView.hidden = true;
  dashboard.hidden = false;
  loadContent();
}

async function verifyAdmin(user) {
  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

async function handleSession(session) {
  if (!session?.user) {
    showLogin();
    return;
  }

  try {
    const allowed = await verifyAdmin(session.user);
    if (!allowed) {
      await supabase.auth.signOut();
      setStatus(loginStatus, "Esta cuenta no tiene permisos de administración.", "error");
      showLogin();
      return;
    }
    showDashboard(session.user);
  } catch (error) {
    setStatus(loginStatus, `No se pudo validar el acceso: ${error.message}`, "error");
    showLogin();
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabase) return;

  setBusy(loginButton, true, "Verificando…");
  setStatus(loginStatus, "");

  const email = document.querySelector("#login-email").value.trim();
  const password = document.querySelector("#login-password").value;
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    setStatus(loginStatus, "No se pudo iniciar sesión. Revisa tus datos.", "error");
    setBusy(loginButton, false);
    return;
  }

  await handleSession(data.session);
  setBusy(loginButton, false);
});

logoutButton.addEventListener("click", async () => {
  await supabase.auth.signOut();
  showLogin();
  loginForm.reset();
});

fileInput.addEventListener("change", () => {
  const [file] = fileInput.files;
  if (previewUrl) URL.revokeObjectURL(previewUrl);

  if (!file) {
    imagePreview.hidden = true;
    filePickerTitle.textContent = "Elegir una imagen";
    return;
  }

  filePickerTitle.textContent = file.name;
  previewUrl = URL.createObjectURL(file);
  imagePreview.src = previewUrl;
  imagePreview.hidden = false;
});

function safeFileName(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const [file] = fileInput.files;

  if (!file) {
    setStatus(uploadStatus, "Selecciona una imagen.", "error");
    return;
  }

  if (file.size > 6 * 1024 * 1024) {
    setStatus(uploadStatus, "La imagen supera el límite de 6 MB.", "error");
    return;
  }

  const service = new FormData(uploadForm).get("service");
  const path = `${service}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
  setBusy(uploadButton, true, "Publicando…");
  setStatus(uploadStatus, "Subiendo imagen…");

  const { error: uploadError } = await supabase.storage.from("service-images").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });

  if (uploadError) {
    setStatus(uploadStatus, `No se pudo subir: ${uploadError.message}`, "error");
    setBusy(uploadButton, false);
    return;
  }

  const { data: publicUrlData } = supabase.storage.from("service-images").getPublicUrl(path);
  const payload = {
    service,
    title: document.querySelector("#image-title").value.trim(),
    alt_text: document.querySelector("#image-alt").value.trim(),
    sort_order: Number(document.querySelector("#image-order").value) || 0,
    active: document.querySelector("#image-active").checked,
    storage_path: path,
    image_url: publicUrlData.publicUrl,
  };

  const { error: insertError } = await supabase.from("service_images").insert(payload);

  if (insertError) {
    await supabase.storage.from("service-images").remove([path]);
    setStatus(uploadStatus, `No se pudo guardar el registro: ${insertError.message}`, "error");
    setBusy(uploadButton, false);
    return;
  }

  uploadForm.reset();
  document.querySelector('input[name="service"][value="tarot"]').checked = true;
  document.querySelector("#image-active").checked = true;
  imagePreview.hidden = true;
  imagePreview.removeAttribute("src");
  filePickerTitle.textContent = "Elegir una imagen";
  setStatus(uploadStatus, "Imagen publicada correctamente.", "success");
  setBusy(uploadButton, false);
  await loadContent();
});

function createItem(item) {
  const article = document.createElement("article");
  article.className = `content-item${item.active ? "" : " is-hidden-content"}`;
  article.dataset.id = item.id;

  const image = document.createElement("img");
  image.className = "content-item__image";
  image.src = item.image_url;
  image.alt = item.alt_text || item.title;
  image.loading = "lazy";

  const copy = document.createElement("div");
  copy.className = "content-item__copy";
  const service = document.createElement("small");
  service.textContent = `${serviceNames[item.service] || item.service} · Orden ${item.sort_order}`;
  const title = document.createElement("strong");
  title.textContent = item.title;
  const state = document.createElement("p");
  state.textContent = item.active ? "Visible en la página" : "Oculta en la página";
  copy.append(service, title, state);

  const actions = document.createElement("div");
  actions.className = "content-item__actions";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "pill-button pill-button--outline";
  toggle.dataset.action = "toggle";
  toggle.textContent = item.active ? "Ocultar" : "Mostrar";
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "pill-button pill-button--danger";
  remove.dataset.action = "delete";
  remove.textContent = "Eliminar";
  actions.append(toggle, remove);

  article.append(image, copy, actions);
  return article;
}

async function loadContent() {
  contentList.innerHTML = '<p class="empty-state">Cargando imágenes…</p>';
  const { data, error } = await supabase
    .from("service_images")
    .select("id,service,title,alt_text,image_url,storage_path,sort_order,active,created_at")
    .order("created_at", { ascending: false });

  if (error) {
    contentList.innerHTML = "";
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = `No se pudo cargar el contenido: ${error.message}`;
    contentList.append(message);
    return;
  }

  currentItems = data;
  contentList.replaceChildren(
    ...(data.length
      ? data.map(createItem)
      : [Object.assign(document.createElement("p"), { className: "empty-state", textContent: "Todavía no hay imágenes publicadas." })]),
  );
}

contentList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  const row = event.target.closest(".content-item");
  if (!button || !row) return;

  const item = currentItems.find((entry) => entry.id === row.dataset.id);
  if (!item) return;

  if (button.dataset.action === "toggle") {
    setBusy(button, true, "Guardando…");
    const { error } = await supabase.from("service_images").update({ active: !item.active }).eq("id", item.id);
    if (error) {
      window.alert(`No se pudo cambiar la visibilidad: ${error.message}`);
      setBusy(button, false);
      return;
    }
    await loadContent();
  }

  if (button.dataset.action === "delete") {
    const confirmed = window.confirm(`¿Eliminar “${item.title}”? Esta acción no se puede deshacer.`);
    if (!confirmed) return;

    setBusy(button, true, "Eliminando…");
    const { error: rowError } = await supabase.from("service_images").delete().eq("id", item.id);
    if (rowError) {
      window.alert(`No se pudo eliminar el registro: ${rowError.message}`);
      setBusy(button, false);
      return;
    }

    const { error: storageError } = await supabase.storage.from("service-images").remove([item.storage_path]);
    if (storageError) console.warn("El registro se eliminó, pero el archivo quedó en Storage.", storageError.message);
    await loadContent();
  }
});

refreshButton.addEventListener("click", loadContent);

if (!isSupabaseConfigured || !supabase) {
  setupNotice.hidden = false;
  loginButton.disabled = true;
  setStatus(loginStatus, "Configura Supabase para habilitar el acceso.", "error");
} else {
  const { data } = await supabase.auth.getSession();
  await handleSession(data.session);
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT") showLogin();
    if (event === "SIGNED_IN" && session) handleSession(session);
  });
}
