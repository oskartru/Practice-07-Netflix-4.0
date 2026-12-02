
/**
 * Navigation.js
 * Este archivo gestiona la navegación entre las secciones de la aplicación.
 * (This file manages the navigation between the sections of the application.)
 */

// Shows the section with the given id and hides the others.
// Extracted into its own function so that Movies.js can also navigate
// (e.g. after a search it jumps to the "movies" section).
const showSection = (targetId) => {
    document.querySelectorAll('section').forEach(section => {
        section.style.display = section.id === targetId ? 'block' : 'none';
    });
};

document.addEventListener('DOMContentLoaded', () => {
    // only the links of the navigation bar (buttons inside the views are handled by Movies.js)
    const links = document.querySelectorAll('nav a');

    links.forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            showSection(targetId);
        });
    });
});

// Inicialización: mostrar solo la primera sección.
// (Initialization: only show the first section.)
showSection(document.querySelector('section').id);
