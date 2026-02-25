// ========================================
// MAPA INTERACTIVO DE ESPECIES MARINAS
// Panamá - Océano Pacífico y Mar Caribe
// VERSIÓN FINAL - CON IMÁGENES EN POPUPS
// ========================================

// Variables globales
let map;
let marcadores = [];

// Colores de marcadores según nivel de peligro
const coloresMarcadores = {
    critico: '#E63946',      // Rojo
    peligro: '#E63946',       // Rojo (mismo que crítico)
    vulnerable: '#F9C74F',    // Amarillo
    'casi-amenazada': '#2A9D8F', // Verde turquesa
    menor: '#2A9D8F'          // Verde (para consistencia)
};

// Diccionario de imágenes (el mismo que en especies.js)
const imagenesPorEspecie = {
    'tiburon-martillo.jpg': 'https://inaturalist-open-data.s3.amazonaws.com/photos/224059254/medium.jpg',
    'tiburon-ballena.jpg': 'https://inaturalist-open-data.s3.amazonaws.com/photos/151593991/medium.jpg',
    'tiburon-sedoso.jpg': 'https://imagenes.teleamazonas.com/files/og_thumbnail/uploads/2025/05/17/6828a5248000f.webp',
    'tiburon-arrecifal.jpg': 'https://upload.wikimedia.org/wikipedia/commons/5/59/Caribbean_reef_shark.jpg',
    'tortuga-verde.jpg': 'https://www.monaconatureencyclopedia.com/wp-content/uploads/2008/08/6-Chelonia-mydas-%C2%A9-Jean-Marie-GRADOT.jpg',
    'tortuga-lora.jpg': 'https://www.tortugueroinfo.com/tortugas-marinas-costa-rica/olive-ridley-turtle.jpg',
    'tortuga-carey.jpg': 'https://inaturalist-open-data.s3.amazonaws.com/photos/9696845/large.jpg',
    'tortuga-baula.jpg': 'https://upload.wikimedia.org/wikipedia/commons/f/fc/Leatherback_sea_turtle_Tinglar%2C_USVI_%285839996547%29.jpg',
    'ballena-jorobada.jpg': 'https://images.unsplash.com/photo-1568430462989-44163eb1752f?w=900',
    'ballena-bryde.jpg': 'https://us.whales.org/wp-content/uploads/sites/2/2018/07/brydes-whale-jirayu-tour-ekkul-sg.jpg',
    'cachalote.jpg': 'https://assets.superhivemarket.com/store/productimage/58646/image/original-14d6acfe55912eff3fc6789a14b64969.jpg',
    'delfin-manchado.jpg': 'https://www.car-spaw-rac.org/IMG/jpg/pivard_tachetepantropical.jpg',
    'delfin-costero.jpg': 'https://inaturalist-open-data.s3.amazonaws.com/photos/263699847/large.jpg',
    'manati.jpg': 'https://eldia.com.do/wp-content/uploads/2017/09/27V-06_1p01.webp',
    'manta-gigante.jpg': 'https://inaturalist-open-data.s3.amazonaws.com/photos/61105151/original.jpg',
    'raya-aguila.jpg': 'https://www.aquaportail.com/aquabdd/photos/aetobatus-narinari.webp',
    'pez-sierra.jpg': 'https://recorrido.aquariumpuertodeveracruz.mx/wp-content/uploads/2024/10/pez-sierra.jpg',
    'pez-sierra-caribe.jpg': 'https://www.sharksandrays.com/wp-content/uploads/2021/04/Smalltooth-Sawfish-002.jpg',
    'mero-pacifico.jpg': 'https://inaturalist-open-data.s3.amazonaws.com/photos/98710674/large.jpg',
    'mero-guasa.jpg': 'https://biogeodb.stri.si.edu/caribbean/resources/img/images/species/4760_8706.jpg',
    'cambute.jpg': 'https://inaturalist-open-data.s3.amazonaws.com/photos/222365663/large.jpg',
    'coral-cuerno-alce.jpg': 'https://www.fishipedia.es/wp-content/uploads/2022/06/Acropora-palmata-scaled.jpg',
    'coral-cuerno-ciervo.jpg': 'https://inaturalist-open-data.s3.amazonaws.com/photos/143908891/large.jpg',
    'coral-montana.jpg': 'https://s3.animalia.bio/animals/photos/full/original/2560pxorbicella-faveolata-colombia-2.webp',
    'coral-siderastrea.jpg': 'https://reefbuilders.com/wp-content/uploads/rd/2017/07/Siderastrea-siderea-10.jpg'
};

// ========================================
// INICIALIZACIÓN DEL MAPA
// ========================================
function inicializarMapa() {
    
    // Crear el mapa centrado en Panamá
    map = L.map('map', {
        center: [8.5, -80.5],
        zoom: 8,
        minZoom: 7,
        maxZoom: 15,
        maxBounds: [
            [6.8, -83.2],
            [9.8, -77.2]
        ],
        maxBoundsViscosity: 0.8,
        bounceAtZoomLimits: true
    });
    
    // Añadir capa de mapa base
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        opacity: 0.9
    }).addTo(map);
    
    // Cargar todas las especies
    cargarEspecies(especiesData);
    
    // Configurar filtros
    configurarFiltros();
    
    console.log('✅ Mapa inicializado correctamente');
    mostrarEstadisticas();
}

