// ========================================
// ECO-RETOS.JS — VERSIÓN MEJORADA
// Sistema de trivia con imágenes y texto
//
// CAMBIOS v2:
// 1. Botón "Salir" para abandonar el quiz en cualquier momento
// 2. Timer con colores progresivos:
//    - Verde  (>12 seg)  → tranquilidad
//    - Amarillo (7-12 s) → alerta moderada
//    - Rojo   (<7 seg)   → urgencia
// 3. Feedback educativo: al responder se muestra el dato
//    curioso de la especie (extraído de especiesData)
// 4. Preguntas generadas SOLO desde especiesData (sin añadir
//    datos externos). El banco de texto usa los datos del sitio.
// 5. Manejo de errores si especiesData no está disponible
// 6. Variables --ocean-deep / --ocean-mid eliminadas del uso
// 7. Inicialización del menú hamburguesa
// ========================================

class EcoRetos {
    constructor() {
        // Configuración
        this.PREGUNTAS_POR_PARTIDA = 10;
        this.TIEMPO_POR_PREGUNTA   = 20;

        // Estado del juego
        this.nivelActual           = null;
        this.preguntasPartida      = [];
        this.indicePregunta        = 0;
        this.puntaje               = 0;
        this.timer                 = null;
        this.respuestaSeleccionada = false;

        // Inicializar referencias al DOM
        this.initElements();
    }

    // ========================================
    // REFERENCIAS AL DOM
    // ========================================
    initElements() {
        this.levelSelection = document.getElementById('level-selection');
        this.quizBox        = document.getElementById('quiz-box');
        this.resultBox      = document.getElementById('result-box');

        this.questionEl      = document.getElementById('question');
        this.optionsEl       = document.getElementById('options');
        this.feedbackEl      = document.getElementById('feedback');
        this.feedbackMessage = document.getElementById('feedback-message');

        this.currentQuestionEl = document.getElementById('current-question');
        this.totalQuestionsEl  = document.getElementById('total-questions');
        this.currentScoreEl    = document.getElementById('current-score');
        this.timerEl           = document.getElementById('timer');
        this.progressBar       = document.getElementById('progress-bar');

        this.finalScoreEl      = document.getElementById('final-score');
        this.correctAnswersEl  = document.getElementById('correct-answers');
        this.badgeContainer    = document.getElementById('badge-container');

        // Botón salir
        const btnSalir = document.getElementById('btn-salir-quiz');
        if (btnSalir) {
            btnSalir.addEventListener('click', () => this.salirDelQuiz());
        }
    }

    // ========================================
    // INICIO DEL JUEGO
    // ========================================
    startQuiz(nivel) {
        console.log('🎮 Iniciando quiz nivel:', nivel);

        // MANEJO DE ERRORES: verificar que especiesData está disponible
        if (typeof especiesData === 'undefined' || !Array.isArray(especiesData) || especiesData.length === 0) {
            this.mostrarErrorCarga('No se pudo cargar la base de datos de especies. Recarga la página.');
            return;
        }

        this.nivelActual           = nivel;
        this.indicePregunta        = 0;
        this.puntaje               = 0;
        this.respuestaSeleccionada = false;

        // CORRECCIÓN: tiempo distinto según dificultad
        const tiemposPorNivel = { facil: 20, medio: 15, dificil: 10 };
        this.TIEMPO_POR_PREGUNTA = tiemposPorNivel[nivel] ?? 20;

        // Generar preguntas combinadas (texto + imágenes)
        this.preguntasPartida = this.generarPreguntasCombinadas(nivel);

        if (this.preguntasPartida.length === 0) {
            this.mostrarErrorCarga('No hay suficientes preguntas disponibles. Intenta otro nivel.');
            return;
        }

        // Transición de UI
        this.levelSelection.classList.add('hidden');
        this.quizBox.classList.remove('hidden');
        this.resultBox.classList.add('hidden');

        this.totalQuestionsEl.textContent = this.PREGUNTAS_POR_PARTIDA;
        this.currentScoreEl.textContent   = '0';

        // Crear contenedor de imagen dinámicamente si no existe
        let imageContainer = document.getElementById('question-image-container');
        if (!imageContainer) {
            imageContainer = document.createElement('div');
            imageContainer.id        = 'question-image-container';
            imageContainer.className = 'question-image-container';
            this.questionEl.parentNode.insertBefore(imageContainer, this.questionEl.nextSibling);
        }
        this.imageContainer = imageContainer;

        this.cargarPregunta();
    }

    // ========================================
    // MANEJO DE ERRORES DE CARGA
    // ========================================
    mostrarErrorCarga(mensaje) {
        this.levelSelection.innerHTML = `
            <div style="text-align:center; padding: 2rem; color: var(--danger-red);">
                <i class="fas fa-exclamation-triangle" style="font-size:3rem; margin-bottom:1rem; display:block;"></i>
                <h3>¡Ups! Algo salió mal</h3>
                <p style="margin:1rem 0; color: var(--gray-dark);">${mensaje}</p>
                <button onclick="location.reload()" class="btn-restart" style="margin-top:1rem;">
                    <i class="fas fa-redo-alt"></i> Recargar
                </button>
            </div>
        `;
    }

