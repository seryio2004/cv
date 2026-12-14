const form = document.getElementById("ahorro");
const number = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });
const result = form.querySelector("output");
form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", () => {
  const { volumen, antes, despues } = form.elements;
  const hours =
    (volumen.valueAsNumber * (antes.valueAsNumber - despues.valueAsNumber)) /
    60;
  if (!form.checkValidity() || !Number.isFinite(hours)) {
    result.value = "Completa los tres campos con valores válidos.";
    return;
  }
  const unit = Math.abs(hours) === 1 ? "hora" : "horas";
  result.value =
    hours === 0
      ? "Sin cambio en el tiempo mensual"
      : number.format(Math.abs(hours)) +
        " " +
        unit +
        (hours > 0 ? " de ahorro al mes" : " más de trabajo al mes");
});
