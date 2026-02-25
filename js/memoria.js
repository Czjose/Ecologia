// ==========================
// SONIDOS
// ==========================
const sonidoClick = new Audio("sounds/clic.wav");
const sonidoCorrecto = new Audio("sounds/rigth.wav");
const sonidoError = new Audio("sounds/error.wav");
const sonidoWin = new Audio("sounds/win.wav");
const sonidoLose = new Audio("sounds/lose.wav");

// Variable global para controlar el sonido
let sonidoActivado = true;

// ==========================
// IMÁGENES - ARRAY QUE SE LLENARÁ DINÁMICAMENTE
// ==========================
let imagenes = [];

// ==========================
// VARIABLES GLOBALES
// ==========================
let cartas = [];
let cartasDestapadas = [];
let movimientos = 0;
let aciertos = 0;
let tiempoRestante = 60;
let temporizador = null;
let bloqueado = true; // CAMBIADO: Por defecto bloqueado (true)
let juegoPausado = false;

// ==========================
// CARGAR IMÁGENES DE ESPECIES-DATA.JS (CON RESPALDO)
// ==========================
function cargarImagenesMemoria() {
    // Imágenes de respaldo por si algo falla
    const imagenesRespaldo = [
        "https://inaturalist-open-data.s3.amazonaws.com/photos/224059254/medium.jpg",
        "https://www.monaconatureencyclopedia.com/wp-content/uploads/2008/08/6-Chelonia-mydas-%C2%A9-Jean-Marie-GRADOT.jpg",
        "https://images.unsplash.com/photo-1568430462989-44163eb1752f?w=900",
        "https://eldia.com.do/wp-content/uploads/2017/09/27V-06_1p01.webp",
        "https://inaturalist-open-data.s3.amazonaws.com/photos/61105151/original.jpg",
        "https://recorrido.aquariumpuertodeveracruz.mx/wp-content/uploads/2024/10/pez-sierra.jpg",
        "https://www.fishipedia.es/wp-content/uploads/2022/06/Acropora-palmata-scaled.jpg",
        "https://inaturalist-open-data.s3.amazonaws.com/photos/263699847/large.jpg"
    ];

    // Verificar que especiesData y imagenesPorEspecie existen
    if (typeof especiesData !== 'undefined' && typeof imagenesPorEspecie !== 'undefined') {
        console.log('✅ Cargando imágenes desde especiesData...');
        
        // Filtrar especies que tienen imágenes válidas
        const especiesConImagen = especiesData.filter(e => e.fotoUrl && imagenesPorEspecie[e.fotoUrl]);
        
        if (especiesConImagen.length >= 8) {
            // Seleccionar 8 especies aleatorias (SIN REPETIR)
            const seleccionadas = [];
            const indicesUsados = new Set();
            
            while (seleccionadas.length < 8) {
                const indice = Math.floor(Math.random() * especiesConImagen.length);
                if (!indicesUsados.has(indice)) {
                    indicesUsados.add(indice);
                    seleccionadas.push(especiesConImagen[indice]);
                }
            }
            
            // Obtener las URLs de las imágenes
            imagenes = seleccionadas.map(e => imagenesPorEspecie[e.fotoUrl]);
            console.log('✅ 8 imágenes cargadas desde especiesData');
        } else {
            console.warn(`⚠️ Solo hay ${especiesConImagen.length} especies con imagen, usando respaldo`);
            imagenes = [...imagenesRespaldo];
        }
    } else {
        console.warn('⚠️ especiesData no disponible, usando imágenes de respaldo');
        imagenes = [...imagenesRespaldo];
    }
}

// ==========================
// FUNCIÓN PARA SILENCIAR/ACTIVAR SONIDO
// ==========================
function toggleSonido() {
    sonidoActivado = !sonidoActivado;
    const boton = document.getElementById('btnSilenciar');
    if (boton) {
        if (sonidoActivado) {
            boton.innerHTML = '<i class="fas fa-volume-up"></i> Silenciar';
        } else {
            boton.innerHTML = '<i class="fas fa-volume-mute"></i> Activar sonido';
        }
    }
    console.log('Sonido:', sonidoActivado ? 'Activado' : 'Silenciado');
}

// ==========================
// FUNCIÓN PARA REPRODUCIR SONIDO SI ESTÁ ACTIVADO
// ==========================
function playSound(sonido) {
    if (sonidoActivado) {
        sonido.play().catch(e => console.log('Error reproduciendo sonido:', e));
    }
}

// ==========================
// COLORES DE URGENCIA - CRONÓMETRO
// Normal (60-31s) → Alerta (30-16s) → Urgente (15-0s)
// ==========================
function actualizarColorCronometro(tiempo) {
    const card = document.getElementById('cronometro-card');
    if (!card) return;

    card.classList.remove('tiempo-normal', 'tiempo-alerta', 'tiempo-urgente');

    if (tiempo <= 15) {
        card.classList.add('tiempo-urgente');
    } else if (tiempo <= 30) {
        card.classList.add('tiempo-alerta');
    } else {
        card.classList.add('tiempo-normal');
    }
}
function mezclar() {
    cartas.sort(() => Math.random() - 0.5);
}

// ==========================
// CREAR TABLERO CON FLIP
// ==========================
function crearTablero() {
    for (let i = 0; i < 16; i++) {
        let boton = document.getElementById(i);
        if (boton) {
            boton.classList.remove("volteada");
            boton.innerHTML = `
                <div class="card-inner">
                    <div class="card-front"></div>
                    <div class="card-back">
                        <img src="${cartas[i]}" alt="Especie marina" 
                             onerror="this.src='https://placehold.co/200x200/0369a1/FFFFFF?text=Error'">
                    </div>
                </div>
            `;
        }
    }
}

