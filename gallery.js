import { isSupabaseConfigured, supabase } from "./supabase-client.js";

const galleryContainers = [...document.querySelectorAll("[data-supabase-gallery]")];

function renderGallery(container, images) {
  if (!images.length) return;

  container.replaceChildren(
    ...images.slice(0, 3).map((item, index) => {
      const figure = document.createElement("figure");
      figure.className = `gallery-item${index === 0 ? " gallery-item--large" : ""}`;

      const image = document.createElement("img");
      image.src = item.image_url;
      image.alt = item.alt_text || item.title || "Imagen del servicio";
      image.loading = index === 0 ? "eager" : "lazy";
      figure.append(image);

      if (item.title) {
        const caption = document.createElement("figcaption");
        caption.textContent = item.title;
        figure.append(caption);
      }

      return figure;
    }),
  );
}

async function loadPublicGalleries() {
  if (!isSupabaseConfigured || !supabase || !galleryContainers.length) return;

  const { data, error } = await supabase
    .from("service_images")
    .select("service,title,alt_text,image_url,sort_order,created_at")
    .eq("active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.warn("No se pudieron cargar las imágenes públicas.", error.message);
    return;
  }

  galleryContainers.forEach((container) => {
    const service = container.dataset.supabaseGallery;
    renderGallery(container, data.filter((item) => item.service === service));
  });
}

loadPublicGalleries();
