/* ==========================================================================
   DESCARGAYA - LÓGICA DE INTERACCIÓN Y ANIMACIONES (script.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. HEADER SCROLL EFFECT
  // ==========================================
  const header = document.querySelector('header');
  
  const handleScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Ejecutar al cargar por si inicia con scroll

  // ==========================================
  // 2. MENÚ MÓVIL (HAMBURGUESA)
  // ==========================================
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  const toggleMenu = () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    // Previene el scroll del body cuando el menú está abierto
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : 'auto';
  };

  const closeMenu = () => {
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
    document.body.style.overflow = 'auto';
  };

  hamburger.addEventListener('click', toggleMenu);

  // Cerrar menú al hacer clic en un enlace
  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Cerrar menú si se hace clic fuera del menú en pantallas móviles
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('active') && 
        !navMenu.contains(e.target) && 
        !hamburger.contains(e.target)) {
      closeMenu();
    }
  });

  // ==========================================
  // 3. SCROLL SUAVE CON OFFSET PARA HEADER FIXED
  // ==========================================
  const internalLinks = document.querySelectorAll('a[href^="#"]');
  const headerHeight = 80; // Altura promedio del header scrolled

  internalLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerHeight;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ==========================================
  // 4. ACCORDEON FAQ INTERACTIVO
  // ==========================================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Cerrar otros elementos abiertos (comportamiento de acordeón estricto)
      faqItems.forEach(otherItem => {
        if (otherItem !== item && otherItem.classList.contains('active')) {
          otherItem.classList.remove('active');
          otherItem.querySelector('.faq-answer').style.maxHeight = null;
        }
      });

      // Alternar el estado del elemento actual
      if (isActive) {
        item.classList.remove('active');
        answer.style.maxHeight = null;
      } else {
        item.classList.add('active');
        // Calcula la altura exacta para la transición CSS
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // Ajustar la altura del FAQ activo si la ventana cambia de tamaño
  window.addEventListener('resize', () => {
    faqItems.forEach(item => {
      if (item.classList.contains('active')) {
        const answer = item.querySelector('.faq-answer');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // ==========================================
  // 5. ANIMACIONES AL HACER SCROLL (Intersection Observer)
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Dejar de observar una vez que ya apareció en pantalla
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15, // Se activa cuando el 15% del elemento está en pantalla
    rootMargin: '0px 0px -50px 0px' // Margen inferior para retrasar un poco la aparición
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

  // ==========================================
  // 6. DETECCIÓN DE SECCIÓN ACTIVA EN MENÚ (ScrollSpy)
  // ==========================================
  const sections = document.querySelectorAll('section[id]');
  
  const scrollSpy = () => {
    const currentScrollY = window.pageYOffset;
    
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - headerHeight - 50;
      const sectionId = current.getAttribute('id');
      const menuLink = document.querySelector(`.nav-menu a[href*="${sectionId}"]`);
      
      if (menuLink) {
        if (currentScrollY > sectionTop && currentScrollY <= sectionTop + sectionHeight) {
          menuLink.classList.add('active');
        } else {
          menuLink.classList.remove('active');
        }
      }
    });
  };

  window.addEventListener('scroll', scrollSpy);
  scrollSpy(); // Ejecutar al cargar para sincronizar el estado inicial
});
