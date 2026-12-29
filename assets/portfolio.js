// Los enlaces de cancelación anteriores al portfolio apuntaban a la portada.
if (/^#cancelar=\d{13}\.[a-f0-9]{64}$/.test(location.hash)) {
  location.replace("/reserva/" + location.hash);
}

const filters = document.querySelector(".filters");
const projects = document.querySelectorAll("[data-tags]");
filters.hidden = false;
for (const button of filters.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    filters
      .querySelector('[aria-pressed="true"]')
      .setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    const tag = button.dataset.filter;
    for (const project of projects) {
      project.hidden = !!tag && !project.dataset.tags.split(" ").includes(tag);
    }
  });
}
