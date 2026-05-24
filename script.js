const radios = document.querySelectorAll("input[name='clase']");
const octetos = [o1, o2, o3, o4];

let claseSeleccionada = "";
let ipValidada = false;

const rangos = {
  A: { min: 0, max: 127, inicial: "0.0.0.0", final: "127.255.255.255", mascara: "255.0.0.0" },
  B: { min: 128, max: 191, inicial: "128.0.0.0", final: "191.255.255.255", mascara: "255.255.0.0" },
  C: { min: 192, max: 223, inicial: "192.0.0.0", final: "223.255.255.255", mascara: "255.255.255.0" }
};

function mensaje(texto) {
  toast.textContent = texto;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

function soloNumeros(input) {
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, input.maxLength || 3);
  });
}

[...octetos, cantidad].forEach(soloNumeros);

function limpiarTabla(texto = "Aún no hay direcciones generadas.") {
  tablaResultados.innerHTML = `<tr><td colspan="6" class="empty">${texto}</td></tr>`;
  contador.textContent = "0 resultados";
}

radios.forEach(radio => {
  radio.addEventListener("change", () => {
    claseSeleccionada = radio.value;
    ipValidada = false;

    const clase = rangos[claseSeleccionada];

    rangoInicial.value = clase.inicial;
    rangoFinal.value = clase.final;

    octetos.forEach(input => {
      input.disabled = false;
      input.value = "";
    });

    cantidad.value = "";
    cantidad.disabled = true;
    validar.disabled = false;
    generar.disabled = true;
    borrar.disabled = false;

    limpiarTabla();

    mensaje(`Clase ${claseSeleccionada} activada. Ingresa la dirección IP.`);
    o1.focus();
  });
});

validar.addEventListener("click", () => {
  if (!claseSeleccionada) {
    mensaje("Selecciona primero una clase.");
    return;
  }

  const valores = octetos.map(input => input.value.trim());

  for (let i = 0; i < valores.length; i++) {
    if (valores[i] === "") {
      mensaje(`Completa el octeto ${i + 1}.`);
      octetos[i].focus();
      return;
    }

    const numero = Number(valores[i]);

    if (numero < 0 || numero > 255) {
      mensaje(`El octeto ${i + 1} debe estar entre 0 y 255.`);
      octetos[i].value = "";
      octetos[i].focus();
      return;
    }
  }

  const nums = valores.map(Number);
  const clase = rangos[claseSeleccionada];

  if (nums[0] < clase.min || nums[0] > clase.max) {
    mensaje(`La IP no pertenece a la Clase ${claseSeleccionada}.`);
    o1.value = "";
    o1.focus();
    return;
  }

  ipValidada = true;

  octetos.forEach(input => input.disabled = true);
  radios.forEach(radio => radio.disabled = true);

  validar.disabled = true;
  cantidad.disabled = false;
  generar.disabled = false;

  mensaje("IP validada correctamente. Ahora escribe la cantidad.");
  cantidad.focus();
});

generar.addEventListener("click", () => {
  if (!ipValidada) {
    mensaje("Valida la IP antes de generar.");
    return;
  }

  const total = Number(cantidad.value);

  if (!total || total <= 0) {
    mensaje("Ingresa una cantidad válida.");
    cantidad.focus();
    return;
  }

  const base = octetos.map(input => Number(input.value));
  const clase = rangos[claseSeleccionada];

  tablaResultados.innerHTML = "";

  for (let i = 0; i < total; i++) {
    const avance = base[3] + i;
    const extraTercer = Math.floor(avance / 256);
    const cuarto = avance % 256;

    const n1 = base[0];
    const n2 = base[1];
    const n3 = base[2] + extraTercer;

    const ip = `${n1}.${n2}.${n3}.${cuarto}`;
    const red = `${n1}.${n2}.${n3}.0`;
    const broadcast = `${n1}.${n2}.${n3}.255`;

    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${i + 1}</td>
      <td class="ip-text">${ip}</td>
      <td>${clase.mascara}</td>
      <td>${red}</td>
      <td>${broadcast}</td>
      <td class="estado">Válida</td>
    `;

    tablaResultados.appendChild(fila);
  }

  contador.textContent = `${total} resultados`;
  generar.disabled = true;
  cantidad.disabled = true;

  mensaje("Direcciones generadas correctamente.");
});

borrar.addEventListener("click", () => {
  claseSeleccionada = "";
  ipValidada = false;

  radios.forEach(radio => {
    radio.checked = false;
    radio.disabled = false;
  });

  octetos.forEach(input => {
    input.value = "";
    input.disabled = true;
  });

  rangoInicial.value = "";
  rangoFinal.value = "";
  cantidad.value = "";
  cantidad.disabled = true;

  validar.disabled = true;
  generar.disabled = true;
  borrar.disabled = true;

  limpiarTabla();
  mensaje("Formulario limpio. Puedes comenzar otra vez.");
});

salir.addEventListener("click", () => {
  location.reload();
});