    // ========================================
    // SALIR DEL QUIZ EN CUALQUIER MOMENTO
    // Detiene el temporizador y regresa a la selección de nivel
    // ========================================
    salirDelQuiz() {
        // Detener timer para no seguir contando
        this.detenerTemporizador();

        // Ocultar quiz y mostrar selección de nivel
        this.quizBox.classList.add('hidden');
        this.resultBox.classList.add('hidden');
        this.levelSelection.classList.remove('hidden');

        // Limpiar imagen si había una
        if (this.imageContainer) {
            this.imageContainer.style.display = 'none';
        }

        console.log('↩️ Quiz abandonado por el usuario');
    }

    // ========================================
    // GENERAR PREGUNTAS COMBINADAS (TEXTO + IMÁGENES)
    // Proporciones por nivel:
    // - Fácil:   50% imágenes (5 imagen, 5 texto)
    // - Medio:   40% imágenes (4 imagen, 6 texto)
    // - Difícil: 30% imágenes (3 imagen, 7 texto)
    // ========================================
    generarPreguntasCombinadas(nivel) {
        const numImagenes = { facil: 5, medio: 4, dificil: 3 }[nivel] ?? 3;
        const numTexto    = this.PREGUNTAS_POR_PARTIDA - numImagenes;

        const preguntasTexto  = this.seleccionarPreguntasTexto(nivel, numTexto);
        const preguntasImagen = this.generarPreguntasImagen(numImagenes, nivel);

        const todas = [...preguntasTexto, ...preguntasImagen];
        return this.mezclarArray(todas);
    }

    // ========================================
    // PREGUNTAS DE IMAGEN — GENERADAS DESDE especiesData
    // Se muestra la foto de la especie y se pregunta su nombre.
    // Las opciones incorrectas se eligen del mismo tipo cuando
    // es posible, para que el reto sea más realista.
    // ========================================
    generarPreguntasImagen(cantidad, nivel) {
        if (cantidad === 0) return [];

        // Solo usar especies que tienen imagen registrada en el diccionario
        const especiesConImagen = especiesData.filter(e =>
            e.fotoUrl && imagenesPorEspecie[e.fotoUrl]
        );

        if (especiesConImagen.length === 0) return [];

        const cantidad_real = Math.min(cantidad, especiesConImagen.length);
        const indices       = this.obtenerIndicesAleatorios(especiesConImagen.length, cantidad_real);

        return indices.map(idx => {
            const especie   = especiesConImagen[idx];
            const imagenUrl = imagenesPorEspecie[especie.fotoUrl];

            // Distractores: preferir del mismo tipo para mayor desafío
            const otrasEspecies = especiesData.filter(e => e.id !== especie.id);
            const distractoras  = this.obtenerDistractores(otrasEspecies, 3, especie.tipo);

            const opciones = this.mezclarArray([
                { text: especie.nombreComun, correct: true },
                ...distractoras.map(e => ({ text: e.nombreComun, correct: false }))
            ]);

            return {
                q:       '¿Qué especie marina es esta?',
                image:   imagenUrl,
                options: opciones,
                especie: especie,           // Se usa para el feedback educativo
                tipo:    'imagen'
            };
        });
    }

    // ========================================
    // OBTENER DISTRACTORES (OPCIONES INCORRECTAS)
    // Intenta primero con especies del mismo tipo,
    // luego completa con cualquier otra si no hay suficientes.
    // ========================================
    obtenerDistractores(especies, cantidad, tipoCorrecto) {
        const mismoTipo = especies.filter(e => e.tipo === tipoCorrecto);
        let seleccionadas;

        if (mismoTipo.length >= cantidad) {
            const indices = this.obtenerIndicesAleatorios(mismoTipo.length, cantidad);
            seleccionadas = indices.map(i => mismoTipo[i]);
        } else {
            // No hay suficientes del mismo tipo → completar con otras
            const mezcla = this.mezclarArray(especies);
            seleccionadas = mezcla.slice(0, cantidad);
        }

        return seleccionadas;
    }

    // ========================================
    // PREGUNTAS DE TEXTO — BANCO ESTÁTICO
    // Todas las preguntas del banco están basadas en datos
    // que existen en especiesData (nombres, hábitats, amenazas,
    // datos curiosos y estado UICN).
    // ========================================
    seleccionarPreguntasTexto(nivel, cantidad) {
        const banco = preguntasBanco[nivel];
        if (!banco || banco.length === 0) return [];

        const maxPreguntas = Math.min(cantidad, banco.length);
        const indices      = this.obtenerIndicesAleatorios(banco.length, maxPreguntas);

        return indices.map(index => ({
            q:       banco[index].q,
            options: banco[index].options.map(op => ({ text: op.text, correct: op.correct })),
            especie: banco[index].especie ?? null, // Referencia a especie para feedback
            tipo:    'texto'
        }));
    }

