'use strict';

/**
 * Ferreyra & Asociados — landing page
 * Todas las funciones se inicializan al cargar el DOM, cada una es independiente
 * y comentada para que sea fácil de entender/modificar.
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initSmoothScrollClose();
  initScrollFadeIn();
  initHeaderScrollShadow();
  initContactForm();
});

/* =====================================================
   MENÚ HAMBURGUESA (mobile)
   ===================================================== */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  if (!hamburger || !nav) return;

  const closeMenu = () => {
    nav.classList.remove('nav-open');
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  const toggleMenu = () => {
    const isOpen = nav.classList.toggle('nav-open');
    hamburger.classList.toggle('is-active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  };

  hamburger.addEventListener('click', toggleMenu);

  // Cierra el menú al elegir un link (útil en mobile, donde el menú tapa el contenido)
  nav.querySelectorAll('.nav-link, .nav-cta').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Cierra el menú con la tecla Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  // Cierra el menú si se clickea afuera de él
  document.addEventListener('click', (event) => {
    const clickedOutside = !nav.contains(event.target) && !hamburger.contains(event.target);
    if (clickedOutside) closeMenu();
  });
}

/* =====================================================
   SCROLL SUAVE A ANCLAS
   ===================================================== */
// El scroll suave en sí lo hace CSS (scroll-behavior: smooth + scroll-margin-top).
// Esta función solo se asegura de que el menú mobile se cierre al navegar,
// lo cual ya está cubierto en initMobileMenu(). Se deja como función separada
// por si en el futuro se necesita lógica extra de scroll (ej. offset dinámico).
function initSmoothScrollClose() {
  // Intencionalmente vacío: el comportamiento smooth se resuelve con CSS.
}

/* =====================================================
   ANIMACIÓN FADE-IN AL HACER SCROLL
   ===================================================== */
function initScrollFadeIn() {
  const elements = document.querySelectorAll('.fade-in');
  if (!elements.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target); // ya no hace falta seguir observando
        }
      });
    },
    { threshold: 0.15 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* =====================================================
   SOMBRA EN EL HEADER AL SCROLLEAR
   ===================================================== */
function initHeaderScrollShadow() {
  const header = document.getElementById('header');
  if (!header) return;

  const updateShadow = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  };

  updateShadow();
  window.addEventListener('scroll', updateShadow);
}

/* =====================================================
   FORMULARIO DE CONTACTO
   ===================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const status = document.getElementById('form-status');
  const ayudaError = document.getElementById('ayuda-error');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    status.className = 'form-status';

    // Validación nativa de los campos requeridos (nombre, contacto, situación)
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    // Validación manual: al menos un checkbox de "ayuda" marcado
    const ayudaChecks = form.querySelectorAll('input[name="ayuda"]:checked');
    if (ayudaChecks.length === 0) {
      ayudaError.classList.add('is-visible');
      return;
    }
    ayudaError.classList.remove('is-visible');

    // No hay backend todavía: armamos un mailto: como placeholder.
    // TODO: reemplazar por integración real (backend propio, Formspree, EmailJS, etc.)
    // cuando el cliente defina cómo quiere recibir las consultas.
    const nombre = form.nombre.value.trim();
    const contactoMedio = form['contacto-medio'].value.trim();
    const situacion = form.situacion.options[form.situacion.selectedIndex].text;
    const ayuda = Array.from(ayudaChecks).map((c) => c.value).join(', ');
    const mensaje = form.mensaje.value.trim();

    const asunto = encodeURIComponent(`Consulta de ${nombre} — Ferreyra & Asociados`);
    const cuerpo = encodeURIComponent(
      `Nombre: ${nombre}\n` +
      `Email/WhatsApp: ${contactoMedio}\n` +
      `Situación: ${situacion}\n` +
      `Necesita ayuda con: ${ayuda}\n` +
      `Mensaje: ${mensaje || '(sin mensaje adicional)'}`
    );

    window.location.href = `mailto:estudioferreyra@gmail.com?subject=${asunto}&body=${cuerpo}`;

    status.textContent = '¡Gracias! Se abrió tu cliente de correo para enviarnos la consulta.';
    status.classList.add('success');
    form.reset();
  });
}
