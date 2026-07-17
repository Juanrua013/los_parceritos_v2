// 1. Seleccionamos elementos 🖱️
const inputTarea = document.getElementById('nueva-tarea');
const selectArea = document.getElementById('area-tarea');
const btnAgregar = document.getElementById('btn-agregar');

const listaAudio = document.getElementById('lista-audio');
const listaVideo = document.getElementById('lista-video');
const listaLuces = document.getElementById('lista-luces');

// Seleccionamos los botones de las fases
const botonesFase = {
    'loadin': document.getElementById('btn-loadin'),
    'prueba': document.getElementById('btn-prueba'),
    'show': document.getElementById('btn-show'),
    'loadout': document.getElementById('btn-loadout')
};

// 2. Base de datos temporal 🗄️
let tareas = {
    'loadin': { audio: [], video: [], luces: [] },
    'prueba': { audio: [], video: [], luces: [] },
    'show':   { audio: [], video: [], luces: [] },
    'loadout':{ audio: [], video: [], luces: [] }
};

let faseActual = 'loadin';

// 3. Función para mostrar las tareas en pantalla 📺
function actualizarPantalla() {
    listaAudio.innerHTML = "";
    listaVideo.innerHTML = "";
    listaLuces.innerHTML = "";

    // Agregamos cada tarea a su respectiva columna usando <li>
    tareas[faseActual].audio.forEach(tarea => listaAudio.innerHTML += `<li>${tarea}</li>`);
    tareas[faseActual].video.forEach(tarea => listaVideo.innerHTML += `<li>${tarea}</li>`);
    tareas[faseActual].luces.forEach(tarea => listaLuces.innerHTML += `<li>${tarea}</li>`);
}

// 4. Botón Agregar ⚡
btnAgregar.addEventListener('click', function() {
    const textoTarea = inputTarea.value;
    const area = selectArea.value;

    if (textoTarea !== "") {
        tareas[faseActual][area].push(textoTarea); // Guardamos la tarea
        inputTarea.value = ""; // Limpiamos la caja
        actualizarPantalla(); // Refrescamos la pantalla
    }
});

// 5. Cambiar de fase 🔘
for (const [fase, boton] of Object.entries(botonesFase)) {
    boton.addEventListener('click', function() {
        faseActual = fase;
        actualizarPantalla(); // Mostramos las tareas de la nueva fase
    });
}
