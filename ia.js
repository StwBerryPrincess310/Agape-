/* NIVEL 5: INTELIGENCIA ARTIFICIAL (Teachable Machine) */

const URL_MODELO = "https://teachablemachine.withgoogle.com/models/WC6RPZcOF/";

/* IMPORTANTE:
   Los nombres de la izquierda deben ser EXACTAMENTE iguales
   a los nombres de las clases de Teachable Machine.
   Revisá especialmente tildes, mayúsculas y espacios. */
const clasesIA = {
  "Cookie": 1,
  "Macarons": 2,
  "Porcion de Tarta": 3,
  "Tostado Clásico": 4,
  "Café con Leche": 5,
  "Té": 6,
  "Capuchino": 7,
  "Nada": null
};

const CONFIANZA_MINIMA = 0.8;
const RESENAS_DE_EJEMPLO = true;

const resenas = {
  1: [
    {
      autor: "Valentina G.",
      estrellas: 5,
      texto: "Crujiente por fuera y suave por dentro, con arándanos dulces en cada bocado. ¡Imposible comer solo una!"
    },
    {
      autor: "Joaquín L.",
      estrellas: 5,
      texto: "La combinación perfecta entre una cookie casera y el toque frutal de los arándanos. Excelente."
    }
  ],
  2: [
    {
      autor: "Lucía F.",
      estrellas: 5,
      texto: "Delicados, con una textura suave y un relleno que se deshace en la boca. Un capricho hermoso."
    },
    {
      autor: "Martín A.",
      estrellas: 5,
      texto: "Muy bien logrados: crocantes por fuera, cremosos por dentro y con sabores muy ricos."
    }
  ],
  3: [
    {
      autor: "Sofía P.",
      estrellas: 5,
      texto: "Porción generosa, fresca y con un sabor casero espectacular. Ideal para acompañar un café."
    },
    {
      autor: "Diego C.",
      estrellas: 4,
      texto: "La torta estaba húmeda y deliciosa; se nota la calidad de los ingredientes. Volvería a pedirla."
    }
  ],
  4: [
    {
      autor: "Tomás R.",
      estrellas: 5,
      texto: "Pan crocante, bien tostado y con un relleno abundante. Un clásico que nunca falla."
    },
    {
      autor: "Mariana S.",
      estrellas: 5,
      texto: "Simple, rico y perfecto para cualquier momento del día. Muy buena relación sabor-porción."
    }
  ],
  5: [
    {
      autor: "Martín R.",
      estrellas: 5,
      texto: "Café suave, cremoso y bien equilibrado. El acompañamiento ideal para la merienda."
    },
    {
      autor: "Paula V.",
      estrellas: 5,
      texto: "Riquísimo y bien servido: el café se nota de buena calidad y la leche está en su punto."
    }
  ],
  6: [
    {
      autor: "Gonzalo T.",
      estrellas: 5,
      texto: "Buena variedad y una infusión aromática, perfecta para relajarse. Muy recomendable."
    },
    {
      autor: "Romina L.",
      estrellas: 4,
      texto: "El té llegó bien caliente y con un sabor intenso y agradable. Una opción excelente para acompañar algo dulce."
    }
  ],
  7: [
    {
      autor: "Florencia D.",
      estrellas: 5,
      texto: "Espuma cremosa, café intenso y un equilibrio perfecto. Uno de los mejores capuchinos que probé."
    },
    {
      autor: "Agustín M.",
      estrellas: 4,
      texto: "Rico, bien presentado y con ese toque justo de canela. Ideal para empezar el día."
    }
  ]
};

const iaEstado = document.getElementById("ia-estado");
const iaVisor = document.getElementById("ia-visor");
const iaBarras = document.getElementById("ia-barras");
const iaResultado = document.getElementById("ia-resultado");
const iaArchivo = document.getElementById("ia-archivo");
const btnCamara = document.getElementById("btn-camara");
const btnFoto = document.getElementById("btn-foto");
const iaDemo = document.getElementById("ia-demo");

const modoDemo = URL_MODELO.trim() === "";
let modelo = null;
let webcam = null;
let camaraEncendida = false;
let ultimaClaseMostrada = "";

async function cargarModelo() {
  if (modelo) return modelo;

  if (typeof tmImage === "undefined") {
    throw new Error("No se pudo cargar la librería de Teachable Machine. Revisá tu conexión a internet.");
  }

  let url = URL_MODELO.trim();
  if (!url.endsWith("/")) url += "/";

  iaEstado.textContent = "Cargando el modelo… ⏳";

  modelo = await tmImage.load(
    url + "model.json",
    url + "metadata.json"
  );

  iaEstado.textContent = "Modelo listo ✅";
  return modelo;
}