// ========================================
// CREAR MARCADOR CON ANIMACIÓN DE ONDA MEDIA
// ========================================
function crearIconoMarcador(nivelPeligro) {
    const color = coloresMarcadores[nivelPeligro] || '#2A9D8F';
    
    // Crear un contenedor con animación de onda
    const iconoHTML = `
        <div style="position: relative; width: 28px; height: 28px;">
            <!-- Onda expansiva -->
            <div style="
                position: absolute;
                top: 0;
                left: 0;
                width: 28px;
                height: 28px;
                border-radius: 50%;
                background-color: ${color};
                opacity: 0.35;
                animation: ondaMedia 2s infinite ease-out;
            "></div>
            <!-- Centro del marcador -->
            <div style="
                position: absolute;
                top: 2px;
                left: 2px;
                width: 24px;
                height: 24px;
                border-radius: 50%;
                background-color: ${color};
                border: 3px solid white;
                box-shadow: 0 2px 6px rgba(0,0,0,0.4);
                z-index: 10;
            "></div>
        </div>
    `;
    
    return L.divIcon({
        html: iconoHTML,
        className: 'marcador-onda-media',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -16]
    });
}

// ========================================
// CREAR CONTENIDO DEL POPUP (CON IMAGEN)
// ========================================
function crearPopupContent(especie) {
    // Determinar el texto del estado según nivel de peligro
    let estadoTexto = '';
    let colorFondo = '';
    
    // Obtener URL de la imagen
    const imagenUrl = imagenesPorEspecie[especie.fotoUrl] || `https://placehold.co/600x400/0369a1/FFFFFF?text=${encodeURIComponent(especie.nombreComun)}`;
    
    if (especie.nivelPeligro === 'critico' || especie.nivelPeligro === 'peligro') {
        estadoTexto = '🔴 ' + (especie.nivelPeligro === 'critico' ? 'Peligro Crítico' : 'En Peligro');
        colorFondo = '#E63946';
    } else if (especie.nivelPeligro === 'vulnerable') {
        estadoTexto = '🟡 Vulnerable';
        colorFondo = '#F9C74F';
    } else {
        estadoTexto = '🟢 Preocupación Menor';
        colorFondo = '#2A9D8F';
    }
    
    return `
        <div class="popup-container">
            <div class="popup-image">
                <img 
                    src="${imagenUrl}" 
                    alt="${especie.nombreComun}" 
                    onerror="this.src='https://placehold.co/600x400/0369a1/FFFFFF?text=${encodeURIComponent(especie.nombreComun)}'"
                >
            </div>
            <div class="popup-info">
                <h3 class="popup-title">${especie.nombreComun}</h3>
                <p class="popup-scientific-name">${especie.nombreCientifico}</p>
                <div style="background-color: ${colorFondo}; color: white; padding: 4px 10px; border-radius: 20px; display: inline-block; font-weight: 600; font-size: 0.8rem; margin-bottom: 10px;">
                    ${estadoTexto}
                </div>
                <p style="margin: 8px 0; font-size: 0.9rem;"><strong>📍 ${especie.lugarPanama || 'Panamá'}</strong></p>
                <p style="margin: 8px 0; font-size: 0.85rem; color: #444; line-height: 1.4;">${especie.habitat.substring(0, 100)}...</p>
                <a href="especies.html?id=${especie.id}" class="popup-link">
                    <i class="fas fa-book-open"></i> Ver más información
                </a>
            </div>
        </div>
    `;
}

// ========================================
// CARGAR ESPECIES EN EL MAPA
// ========================================
function cargarEspecies(especies) {
    // Limpiar marcadores existentes
    if (marcadores.length > 0) {
        marcadores.forEach(marker => map.removeLayer(marker));
    }
    marcadores = [];
    
    let contador = { rojos: 0, amarillos: 0, verdes: 0 };
    
    // Añadir marcador para cada especie
    especies.forEach(especie => {
        // Validar coordenadas
        if (!especie.coordenadas || especie.coordenadas.length !== 2) {
            console.warn(`⚠️ Coordenadas inválidas para ${especie.nombreComun}`);
            return;
        }
        
        const icono = crearIconoMarcador(especie.nivelPeligro);
        const marker = L.marker(especie.coordenadas, { icon: icono });
        
        // Añadir popup
        const popupContent = crearPopupContent(especie);
        marker.bindPopup(popupContent, {
            maxWidth: 300,
            className: 'popup-personalizado',
            autoPan: true,
            autoPanPadding: [60, 60],
            keepInView: true
        });
        
        // Centrado inteligente sin rebotes
        marker.on('popupopen', function(e) {
            const latlng = e.target.getLatLng();
            const currentZoom = map.getZoom();
            
            // Calcular zoom ideal
            const targetZoom = currentZoom < 10 ? 10 : currentZoom;
            
            // Animar el movimiento suavemente
            map.flyTo(latlng, targetZoom, {
                animate: true,
                duration: 0.7,
                easeLinearity: 0.3
            });
        });
        
        // Guardar datos
        marker.especieData = especie;
        
        // Contar por color
        if (especie.nivelPeligro === 'critico' || especie.nivelPeligro === 'peligro') contador.rojos++;
        else if (especie.nivelPeligro === 'vulnerable') contador.amarillos++;
        else contador.verdes++;
        
        marker.addTo(map);
        marcadores.push(marker);
    });
    
    console.log(`✅ Marcadores cargados: ${marcadores.length} total (🔴${contador.rojos} 🟡${contador.amarillos} 🟢${contador.verdes})`);
}