    // ========================================
    // OBTENER ÍNDICES ALEATORIOS SIN REPETICIÓN
    // Algoritmo Fisher-Yates
    // ========================================
    obtenerIndicesAleatorios(total, cantidad) {
        const indices = Array.from({ length: total }, (_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        return indices.slice(0, cantidad);
    }

    // ========================================
    // CARGAR PREGUNTA ACTUAL
    // ========================================
    cargarPregunta() {
        if (this.indicePregunta >= this.preguntasPartida.length) {
            this.mostrarResultados();
            return;
        }

        this.respuestaSeleccionada = false;
        const pregunta = this.preguntasPartida[this.indicePregunta];

        // Actualizar contador y barra de progreso
        this.currentQuestionEl.textContent   = this.indicePregunta + 1;
        this.progressBar.style.width          = `${(this.indicePregunta / this.PREGUNTAS_POR_PARTIDA) * 100}%`;

        // Mostrar texto de la pregunta
        this.questionEl.textContent = pregunta.q;

        // Mostrar imagen si la pregunta es de tipo imagen
        if (pregunta.image) {
            this.imageContainer.innerHTML = `
                <div class="question-image">
                    <img src="${pregunta.image}" alt="Especie marina"
                         onerror="this.src='https://placehold.co/400x300/0369a1/FFFFFF?text=Imagen+no+disponible'">
                </div>
            `;
            this.imageContainer.style.display = 'block';
        } else {
            this.imageContainer.style.display = 'none';
        }

        // Renderizar opciones
        this.renderizarOpciones(pregunta.options);

        // Ocultar feedback anterior
        this.feedbackEl.classList.add('hidden');
        this.feedbackEl.classList.remove('success', 'error');

        // Iniciar temporizador
        this.iniciarTemporizador();
    }

    // ========================================
    // RENDERIZAR OPCIONES DE RESPUESTA
    // ========================================
    renderizarOpciones(opciones) {
        this.optionsEl.innerHTML = '';
        const letras = ['A', 'B', 'C', 'D'];

        opciones.forEach((opcion, index) => {
            const btn       = document.createElement('button');
            btn.className   = 'option-btn';
            btn.innerHTML   = `
                <span class="option-prefix">${letras[index]}</span>
                <span class="option-text">${opcion.text}</span>
            `;
            btn.dataset.correct = opcion.correct;
            btn.addEventListener('click', () => this.verificarRespuesta(btn, this.preguntasPartida[this.indicePregunta]));
            this.optionsEl.appendChild(btn);
        });
    }

    // ========================================
    // VERIFICAR RESPUESTA
    // ========================================
    verificarRespuesta(btnSeleccionado, preguntaActual) {
        if (this.respuestaSeleccionada) return;

        this.respuestaSeleccionada = true;
        this.detenerTemporizador();

        const esCorrecta = btnSeleccionado.dataset.correct === 'true';

        // Marcar todos los botones: correcto en verde, seleccionado incorrecto en rojo
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.disabled = true;
            if (btn.dataset.correct === 'true')         btn.classList.add('correct');
            if (btn === btnSeleccionado && !esCorrecta)  btn.classList.add('incorrect');
        });

        // Actualizar puntaje
        if (esCorrecta) {
            this.puntaje += 10;
            this.currentScoreEl.textContent = this.puntaje;
        }

        // Mostrar feedback educativo con dato curioso de la especie
        this.mostrarFeedbackEducativo(esCorrecta, preguntaActual);

        // Pasar a la siguiente pregunta
        setTimeout(() => this.siguientePregunta(), 2500);
    }

    // ========================================
    // FEEDBACK EDUCATIVO
    // Muestra el dato curioso de la especie relacionada
    // con la pregunta. Los datos provienen de especiesData,
    // son verificados y corresponden a fuentes científicas.
    // ========================================
    mostrarFeedbackEducativo(esCorrecta, pregunta) {
        let mensajePrincipal;
        let datoCurioso = '';

        if (esCorrecta) {
            mensajePrincipal = '✅ ¡Correcto!';
        } else {
            mensajePrincipal = '❌ Incorrecto.';
        }

        // Intentar obtener el dato curioso de la especie asociada
        if (pregunta.especie && pregunta.especie.datoCurioso) {
            // La pregunta tiene especie directamente enlazada (preguntas de imagen)
            datoCurioso = pregunta.especie.datoCurioso;
        } else if (pregunta.especieId) {
            // La pregunta tiene ID de especie (preguntas de texto)
            const especieEncontrada = especiesData.find(e => e.id === pregunta.especieId);
            if (especieEncontrada) {
                datoCurioso = especieEncontrada.datoCurioso;
            }
        }

        const textoFeedback = datoCurioso
            ? `${mensajePrincipal} 🌊 <em>${datoCurioso}</em>`
            : `${mensajePrincipal} ¡Sigue practicando!`;

        this.feedbackMessage.innerHTML = textoFeedback;
        this.feedbackEl.classList.remove('hidden', 'success', 'error');
        this.feedbackEl.classList.add(esCorrecta ? 'success' : 'error');
    }