function mostrarBarras(predicciones) {
  for (const p of predicciones) {
    let fila = iaBarras.querySelector('[data-clase="' + p.className + '"]');

    if (!fila) {
      fila = document.createElement("div");
      fila.className = "ia-fila";
      fila.dataset.clase = p.className;

      fila.innerHTML =
        '<span class="ia-nombre">' + p.className + "</span>" +
        '<span class="ia-pista"><span class="ia-relleno"></span></span>' +
        '<span class="ia-porcentaje">0%</span>';

      iaBarras.appendChild(fila);
    }

    const porcentaje = Math.round(p.probability * 100);

    fila.querySelector(".ia-relleno").style.width = porcentaje + "%";
    fila.querySelector(".ia-porcentaje").textContent = porcentaje + "%";
  }
}

function mostrarResultado(predicciones) {
  const mejor = predicciones.reduce(function (a, b) {
    return a.probability > b.probability ? a : b;
  });

  iaBarras.querySelectorAll(".ia-fila").forEach(function (fila) {
    fila.classList.toggle(
      "ganadora",
      fila.dataset.clase === mejor.className
    );
  });

  let clave;
  const id = clasesIA[mejor.className];

  if (mejor.probability < CONFIANZA_MINIMA) {
    clave = "duda";
  } else if (id === null || id === undefined) {
    clave = "nada:" + mejor.className;
  } else {
    clave = "producto:" + id;
  }

  if (clave === ultimaClaseMostrada) return;
  ultimaClaseMostrada = clave;

  if (clave === "duda") {
    iaResultado.innerHTML =
      '<p class="ia-aviso">🤔 No estoy seguro. Acercá el producto o probá con más luz.</p>';
    return;
  }

  if (clave.startsWith("nada")) {
    iaResultado.innerHTML =
      '<p class="ia-aviso">👀 No veo ningún producto. Mostrame uno.</p>';
    return;
  }

  const producto = productById(id);

  if (!producto) {
    iaResultado.innerHTML =
      '<p class="ia-aviso">⚠️ La clase "' + mejor.className +
      '" apunta al id ' + id + ", pero ese producto no existe en el catálogo.</p>";
    return;
  }

  iaResultado.innerHTML =
    '<div class="ia-tarjeta">' +
      '<div class="emoji">' +
        '<img src="' + producto.imagen + '" alt="' + producto.nombre + '" width="90" style="image-rendering: pixelated;">' +
      "</div>" +
      "<div>" +
        '<p class="ia-etiqueta">Detectamos</p>' +
        "<h3>" + producto.nombre + "</h3>" +
        '<p class="descripcion">' + producto.descripcion + "</p>" +
        '<p class="precio">' + money(producto.precio) + "</p>" +
        '<button class="btn" data-ia-id="' + producto.id + '">Agregar al pedido</button>' +
      "</div>" +
    "</div>" +
    armarResenas(producto.id);
}

function dibujarEstrellas(cantidad) {
  const llenas = Math.round(cantidad);
  return "★".repeat(llenas) + "☆".repeat(5 - llenas);
}

function armarResenas(id) {
  const lista = resenas[id];

  if (!lista || lista.length === 0) {
    return '<p class="ia-aviso">Este producto todavía no tiene reseñas.</p>';
  }

  let suma = 0;

  for (const r of lista) {
    suma += r.estrellas;
  }

  const promedio = suma / lista.length;

  let html =
    '<div class="ia-resenas">' +
      '<div class="ia-resenas-cabecera">' +
        '<span class="estrellas" aria-label="' + promedio.toFixed(1) + ' de 5 estrellas">' +
          dibujarEstrellas(promedio) +
        "</span>" +
        "<strong>" + promedio.toFixed(1).replace(".", ",") + "</strong>" +
        "<span>(" + lista.length + " opiniones)</span>" +
        (RESENAS_DE_EJEMPLO ? '<span class="ia-ejemplo">Reseñas de ejemplo</span>' : "") +
      "</div>";

  for (const r of lista) {
    html +=
      '<blockquote class="ia-resena">' +
        '<span class="estrellas" aria-label="' + r.estrellas + ' de 5 estrellas">' +
          dibujarEstrellas(r.estrellas) +
        "</span>" +
        "<p>“" + r.texto + "”</p>" +
        "<cite>— " + r.autor + "</cite>" +
      "</blockquote>";
  }

  return html + "</div>";
}