// ==========================
// INICIAR
// ==========================
function iniciarJuego() {
    // Cargar nuevas imágenes aleatorias cada vez que se inicia
    cargarImagenesMemoria();
    
    // Asegurar que las cartas están inicializadas
    if (imagenes.length > 0) {
        cartas = [...imagenes, ...imagenes];
    } else {
        console.error('No hay imágenes para iniciar el juego');
        return;
    }
    
    document.getElementById("pantallaFinal").classList.add("oculto");

    document.getElementById("btnIniciar").disabled = true; // Deshabilitar botón iniciar
    document.getElementById("btnPausar").disabled = false;
    document.getElementById("btnPausar").innerText = "Pausar juego";

    juegoPausado = false;
    bloqueado = false; // IMPORTANTE: Desbloquear cartas al iniciar

    if (temporizador) {
        clearInterval(temporizador);
    }

    cartasDestapadas = [];
    movimientos = 0;
    aciertos = 0;
    tiempoRestante = 60;

    document.getElementById("contador_aciertos").innerText = 0;
    document.getElementById("contador_movimientos").innerText = 0;
    document.getElementById("contador_cronometro").innerText = 60;

    mezclar();
    crearTablero();

    temporizador = setInterval(() => {
        if (!juegoPausado) {
            tiempoRestante--;
            document.getElementById("contador_cronometro").innerText = tiempoRestante;
            actualizarColorCronometro(tiempoRestante); // 🎨 Urgencia visual

            if (tiempoRestante <= 0) {
                clearInterval(temporizador);
                playSound(sonidoLose);
                mostrarPantallaFinal("😢 Se acabó el tiempo");
            }
        }
    }, 1000);
}

// ==========================
// PAUSAR JUEGO
// ==========================
function pausarJuego() {
    if (!juegoPausado) {
        // PAUSAR
        juegoPausado = true;
        document.getElementById("btnPausar").innerText = "Reanudar juego";
        bloquearCartas();
    } else {
        // REANUDAR
        juegoPausado = false;
        document.getElementById("btnPausar").innerText = "Pausar juego";
        desbloquearCartas();
    }
}

// ==========================
// BLOQUEAR CARTAS
// ==========================
function bloquearCartas() {
    bloqueado = true;
}

function desbloquearCartas() {
    bloqueado = false;
}

// ==========================
// DESTAPAR
// ==========================
function destapar(id) {
    if (bloqueado) return; // Si está bloqueado, no hace nada

    playSound(sonidoClick);

    let boton = document.getElementById(id);

    if (!boton.classList.contains("volteada") && cartasDestapadas.length < 2) {

        boton.classList.add("volteada");
        cartasDestapadas.push(id);

        if (cartasDestapadas.length === 2) {

            movimientos++;
            document.getElementById("contador_movimientos").innerText = movimientos;

            let [primera, segunda] = cartasDestapadas;

            if (cartas[primera] === cartas[segunda]) {

                playSound(sonidoCorrecto);
                aciertos++;
                document.getElementById("contador_aciertos").innerText = aciertos;
                cartasDestapadas = [];

                if (aciertos === imagenes.length) {
                    clearInterval(temporizador);
                    playSound(sonidoWin);
                    mostrarPantallaFinal("🏆 ¡Felicidades! Salvaste las especies marinas 🐋");
                }

            } else {

                bloqueado = true;
                playSound(sonidoError);

                setTimeout(() => {
                    document.getElementById(primera).classList.remove("volteada");
                    document.getElementById(segunda).classList.remove("volteada");
                    cartasDestapadas = [];
                    bloqueado = false;
                }, 1000);
            }
        }
    }
}

// ==========================
// PANTALLA FINAL
// ==========================
function mostrarPantallaFinal(mensaje) {
    document.getElementById("mensajeFinal").innerText = mensaje;
    document.getElementById("pantallaFinal").classList.remove("oculto");
    document.getElementById("btnPausar").disabled = true;

    // Volver a activar botón iniciar
    document.getElementById("btnIniciar").disabled = false;
    
    // Bloquear cartas cuando termina el juego
    bloqueado = true;
}

// ==========================
// REINICIAR
// ==========================
function reiniciarJuego() {
    clearInterval(temporizador);

    cartasDestapadas = [];
    movimientos = 0;
    aciertos = 0;
    tiempoRestante = 60;
    bloqueado = true;
    juegoPausado = false;

    document.getElementById("contador_aciertos").innerText = 0;
    document.getElementById("contador_movimientos").innerText = 0;
    document.getElementById("contador_cronometro").innerText = 60;
    actualizarColorCronometro(60); // Resetear color a normal

    document.getElementById("btnIniciar").disabled = false; // Habilitar botón iniciar
    document.getElementById("btnPausar").disabled = true;
    document.getElementById("btnPausar").innerText = "Pausar juego";

    document.getElementById("pantallaFinal").classList.add("oculto");

    // Cargar nuevas imágenes pero no iniciar el juego
    cargarImagenesMemoria();
    if (imagenes.length > 0) {
        cartas = [...imagenes, ...imagenes];
        mezclar();
        crearTablero();
    }
}

// ==========================
// INICIALIZACIÓN
// ==========================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎮 Inicializando juego de memoria...');
    
    // Cargar imágenes iniciales
    cargarImagenesMemoria();
    
    if (imagenes.length > 0) {
        cartas = [...imagenes, ...imagenes];
        mezclar();
        crearTablero();
    }
    
    // Asegurar que el juego comienza bloqueado
    bloqueado = true;
});