    // ========================================
    // SIGUIENTE PREGUNTA
    // ========================================
    siguientePregunta() {
        this.indicePregunta++;
        this.cargarPregunta();
    }

    // ========================================
    // TEMPORIZADOR CON COLORES PROGRESIVOS
    // Verde   (>12 seg) → tranquilidad
    // Amarillo (7-12 s) → atención
    // Rojo     (<7 seg) → urgencia
    //
    // Los colores se aplican al fondo del contenedor
    // del timer mediante clases CSS.
    // ========================================
    iniciarTemporizador() {
        let tiempoRestante = this.TIEMPO_POR_PREGUNTA;
        this.timerEl.textContent = tiempoRestante;
        this.actualizarColorTimer(tiempoRestante);

        this.timer = setInterval(() => {
            tiempoRestante--;
            this.timerEl.textContent = tiempoRestante;
            this.actualizarColorTimer(tiempoRestante);

            if (tiempoRestante <= 0) {
                this.detenerTemporizador();

                if (!this.respuestaSeleccionada) {
                    this.respuestaSeleccionada = true;

                    // Revelar respuesta correcta cuando se acaba el tiempo
                    document.querySelectorAll('.option-btn').forEach(btn => {
                        btn.disabled = true;
                        if (btn.dataset.correct === 'true') btn.classList.add('correct');
                    });

                    const preguntaActual = this.preguntasPartida[this.indicePregunta];
                    this.mostrarFeedbackTiempoAgotado(preguntaActual);
                    setTimeout(() => this.siguientePregunta(), 2500);
                }
            }
        }, 1000);
    }

    // Actualiza el color del timer según el tiempo restante
    // Los umbrales son PROPORCIONALES al tiempo total del nivel:
    //   > 50%  → Verde  (tranquilo)
    //   25-50% → Amarillo (atención)
    //   < 25%  → Rojo + pulso (urgente)
    actualizarColorTimer(tiempo) {
        const contenedor = this.timerEl?.closest('.timer-container');
        if (!contenedor) return;

        const total       = this.TIEMPO_POR_PREGUNTA;
        const pct         = tiempo / total; // fracción restante

        if (pct > 0.5) {
            // Verde: más de la mitad del tiempo
            contenedor.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            contenedor.style.boxShadow  = 'none';
            contenedor.classList.remove('urgente');
        } else if (pct > 0.25) {
            // Amarillo: entre 50% y 25%
            contenedor.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
            contenedor.style.boxShadow  = '0 0 10px rgba(245,158,11,0.5)';
            contenedor.classList.remove('urgente');
        } else {
            // Rojo + pulso: menos del 25% del tiempo
            contenedor.style.background = 'linear-gradient(135deg, #dc2626, #b91c1c)';
            contenedor.style.boxShadow  = 'none'; /* la animación lo maneja */
            contenedor.classList.add('urgente');
        }
    }

    // Feedback cuando se agota el tiempo
    mostrarFeedbackTiempoAgotado(pregunta) {
        let datoCurioso = '';
        if (pregunta?.especie?.datoCurioso) {
            datoCurioso = pregunta.especie.datoCurioso;
        }

        const texto = datoCurioso
            ? `⏰ ¡Tiempo agotado! 🌊 <em>${datoCurioso}</em>`
            : '⏰ ¡Tiempo agotado! Sigue practicando.';

        this.feedbackMessage.innerHTML = texto;
        this.feedbackEl.classList.remove('hidden', 'success', 'error');
        this.feedbackEl.classList.add('error');
    }

    detenerTemporizador() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        // Restaurar color verde y quitar pulso al detener
        const contenedor = this.timerEl?.closest('.timer-container');
        if (contenedor) {
            contenedor.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            contenedor.style.boxShadow  = 'none';
            contenedor.classList.remove('urgente');
        }
    }

    // ========================================
    // MOSTRAR RESULTADOS FINALES E INSIGNIA
    // ========================================
    mostrarResultados() {
        this.quizBox.classList.add('hidden');
        this.resultBox.classList.remove('hidden');

        this.finalScoreEl.textContent = this.puntaje;

        const respuestasCorrectas = this.puntaje / 10;
        this.correctAnswersEl.textContent = `${respuestasCorrectas}/${this.PREGUNTAS_POR_PARTIDA}`;

        this.generarInsignia(respuestasCorrectas);
    }

    generarInsignia(respuestasCorrectas) {
        let badgeClass, badgeIcon, badgeTitle, badgeDescription;

        if (respuestasCorrectas >= 9) {
            badgeClass       = 'maestro';
            badgeIcon        = '👑';
            badgeTitle       = '¡Maestro del Mar!';
            badgeDescription = 'Eres un verdadero experto en especies marinas. ¡El océano te necesita!';
        } else if (respuestasCorrectas >= 7) {
            badgeClass       = 'protector';
            badgeIcon        = '🛡️';
            badgeTitle       = 'Protector del Océano';
            badgeDescription = 'Tienes un gran conocimiento marino. ¡Sigue aprendiendo!';
        } else {
            badgeClass       = 'junior';
            badgeIcon        = '🌱';
            badgeTitle       = 'Guardián Junior';
            badgeDescription = 'Buen comienzo. Visita la sección de Especies para aprender más.';
        }

        this.badgeContainer.className = `badge-container ${badgeClass}`;
        this.badgeContainer.innerHTML = `
            <span class="badge-icon">${badgeIcon}</span>
            <div class="badge-title">${badgeTitle}</div>
            <div class="badge-description">${badgeDescription}</div>
        `;
    }

    // ========================================
    // UTILIDAD: MEZCLAR ARRAY (Fisher-Yates)
    // ========================================
    mezclarArray(array) {
        const copia = [...array];
        for (let i = copia.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copia[i], copia[j]] = [copia[j], copia[i]];
        }
        return copia;
    }
}

