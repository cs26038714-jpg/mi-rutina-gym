/****************
  DATOS BASE
*****************/
const dias = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];

const rutinas = {
1:{nombre:"Lunes – Pecho + Espalda",ejercicios:[
{nombre:"Press banca plano",musculo:"Pecho",series:"3",reps:"6–8",tips:"Escápulas juntas."},
{nombre:"Press inclinado mancuernas",musculo:"Pecho",series:"3",reps:"8–10",tips:"Controla la bajada."},
{nombre:"Remo Hammer",musculo:"Espalda",series:"4",reps:"10",tips:"Jala con codos."},
{nombre:"Pulldown",musculo:"Espalda",series:"3",reps:"10–12",tips:"Lleva al pecho."},
{nombre:"Row",musculo:"Espalda",series:"4",reps:"8–10",tips:"Aprieta dorsales."}
]},
2:{nombre:"Martes – Hombros + Brazos",ejercicios:[
{nombre:"Press shoulder",musculo:"Hombro",series:"4",reps:"6–8",tips:"Core firme."},
{nombre:"Elevaciones laterales",musculo:"Hombro",series:"3",reps:"12–15",tips:"No subas de hombro."},
{nombre:"Curl barra Z",musculo:"Bíceps",series:"4",reps:"8–10",tips:"Codos pegados."},
{nombre:"Curl inclinado",musculo:"Bíceps",series:"3",reps:"10–12",tips:"Estira abajo."},
{nombre:"Fondos máquina",musculo:"Tríceps",series:"4",reps:"8–12",tips:"Baja profundo."},
{nombre:"Press francés",musculo:"Tríceps",series:"3",reps:"8–10",tips:"Solo antebrazo."}
]},
3:{nombre:"Miércoles – Pierna",ejercicios:[
{nombre:"Prensa",musculo:"Pierna",series:"4",reps:"10–12",tips:"No bloquees rodillas."},
{nombre:"Leg extension",musculo:"Pierna",series:"4",reps:"10–12",tips:"Baja lento."},
{nombre:"Sentadilla hack",musculo:"Pierna",series:"3",reps:"10–12",tips:"Espalda pegada."},
{nombre:"Glute",musculo:"Pierna",series:"3",reps:"10–12",tips:"Aprieta arriba."},
{nombre:"Elevaciones de talón",musculo:"Pierna",series:"4",reps:"15–20",tips:"Estira completo."}
]},
4:{nombre:"Jueves – Pecho + Espalda",ejercicios:[
{nombre:"Press inclinado barra",musculo:"Pecho",series:"4",reps:"6–8",tips:"Controla bajada."},
{nombre:"Pec deck",musculo:"Pecho",series:"3",reps:"12–15",tips:"Aprieta pecho."},
{nombre:"Jalón al pecho",musculo:"Espalda",series:"4",reps:"8–10",tips:"No balancees."},
{nombre:"Remo polea baja",musculo:"Espalda",series:"4",reps:"8–10",tips:"Espalda recta."}
]},
5:{nombre:"Viernes – Hombros + Brazos",ejercicios:[
{nombre:"Press Arnold",musculo:"Hombro",series:"4",reps:"8–10",tips:"Sin impulso."},
{nombre:"Reverse fly",musculo:"Hombro",series:"4",reps:"12–15",tips:"Aprieta omóplatos."},
{nombre:"Curl martillo",musculo:"Bíceps",series:"3",reps:"8–10",tips:"Controla."},
{nombre:"Curl predicador",musculo:"Bíceps",series:"3",reps:"10–12",tips:"No estires de más."},
{nombre:"Extensión cuerda",musculo:"Tríceps",series:"4",reps:"10–12",tips:"Abre abajo."}
]}
};

/****************
  DÍA ACTIVO
*****************/
let diaActivo = Number(localStorage.getItem("diaActivo")) || new Date().getDay();
if (!rutinas[diaActivo]) diaActivo = 1;

/****************
  PROGRESO REAL
*****************/
const progreso = JSON.parse(localStorage.getItem("progreso")) || {};

function guardarPeso(ej, peso) {
  if (!peso) return;
  if (!progreso[ej]) progreso[ej] = [];
  progreso[ej].push({
    fecha: new Date().toLocaleDateString(),
    peso: Number(peso)
  });
  localStorage.setItem("progreso", JSON.stringify(progreso));
  location.reload();
}

/****************
  MOSTRAR RUTINA
*****************/
document.getElementById("tituloDia").innerText = rutinas[diaActivo].nombre;
const cont = document.getElementById("rutina");

rutinas[diaActivo].ejercicios.forEach(e=>{
  const hist = progreso[e.nombre] || [];
  const ultimo = hist.length ? hist[hist.length-1].peso : "";

  cont.innerHTML += `
  <div class="ejercicio">
    <b>${e.nombre}</b><br>
    <small>${e.series} × ${e.reps}</small><br>
    <small>💡 ${e.tips}</small><br>
    <small>Músculo: ${e.musculo}</small><br><br>
    <input type="number" placeholder="kg" value="${ultimo}"
    onchange="guardarPeso('${e.nombre}',this.value)">
  </div>`;
});

/****************
  CALENDARIO
*****************/
const calendario = document.getElementById("calendario");
dias.forEach((d,i)=>{
  const btn = document.createElement("button");
  btn.innerText = d;
  btn.style.opacity = (i === diaActivo) ? "1" : "0.4";
  btn.onclick = ()=>{
    localStorage.setItem("diaActivo", i);
    location.reload();
  };
  calendario.appendChild(btn);
});

/****************
  RESUMEN POR MÚSCULO
*****************/
const resumenDiv = document.getElementById("resumenMusculo");
const conteo = {};
Object.values(rutinas).forEach(d=>{
  d.ejercicios.forEach(e=>{
    conteo[e.musculo] = (conteo[e.musculo] || 0) + 1;
  });
});
for (let m in conteo){
  resumenDiv.innerHTML += `<p>${m}: <b>${conteo[m]}</b> ejercicios</p>`;
}
/****************
  GRÁFICA POR DÍA (TODOS LOS EJERCICIOS)
*****************/
const ctx = document.getElementById("grafica");
if (ctx) {

  const ejerciciosDia = rutinas[diaActivo].ejercicios;
  let datasets = [];
  let labels = [];

  ejerciciosDia.forEach((e, index) => {
    const hist = progreso[e.nombre];
    if (!hist || hist.length === 0) return;

    // Usamos las fechas del primer ejercicio como base
    if (labels.length === 0) {
      labels = hist.map(h => h.fecha);
    }

    datasets.push({
      label: e.nombre,
      data: hist.map(h => h.peso),
      borderWidth: 2,
      tension: 0.3,
      fill: false
    });
  });

  if (datasets.length > 0) {
    new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets
      },
      options: {
        plugins: {
          legend: {
            labels: {
              color: document.body.classList.contains("claro") ? "black" : "white"
            }
          }
        },
        scales: {
          x: {
            ticks: { color: document.body.classList.contains("claro") ? "black" : "white" }
          },
          y: {
            ticks: { color: document.body.classList.contains("claro") ? "black" : "white" }
          }
        }
      }
    });
  }
}
/****************
  MODO OSCURO
*****************/
function toggleModo(){
  document.body.classList.toggle("claro");
}