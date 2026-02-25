// ========================================
// COMO-AYUDAR.JS - ACCIONES DE CONSERVACIÓN
// Interactividad para la sección Cómo Ayudar
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🌱 Sección Cómo Ayudar cargada');
    
    // Inicializar animaciones al hacer scroll
    initScrollAnimations();
    
    // Agregar tooltips a los enlaces externos
    setupExternalLinks();
    
    // Verificar si venimos de otra página
    checkForHash();
});

// ========================================
// ANIMACIONES AL HACER SCROLL
// ========================================
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    // Observar tarjetas de organizaciones que no tienen la clase fade-in inicial
    document.querySelectorAll('.org-card:not(.fade-in)').forEach(card => {
        observer.observe(card);
    });
}

// ========================================
// ENLACES EXTERNOS - SEGURIDAD Y UX
// ========================================
function setupExternalLinks() {
    const externalLinks = document.querySelectorAll('.org-enlace');
    
    externalLinks.forEach(link => {
        // Asegurar que todos los enlaces externos tengan target="_blank" y rel="noopener"
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
        
        // Agregar título para accesibilidad
        const orgName = link.closest('.org-card')?.querySelector('.org-nombre')?.textContent || 'organización';
        link.setAttribute('title', `Abrir sitio web de ${orgName} en nueva ventana`);
    });
}

// ========================================
// COMPARTIR EN REDES SOCIALES
// ========================================
window.compartirAcciones = function() {
    const texto = '🌊 ¡Yo soy Guardián del Mar! Aprende cómo proteger las especies marinas de Panamá: reduce plásticos, participa en limpiezas y apoya la conservación.';
    const url = window.location.href;
    
    // Detectar si el navegador soporta Web Share API (móviles principalmente)
    if (navigator.share) {
        navigator.share({
            title: 'Guardianes del Mar - Cómo Ayudar',
            text: texto,
            url: url
        })
        .then(() => console.log('Contenido compartido'))
        .catch((error) => {
            console.log('Error al compartir:', error);
            // Fallback a copiar al portapapeles
            fallbackCompartir(texto, url);
        });
    } else {
        // Fallback para desktop
        fallbackCompartir(texto, url);
    }
}

function fallbackCompartir(texto, url) {
    const mensaje = `${texto}\n\n${url}`;
    
    // Copiar al portapapeles
    navigator.clipboard.writeText(mensaje).then(() => {
        mostrarNotificacion('✅ ¡Enlace copiado al portapapeles! Compártelo donde quieras.');
    }).catch(() => {
        // Si falla la copia, abrir ventana de email
        window.location.href = `mailto:?subject=Guardianes del Mar - Cómo Ayudar&body=${encodeURIComponent(mensaje)}`;
    });
}

// ========================================
// NOTIFICACIÓN TEMPORAL
// ========================================
function mostrarNotificacion(mensaje) {
    // Crear elemento de notificación
    const notificacion = document.createElement('div');
    notificacion.className = 'notificacion-temp';
    notificacion.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${mensaje}</span>
    `;
    
    // Estilos para la notificación
    notificacion.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--ocean-principal);
        color: white;
        padding: 1rem 2rem;
        border-radius: 50px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        animation: slideUp 0.3s ease;
        font-weight: 500;
    `;
    
    document.body.appendChild(notificacion);
    
    // Eliminar después de 3 segundos
    setTimeout(() => {
        notificacion.style.animation = 'slideDown 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notificacion);
        }, 300);
    }, 3000);
}

// ========================================
// NAVEGACIÓN POR HASH (para enlaces desde otras páginas)
// ========================================
function checkForHash() {
    const hash = window.location.hash;
    if (hash) {
        const elemento = document.querySelector(hash);
        if (elemento) {
            setTimeout(() => {
                elemento.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                // Resaltar temporalmente
                elemento.style.transition = 'all 0.3s';
                elemento.style.boxShadow = '0 0 0 4px var(--warning-yellow)';
                setTimeout(() => {
                    elemento.style.boxShadow = '';
                }, 2000);
            }, 300);
        }
    }
}

// ========================================
// ANIMACIÓN PARA LOS ÍCONOS DE CORAZÓN
// ========================================
// El CSS ya maneja la animación "latido" para los corazones