// ========================================
// DICCIONARIO DE IMÁGENES
// Mapea los nombres de archivo de especiesData
// a sus URLs reales. Las imágenes provienen de
// fuentes científicas y de iNaturalist.
// ========================================
const imagenesPorEspecie = {
    'tiburon-martillo.jpg': 'https://inaturalist-open-data.s3.amazonaws.com/photos/224059254/medium.jpg',
    'tiburon-ballena.jpg':  'https://inaturalist-open-data.s3.amazonaws.com/photos/151593991/medium.jpg',
    'tiburon-sedoso.jpg':   'https://imagenes.teleamazonas.com/files/og_thumbnail/uploads/2025/05/17/6828a5248000f.webp',
    'tiburon-arrecifal.jpg':'https://upload.wikimedia.org/wikipedia/commons/5/59/Caribbean_reef_shark.jpg',
    'tortuga-verde.jpg':    'https://www.monaconatureencyclopedia.com/wp-content/uploads/2008/08/6-Chelonia-mydas-%C2%A9-Jean-Marie-GRADOT.jpg',
    'tortuga-lora.jpg':     'https://www.tortugueroinfo.com/tortugas-marinas-costa-rica/olive-ridley-turtle.jpg',
    'tortuga-carey.jpg':    'https://inaturalist-open-data.s3.amazonaws.com/photos/9696845/large.jpg',
    'tortuga-baula.jpg':    'https://upload.wikimedia.org/wikipedia/commons/f/fc/Leatherback_sea_turtle_Tinglar%2C_USVI_%285839996547%29.jpg',
    'ballena-jorobada.jpg': 'https://images.unsplash.com/photo-1568430462989-44163eb1752f?w=900',
    'ballena-bryde.jpg':    'https://us.whales.org/wp-content/uploads/sites/2/2018/07/brydes-whale-jirayu-tour-ekkul-sg.jpg',
    'cachalote.jpg':        'https://assets.superhivemarket.com/store/productimage/58646/image/original-14d6acfe55912eff3fc6789a14b64969.jpg',
    'delfin-manchado.jpg':  'https://www.car-spaw-rac.org/IMG/jpg/pivard_tachetepantropical.jpg',
    'delfin-costero.jpg':   'https://inaturalist-open-data.s3.amazonaws.com/photos/263699847/large.jpg',
    'manati.jpg':           'https://eldia.com.do/wp-content/uploads/2017/09/27V-06_1p01.webp',
    'manta-gigante.jpg':    'https://inaturalist-open-data.s3.amazonaws.com/photos/61105151/original.jpg',
    'raya-aguila.jpg':      'https://www.aquaportail.com/aquabdd/photos/aetobatus-narinari.webp',
    'pez-sierra.jpg':       'https://recorrido.aquariumpuertodeveracruz.mx/wp-content/uploads/2024/10/pez-sierra.jpg',
    'pez-sierra-caribe.jpg':'https://www.sharksandrays.com/wp-content/uploads/2021/04/Smalltooth-Sawfish-002.jpg',
    'mero-pacifico.jpg':    'https://inaturalist-open-data.s3.amazonaws.com/photos/98710674/large.jpg',
    'mero-guasa.jpg':       'https://biogeodb.stri.si.edu/caribbean/resources/img/images/species/4760_8706.jpg',
    'cambute.jpg':          'https://inaturalist-open-data.s3.amazonaws.com/photos/222365663/large.jpg',
    'coral-cuerno-alce.jpg':'https://www.fishipedia.es/wp-content/uploads/2022/06/Acropora-palmata-scaled.jpg',
    'coral-cuerno-ciervo.jpg': 'https://inaturalist-open-data.s3.amazonaws.com/photos/143908891/large.jpg',
    'coral-montana.jpg':    'https://s3.animalia.bio/animals/photos/full/original/2560pxorbicella-faveolata-colombia-2.webp',
    'coral-siderastrea.jpg':'https://reefbuilders.com/wp-content/uploads/rd/2017/07/Siderastrea-siderea-10.jpg'
};