async function predecir(elemento) {
  const predicciones = await modelo.predict(elemento);
  mostrarBarras(predicciones);
  mostrarResultado(predicciones);
}

async function bucleCamara() {
  if (!camaraEncendida) return;

  webcam.update();
  await predecir(webcam.canvas);

  requestAnimationFrame(bucleCamara);
}

btnCamara.addEventListener("click", async function () {
  if (camaraEncendida) {
    camaraEncendida = false;
    webcam.stop();

    btnCamara.textContent = "📷 Usar cámara";
    iaEstado.textContent = "Cámara apagada.";
    return;
  }

  try {
    await cargarModelo();

    iaEstado.textContent = "Pidiendo permiso para la cámara…";

    webcam = new tmImage.Webcam(300, 300, true);
    await webcam.setup();
    await webcam.play();

    iaVisor.innerHTML = "";
    iaVisor.appendChild(webcam.canvas);

    camaraEncendida = true;
    btnCamara.textContent = "⏹ Apagar cámara";
    iaEstado.textContent = "Mostrale un producto a la cámara 🎥";

    bucleCamara();
  } catch (error) {
    iaEstado.textContent =
      "❌ " + (error.message || "No se pudo usar la cámara. Revisá los permisos del navegador.");
  }
});

btnFoto.addEventListener("click", function () {
  iaArchivo.click();
});

iaArchivo.addEventListener("change", async function () {
  const archivo = iaArchivo.files[0];

  if (!archivo) return;

  if (camaraEncendida) {
    btnCamara.click();
  }

  const img = document.createElement("img");
  img.alt = "Foto subida";
  img.src = URL.createObjectURL(archivo);

  iaVisor.innerHTML = "";
  iaVisor.appendChild(img);

  img.onload = async function () {
    try {
      await cargarModelo();

      ultimaClaseMostrada = "";
      await predecir(img);

      iaEstado.textContent = "Listo ✅ Probá con otra foto si querés.";
    } catch (error) {
      iaEstado.textContent = "❌ " + error.message;
    }
  };

  iaArchivo.value = "";
});

iaResultado.addEventListener("click", function (evento) {
  const id = evento.target.dataset.iaId;

  if (id) {
    addToCart(Number(id));
    evento.target.textContent = "✅ Agregado";
  }
});

function simularPredicciones(claseElegida) {
  const nombres = Object.keys(clasesIA);
  const confianza = 0.85 + Math.random() * 0.12;

  const azar = nombres.map(function () {
    return Math.random();
  });

  let sumaOtras = 0;

  nombres.forEach(function (nombre, i) {
    if (nombre !== claseElegida) {
      sumaOtras += azar[i];
    }
  });

  return nombres.map(function (nombre, i) {
    const probabilidad = nombre === claseElegida
      ? confianza
      : (1 - confianza) * azar[i] / sumaOtras;

    return {
      className: nombre,
      probability: probabilidad
    };
  });
}

if (modoDemo) {
  btnCamara.classList.add("oculto");
  btnFoto.classList.add("oculto");

  iaEstado.textContent =
    'Modo demo: los resultados son simulados. Tocá un producto para "mostrárselo" a la IA.';

  for (const nombre of Object.keys(clasesIA)) {
    const producto = clasesIA[nombre]
      ? productById(clasesIA[nombre])
      : null;

    const boton = document.createElement("button");
    boton.className = "ia-muestra";
    boton.type = "button";

    boton.innerHTML =
      '<span class="emoji">' + (producto ? "🍽️" : "🫥") + "</span>" + nombre;

    boton.addEventListener("click", function () {
      iaDemo.querySelectorAll(".ia-muestra").forEach(function (b) {
        b.classList.remove("activo");
      });

      boton.classList.add("activo");

      iaVisor.innerHTML =
        '<span class="ia-visor-emoji">' + (producto ? "🍽️" : "🫥") + "</span>";

      iaEstado.textContent = "Analizando… 🔍";

      setTimeout(function () {
        ultimaClaseMostrada = "";

        const predicciones = simularPredicciones(nombre);

        mostrarBarras(predicciones);
        mostrarResultado(predicciones);

        iaEstado.textContent = "Modo demo: los resultados son simulados.";
      }, 500);
    });

    iaDemo.appendChild(boton);
  }

  iaDemo.querySelector(".ia-muestra").click();
} else {
  iaDemo.classList.add("oculto");
}
