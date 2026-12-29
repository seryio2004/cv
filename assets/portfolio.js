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
filters.addEventListener("click", () => {
  document.querySelector("#proyectos sup").textContent =
    document.querySelectorAll("[data-tags]:not([hidden])").length;
});

const dialog = document.querySelector("dialog");
const video = dialog.querySelector("video");
const openFilm = document.querySelector("#open-film");
const films = [...document.querySelectorAll("[data-video]")];
let current = 0;
function playFilm(index) {
  current = (index + films.length) % films.length;
  const trigger = films[current];
  const title = trigger
    .getAttribute("aria-label")
    .replace("Ver tráiler de ", "");
  document.querySelector("#film-title").textContent =
    current + 1 + " / " + films.length + "　" + title;
  openFilm.href = video.src =
    "assets/trailers/" + trigger.dataset.video + ".mp4";
  if (!dialog.open) dialog.showModal();
  video.play().catch(() => {
    // The native controls allow manual playback when autoplay is unavailable.
  });
}
films.forEach((trigger, index) => (trigger.onclick = () => playFilm(index)));
const watch = document.querySelector("#watch");
watch.hidden = !films.length;
watch.onclick = () => playFilm(0);
document.querySelector("#back").onclick = () => playFilm(current - 1);
document.querySelector("#forward").onclick = () => playFilm(current + 1);
dialog.querySelector("button").onclick = () => dialog.close();
dialog.onclose = () => {
  video.pause();
  video.removeAttribute("src");
  video.load();
};
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