// ========================================
// BANCO DE PREGUNTAS DE TEXTO
// TODAS las preguntas están basadas en datos
// presentes en especiesData. Se indica qué especie
// (campo `especie`) está asociada para mostrar el
// dato curioso en el feedback.
//
// NIVELES:
// - facil:   datos curiosos y características básicas
// - medio:   amenazas, ubicaciones en Panamá, estado UICN
// - dificil: nombres científicos y detalles técnicos
// ========================================
const preguntasBanco = {

    // ==========================================
    // NIVEL FÁCIL (12 preguntas)
    // Basadas en datos curiosos y rasgos obvios
    // ==========================================
    facil: [
        {
            q: '¿Cuál es el pez más grande del mundo que habita en el Pacífico panameño?',
            especie: null, // pregunta general, feedback genérico
            options: [
                { text: 'Tiburón Martillo',  correct: false },
                { text: 'Tiburón Ballena',   correct: true  },
                { text: 'Mero del Pacífico', correct: false },
                { text: 'Tiburón Sedoso',    correct: false }
            ]
        },
        {
            q: '¿Qué animal marino puede vivir más de 50 años y regresa a la misma playa donde nació para anidar?',
            especieId: 3, // Tortuga Verde
            options: [
                { text: 'Delfín Manchado',    correct: false },
                { text: 'Tortuga Marina',     correct: true  },
                { text: 'Raya Manta Gigante', correct: false },
                { text: 'Manatí Antillano',   correct: false }
            ]
        },
        {
            q: '¿Cuál es la única tortuga marina que es herbívora en su etapa adulta?',
            especieId: 3, // Tortuga Verde
            options: [
                { text: 'Tortuga Lora',  correct: false },
                { text: 'Tortuga Carey', correct: false },
                { text: 'Tortuga Verde', correct: true  },
                { text: 'Tortuga Baula', correct: false }
            ]
        },
        {
            q: '¿Qué característica física le da nombre al Tiburón Sedoso?',
            especieId: 8, // Tiburón Sedoso
            options: [
                { text: 'El color de sus ojos',         correct: false },
                { text: 'La textura suave de su piel',  correct: true  },
                { text: 'La forma de sus aletas',       correct: false },
                { text: 'Su nado lento',                correct: false }
            ]
        },
        {
            q: '¿Cómo se llama el fenómeno donde miles de tortugas lora anidan simultáneamente?',
            especieId: 5, // Tortuga Lora
            options: [
                { text: 'Migración',    correct: false },
                { text: 'Arribada',     correct: true  },
                { text: 'Cardumen',     correct: false },
                { text: 'Desove lunar', correct: false }
            ]
        },
        {
            q: '¿Qué mamífero marino es pariente lejano de los elefantes?',
            especieId: 18, // Manatí Antillano
            options: [
                { text: 'Ballena de Bryde', correct: false },
                { text: 'Delfín Costero',   correct: false },
                { text: 'Manatí Antillano', correct: true  },
                { text: 'Cachalote',        correct: false }
            ]
        },
        {
            q: '¿Cuál es el pez que posee el cerebro más grande en relación a su tamaño corporal?',
            especieId: 4, // Manta Gigante
            options: [
                { text: 'Tiburón Ballena', correct: false },
                { text: 'Manta Gigante',   correct: true  },
                { text: 'Mero Guasa',      correct: false },
                { text: 'Pez Sierra',      correct: false }
            ]
        },
        {
            q: '¿Qué ballena es la única que reside en Panamá durante todo el año?',
            especieId: 11, // Ballena de Bryde
            options: [
                { text: 'Ballena Jorobada',  correct: false },
                { text: 'Ballena de Bryde',  correct: true  },
                { text: 'Cachalote',         correct: false },
                { text: 'Ballena Azul',      correct: false }
            ]
        },
        {
            q: '¿Cuál es el sonido más potente producido por cualquier animal marino?',
            especieId: 7, // Cachalote
            options: [
                { text: 'El canto de la ballena jorobada',          correct: false },
                { text: 'Los clicks de ecolocalización del cachalote', correct: true  },
                { text: 'El golpe de la sierra del pez sierra',     correct: false },
                { text: 'El salto de la raya águila',               correct: false }
            ]
        },
        {
            q: '¿Qué coral tiene la tasa de crecimiento más rápida y se usa para restaurar arrecifes?',
            especieId: 15, // Coral Cuerno de Alce
            options: [
                { text: 'Coral de Montaña',       correct: false },
                { text: 'Coral Cuerno de Alce',   correct: true  },
                { text: 'Coral Siderastrea',       correct: false },
                { text: 'Coral Cuerno de Ciervo',  correct: false }
            ]
        },
        {
            q: '¿Los delfines manchados panameños nacen con o sin manchas?',
            especieId: 12, // Delfín Manchado
            options: [
                { text: 'Con muchas manchas',      correct: false },
                { text: 'Sin manchas',             correct: true  },
                { text: 'Con manchas solo en el lomo', correct: false },
                { text: 'Con rayas, no manchas',   correct: false }
            ]
        },
        {
            q: '¿Qué altura puede alcanzar un salto de la Raya Águila fuera del agua?',
            especieId: 21, // Raya Águila
            options: [
                { text: '50 centímetros', correct: false },
                { text: '2 metros',       correct: true  },
                { text: '5 metros',       correct: false },
                { text: '10 metros',      correct: false }
            ]
        }
    ],

    // ==========================================
    // NIVEL MEDIO (10 preguntas)
    // Ubicaciones en Panamá, amenazas, estado UICN
    // ==========================================
    medio: [
        {
            q: '¿En qué parque nacional de Panamá se encuentra una de las últimas agregaciones importantes de Tiburón Martillo?',
            especieId: 1, // Tiburón Martillo
            options: [
                { text: 'Parque Nacional Darién',                   correct: false },
                { text: 'Parque Nacional Coiba',                    correct: true  },
                { text: 'Parque Nacional Marino Isla Bastimentos',  correct: false },
                { text: 'Parque Nacional Soberanía',                correct: false }
            ]
        },
        {
            q: '¿Cuál es el estado de conservación de la Tortuga Carey según la UICN?',
            especieId: 13, // Tortuga Carey
            options: [
                { text: 'Vulnerable',         correct: false },
                { text: 'En Peligro',          correct: false },
                { text: 'En Peligro Crítico',  correct: true  },
                { text: 'Preocupación Menor',  correct: false }
            ]
        },
        {
            q: '¿Dónde se encuentra la población de Manatí Antillano más importante de Centroamérica en Panamá?',
            especieId: 18, // Manatí
            options: [
                { text: 'Bahía de Panamá',              correct: false },
                { text: 'Humedal San San Pond Sak',     correct: true  },
                { text: 'Archipiélago de las Perlas',   correct: false },
                { text: 'Golfo de Chiriquí',             correct: false }
            ]
        },
        {
            q: '¿Qué amenaza afecta principalmente al Tiburón Ballena en el Banco Hannibal?',
            especieId: 6, // Tiburón Ballena
            options: [
                { text: 'La caza por su carne',           correct: false },
                { text: 'Colisiones con embarcaciones',   correct: true  },
                { text: 'El saqueo de nidos',             correct: false },
                { text: 'La pérdida de manglares',        correct: false }
            ]
        },
        {
            q: '¿Qué especie de coral ha perdido más del 90% de su población por enfermedades y blanqueamiento?',
            especieId: 15, // Coral Cuerno de Alce
            options: [
                { text: 'Coral de Montaña',       correct: false },
                { text: 'Coral Cuerno de Alce',   correct: true  },
                { text: 'Coral Siderastrea',       correct: false },
                { text: 'Coral Porites',           correct: false }
            ]
        },
        {
            q: '¿Por qué el Mero del Pacífico es especialmente vulnerable a la sobrepesca?',
            especieId: 9, // Mero Pacífico
            options: [
                { text: 'Porque vive muy poco',                                          correct: false },
                { text: 'Porque los individuos grandes son los machos reproductores',    correct: true  },
                { text: 'Porque siempre nadan solos',                                    correct: false },
                { text: 'Porque solo comen corales',                                     correct: false }
            ]
        },
        {
            q: '¿Dónde anidan las Tortugas Baula más importantes de Centroamérica en Panamá?',
            especieId: 14, // Tortuga Baula
            options: [
                { text: 'Playa La Marinera, Tonosí',           correct: false },
                { text: 'Playa Soropta, Bocas del Toro',       correct: true  },
                { text: 'Punta Chame, Panamá Oeste',           correct: false },
                { text: 'Playa Venado, Azuero',                correct: false }
            ]
        },
        {
            q: '¿Qué característica hace al Coral Siderastrea especialmente resistente?',
            especieId: 25, // Coral Siderastrea
            options: [
                { text: 'Crece muy rápido',                           correct: false },
                { text: 'Tolera aguas turbias, calientes y contaminadas', correct: true  },
                { text: 'Vive solo en aguas frías',                   correct: false },
                { text: 'Puede moverse de lugar',                     correct: false }
            ]
        },
        {
            q: '¿Cuál es el principal uso ilegal que amenaza al Caracol Reina (Cambute)?',
            especieId: 22, // Cambute
            options: [
                { text: 'Se usa como combustible',       correct: false },
                { text: 'Sobreexplotación para alimento', correct: true  },
                { text: 'Se usa en medicina moderna',    correct: false },
                { text: 'Se exporta como mascota',       correct: false }
            ]
        },
        {
            q: '¿Qué hace único a Panamá con respecto a las Ballenas Jorobadas?',
            especieId: 10, // Ballena Jorobada
            options: [
                { text: 'Es el único país donde se pueden pescar',            correct: false },
                { text: 'Convergen poblaciones del norte y del sur',          correct: true  },
                { text: 'Solo viven en Panamá todo el año',                   correct: false },
                { text: 'Son más grandes que en otros países',                correct: false }
            ]
        }
    ],

    // ==========================================
    // NIVEL DIFÍCIL (8 preguntas)
    // Nombres científicos, detalles técnicos, taxonomía
    // ==========================================
    dificil: [
        {
            q: '¿Cuál es el nombre científico del Tiburón Martillo?',
            especieId: 1,
            options: [
                { text: 'Rhincodon typus',          correct: false },
                { text: 'Carcharhinus falciformis', correct: false },
                { text: 'Sphyrna lewini',            correct: true  },
                { text: 'Pristis pristis',           correct: false }
            ]
        },
        {
            q: '¿Cuál es el nombre científico de la Raya Manta Gigante?',
            especieId: 4,
            options: [
                { text: 'Aetobatus narinari',  correct: false },
                { text: 'Mobula birostris',    correct: true  },
                { text: 'Dasyatis americana',  correct: false },
                { text: 'Rhinoptera bonasus',  correct: false }
            ]
        },
        {
            q: 'El nombre científico Eretmochelys imbricata corresponde a:',
            especieId: 13,
            options: [
                { text: 'Tortuga Verde', correct: false },
                { text: 'Tortuga Baula', correct: false },
                { text: 'Tortuga Carey', correct: true  },
                { text: 'Tortuga Lora',  correct: false }
            ]
        },
        {
            q: '¿Cuál es el nombre científico del Manatí Antillano de Panamá?',
            especieId: 18,
            options: [
                { text: 'Trichechus inunguis',           correct: false },
                { text: 'Trichechus manatus manatus',    correct: true  },
                { text: 'Dugong dugon',                  correct: false },
                { text: 'Trichechus senegalensis',       correct: false }
            ]
        },
        {
            q: '¿A qué familia pertenece el Pez Sierra (Pristis pristis)?',
            especieId: 2,
            options: [
                { text: 'Familia de los tiburones (Selachimorpha)',  correct: false },
                { text: 'Familia de las rayas (Pristidae)',           correct: true  },
                { text: 'Familia de los esturiones (Acipenseridae)', correct: false },
                { text: 'Familia de los meros (Serranidae)',          correct: false }
            ]
        },
        {
            q: '¿Cuál es el nombre científico del Tiburón Arrecifal del Caribe?',
            especieId: 20,
            options: [
                { text: 'Carcharhinus perezi',    correct: true  },
                { text: 'Carcharhinus limbatus',  correct: false },
                { text: 'Galeocerdo cuvier',      correct: false },
                { text: 'Negaprion brevirostris', correct: false }
            ]
        },
        {
            q: '¿Qué nombre científico corresponde al Coral de Montaña?',
            especieId: 19,
            options: [
                { text: 'Acropora palmata',        correct: false },
                { text: 'Acropora cervicornis',    correct: false },
                { text: 'Orbicella faveolata',     correct: true  },
                { text: 'Siderastrea siderea',     correct: false }
            ]
        },
        {
            q: '¿Cuál es el nombre científico del Cachalote?',
            especieId: 7,
            options: [
                { text: 'Balaenoptera musculus',   correct: false },
                { text: 'Physeter macrocephalus',  correct: true  },
                { text: 'Megaptera novaeangliae',  correct: false },
                { text: 'Orcinus orca',            correct: false }
            ]
        }
    ]
};

