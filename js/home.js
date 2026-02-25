// ========================================
// HOME.JS - PÁGINA PRINCIPAL
// Interactividad y animaciones
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🏠 Página de inicio cargada');
    
    // Inicializar animaciones
    initScrollAnimations();
    
    // Configurar smooth scroll para el indicador
    setupScrollIndicator();
    
    // Mostrar mensaje de bienvenida (opcional)
    showWelcomeMessage();
});

// ========================================
// ANIMACIONES AL HACER SCROLL
// ========================================
function initScrollAnimations() {
    // Observador de intersección para animar elementos cuando aparecen
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                // Dejar de observar después de animar
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    // Observar todas las tarjetas de características
    document.querySelectorAll('.feature-card').forEach(card => {
        observer.observe(card);
    });
}

// ========================================
// INDICADOR DE SCROLL
// ========================================
function setupScrollIndicator() {
    const scrollIndicator = document.querySelector('.scroll-indicator');
    
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            // Scroll suave hacia la sección de características
            const featuresSection = document.querySelector('.features-section');
            if (featuresSection) {
                featuresSection.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
        
        // Ocultar indicador cuando se hace scroll hacia abajo
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollIndicator.style.opacity = '0';
                scrollIndicator.style.visibility = 'hidden';
            } else {
                scrollIndicator.style.opacity = '0.8';
                scrollIndicator.style.visibility = 'visible';
            }
        });
    }
}

// ========================================
// MENSAJE DE BIENVENIDA (OPCIONAL)
// ========================================
function showWelcomeMessage() {
    // Solo mostrar si es la primera visita en esta sesión
    const hasVisited = sessionStorage.getItem('homeVisited');
    
    if (!hasVisited) {
        console.log('🎉 ¡Bienvenido a Guardianes del Mar!');
        
        // Pequeña animación de bienvenida (opcional)
        const heroTitle = document.querySelector('.hero-title');
        if (heroTitle) {
            heroTitle.style.transform = 'scale(1)';
        }
        
        // Marcar como visitado
        sessionStorage.setItem('homeVisited', 'true');
    }
}

// ========================================
// EFECTO PARALLAX SUAVE EN LAS OLAS (OPCIONAL)
// ========================================
window.addEventListener('scroll', () => {
    const waves = document.querySelectorAll('.wave');
    const scrollY = window.scrollY;
    
    waves.forEach((wave, index) => {
        // Efecto parallax: las olas se mueven a diferentes velocidades
        const speed = 0.1 + (index * 0.05);
        wave.style.transform = `translateY(${scrollY * speed}px)`;
    });
});

// ========================================
// ANIMACIÓN DE ENTRADA PARA EL CONTENIDO
// ========================================
// Ya está manejada por CSS, pero podemos añadir 
// un efecto adicional cuando la página carga
window.addEventListener('load', () => {
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        heroContent.classList.add('content-loaded');
    }
    
    console.log('✅ Página de inicio completamente cargada');
});