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

// 2. Base de datos con Memoria 🗄️
let tareas = JSON.parse(localStorage.getItem('tareas_guardadas')) || {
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
    // NUEVO: Agregamos draggable="true" y data-index al <li>
   tareas[faseActual].audio.forEach((tarea, index) => {
        const estaMarcada = tarea.completada ? "checked" : "";
        listaAudio.innerHTML += `<li draggable="true" data-index="${index}"><input type="checkbox" data-index="${index}" ${estaMarcada}> ${tarea.texto} <button class="btn-borrar" data-index="${index}">🗑️</button></li>`;
    });

    tareas[faseActual].video.forEach((tarea, index) => {
        const estaMarcada = tarea.completada ? "checked" : "";
        listaVideo.innerHTML += `<li draggable="true" data-index="${index}"><input type="checkbox" data-index="${index}" ${estaMarcada}> ${tarea.texto} <button class="btn-borrar" data-index="${index}">🗑️</button></li>`;
    });

    tareas[faseActual].luces.forEach((tarea, index) => {
        const estaMarcada = tarea.completada ? "checked" : "";
        listaLuces.innerHTML += `<li draggable="true" data-index="${index}"><input type="checkbox" data-index="${index}" ${estaMarcada}> ${tarea.texto} <button class="btn-borrar" data-index="${index}">🗑️</button></li>`;
    });
}

// 4. Botón Agregar ⚡
btnAgregar.addEventListener('click', function() {
    const textoTarea = inputTarea.value;
    const area = selectArea.value;

    if (textoTarea !== "") {
        // Guardamos el objeto completo (texto y estado inicial)
        tareas[faseActual][area].push({
            texto: textoTarea,
            completada: false
        });

        // 💾 NUEVA LÍNEA: Guardamos la lista convertida a texto en la memoria del navegador
        localStorage.setItem('tareas_guardadas', JSON.stringify(tareas));

        inputTarea.value = ""; // Limpiamos la caja
        inputTarea.focus(); // Enfocamos la caja para facilidad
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

// 6. Guardar estado de las casillas y Borrar Tareas ✅🗑️
function manejarClicLista(evento, area) {
    const index = evento.target.getAttribute('data-index');

    // Si hizo clic en la casilla de verificación
    if (evento.target.type === 'checkbox') {
        tareas[faseActual][area][index].completada = evento.target.checked;
        localStorage.setItem('tareas_guardadas', JSON.stringify(tareas));
    }

    // Si hizo clic en el botón de borrar
    if (evento.target.classList.contains('btn-borrar')) {
        tareas[faseActual][area].splice(index, 1); // Borra 1 elemento en esa posición
        localStorage.setItem('tareas_guardadas', JSON.stringify(tareas)); // Guarda el cambio
        actualizarPantalla(); // Refresca la lista
    }
}

listaAudio.addEventListener('click', function(evento) { manejarClicLista(evento, 'audio'); });
listaVideo.addEventListener('click', function(evento) { manejarClicLista(evento, 'video'); });
listaLuces.addEventListener('click', function(evento) { manejarClicLista(evento, 'luces'); });

// ========================================================
// 🌟 7. Lógica de Drag & Drop (Nativo HTML5) 🌟
// ========================================================

let itemArrastradoIndex = null; // Variable para trackear qué tarea estamos moviendo
let areaArrastrada = null; // Variable para trackear de qué columna viene

function configurarDragAndDrop() {
    const contenedores = [
        { elemento: listaAudio, area: 'audio' },
        { elemento: listaVideo, area: 'video' },
        { elemento: listaLuces, area: 'luces' }
    ];

    contenedores.forEach(({ elemento, area }) => {
        // A. Cuando empezamos a arrastrar
        elemento.addEventListener('dragstart', e => {
            if (e.target.tagName === 'LI') {
                itemArrastradoIndex = parseInt(e.target.getAttribute('data-index'));
                areaArrastrada = area;
                e.target.classList.add('arrastrando'); // Aplicamos estilo CSS
            }
        });

        // B. Cuando soltamos el elemento
        elemento.addEventListener('dragend', e => {
            if (e.target.tagName === 'LI') {
                e.target.classList.remove('arrastrando'); // Quitamos estilo CSS
            }
        });

        // C. Cuando estamos arrastrando SOBRE la lista
        elemento.addEventListener('dragover', e => {
            e.preventDefault(); // Necesario para permitir el drop
            const afterElement = getElementoDespues(elemento, e.clientY);
            const draggingItem = elemento.querySelector('.arrastrando');
            
            if (draggingItem) {
                if (afterElement == null) {
                    elemento.appendChild(draggingItem); // Insertar al final
                } else {
                    elemento.insertBefore(draggingItem, afterElement); // Insertar antes de afterElement
                }
            }
        });

        // D. Cuando soltamos en el destino FINAL
        elemento.addEventListener('drop', e => {
            e.preventDefault();
            if (area !== areaArrastrada) return; // Solo permitir reordenar dentro de la misma columna

            constdraggingItem = elemento.querySelector('.arrastrando');
            if (!draggingItem) return;

            // Encontrar el nuevo índice
            const listaOrdenada = [...elemento.querySelectorAll('li')];
            const nuevoIndex = listaOrdenada.indexOf(draggingItem);

            if (itemArrastradoIndex !== nuevoIndex) {
                // Mover en la base de datos
                const tareaMover = tareas[faseActual][areaArrastrada].splice(itemArrastradoIndex, 1)[0];
                tareas[faseActual][area].splice(nuevoIndex, 0, tareaMover);

                // Guardar y refrescar
                localStorage.setItem('tareas_guardadas', JSON.stringify(tareas));
                actualizarPantalla();
            }
        });
    });
}

// Función helper: Encuentra el elemento de la lista justo después de donde está el mouse
function getElementoDespues(container, y) {
    const draggableElements = [...container.querySelectorAll('li:not(.arrastrando)')];

    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Inicializamos el Drag and Drop UNA sola vez al inicio
configurarDragAndDrop();

// Dibujamos las tareas al cargar la página por primera vez
actualizarPantalla();