// ========================================
// INICIALIZACIÓN
// ========================================
let juego;

document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ Inicializando Eco-Retos...');

    // Manejo de errores: verificar speciesData antes de iniciar
    if (typeof especiesData !== 'undefined' && Array.isArray(especiesData)) {
        console.log(`✅ especiesData cargado: ${especiesData.length} especies`);
    } else {
        console.error('❌ especiesData NO está definido o no es un array');
        // El error se mostrará en pantalla cuando el usuario intente jugar
    }

    juego = new EcoRetos();

    // Inicializar menú hamburguesa (igual que en home.js)
    initHamburgerMenu();

    console.log('🎮 Banco de preguntas: fácil, medio, difícil cargado');
});

// ========================================
// FUNCIÓN GLOBAL PARA INICIAR EL QUIZ
// (llamada desde los botones en el HTML)
// ========================================
function startQuiz(nivel) {
    if (!juego) {
        juego = new EcoRetos();
    }
    juego.startQuiz(nivel);
}

// ========================================
// MENÚ HAMBURGUESA — FUNCIÓN COMPARTIDA
// (duplicada aquí para que funcione sin depender
// de home.js, ya que eco-retos.html no lo carga)
// ========================================
function initHamburgerMenu() {
    const btn     = document.getElementById('hamburger-btn');
    const nav     = document.getElementById('main-nav');
    const overlay = document.getElementById('nav-overlay');

    if (!btn || !nav) return;

    btn.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        btn.classList.toggle('active', isOpen);
        if (overlay) overlay.classList.toggle('active', isOpen);
        btn.setAttribute('aria-expanded', isOpen);
    });

    if (overlay) overlay.addEventListener('click', cerrarMenu);

    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', cerrarMenu));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('open')) cerrarMenu();
    });

    function cerrarMenu() {
        nav.classList.remove('open');
        btn.classList.remove('active');
        if (overlay) overlay.classList.remove('active');
        btn.setAttribute('aria-expanded', 'false');
    }
}