// ========================================
// SISTEMA DE FILTROS
// ========================================
function configurarFiltros() {
    const filtrosRegion = document.querySelectorAll('#filter-pacifico, #filter-caribe');
    const filtrosTipo = document.querySelectorAll('.tipo-filter');
    const filtrosPeligro = document.querySelectorAll('.peligro-filter');
    
    filtrosRegion.forEach(cb => cb.addEventListener('change', aplicarFiltros));
    filtrosTipo.forEach(cb => cb.addEventListener('change', aplicarFiltros));
    filtrosPeligro.forEach(cb => cb.addEventListener('change', aplicarFiltros));
    
    document.getElementById('reset-filters').addEventListener('click', restablecerFiltros);
}

function aplicarFiltros() {
    const regionesMarcadas = [];
    if (document.getElementById('filter-pacifico')?.checked) regionesMarcadas.push('pacifico');
    if (document.getElementById('filter-caribe')?.checked) regionesMarcadas.push('caribe');
    
    const tiposMarcados = Array.from(document.querySelectorAll('.tipo-filter:checked'))
        .map(cb => cb.value);
    
    // Obtener filtros de peligro marcados
    const peligroCheckboxes = document.querySelectorAll('.peligro-filter:checked');
    const categoriasSeleccionadas = Array.from(peligroCheckboxes).map(cb => cb.value);
    
    let especiesVisibles = 0;
    
    marcadores.forEach(marker => {
        const especie = marker.especieData;
        
        // Verificar región
        const cumpleRegion = regionesMarcadas.length === 0 || regionesMarcadas.includes(especie.region);
        
        // Verificar tipo
        const cumpleTipo = tiposMarcados.length === 0 || tiposMarcados.includes(especie.tipo);
        
        // Verificar peligro con lógica de 3 colores consolidada
        let cumplePeligro = false;
        
        if (categoriasSeleccionadas.length > 0) {
            // Verificar cada categoría seleccionada
            if (categoriasSeleccionadas.includes('critico')) {
                // Rojo incluye: critico Y peligro
                if (especie.nivelPeligro === 'critico' || especie.nivelPeligro === 'peligro') {
                    cumplePeligro = true;
                }
            }
            if (categoriasSeleccionadas.includes('vulnerable')) {
                // Amarillo incluye: vulnerable
                if (especie.nivelPeligro === 'vulnerable') {
                    cumplePeligro = true;
                }
            }
            if (categoriasSeleccionadas.includes('menor')) {
                // Verde incluye: menor
                if (especie.nivelPeligro === 'menor') {
                    cumplePeligro = true;
                }
            }
        }
        
        if (cumpleRegion && cumpleTipo && cumplePeligro) {
            if (!map.hasLayer(marker)) marker.addTo(map);
            especiesVisibles++;
        } else {
            if (map.hasLayer(marker)) map.removeLayer(marker);
        }
    });
    
    actualizarContador(especiesVisibles);
}

function restablecerFiltros() {
    document.querySelectorAll('.filters-panel input[type="checkbox"]').forEach(cb => {
        cb.checked = true;
    });
    
    marcadores.forEach(marker => {
        if (!map.hasLayer(marker)) marker.addTo(map);
    });
    
    actualizarContador(especiesData.length);
}

function actualizarContador(cantidad) {
    const elemento = document.getElementById('especies-count');
    if (elemento) elemento.textContent = cantidad;
}

// ========================================
// ESTADÍSTICAS
// ========================================
function mostrarEstadisticas() {
    console.log('📊 Especies por categoría:');
    console.log('   🔴 Crítico/En Peligro:', especiesData.filter(e => e.nivelPeligro === 'critico' || e.nivelPeligro === 'peligro').length);
    console.log('   🟡 Vulnerable:', especiesData.filter(e => e.nivelPeligro === 'vulnerable').length);
    console.log('   🟢 Menor:', especiesData.filter(e => e.nivelPeligro === 'menor').length);
}

// ========================================
// INICIAR MAPA
// ========================================
document.addEventListener('DOMContentLoaded', inicializarMapa);