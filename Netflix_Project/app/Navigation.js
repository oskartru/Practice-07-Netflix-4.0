
/**
 * Navigation.js
 * Este archivo gestiona la navegación entre las secciones de la aplicación.
 * (This file manages the navigation between the sections of the application.)
 *
 * Netflix 4.0:
 *  - The sections are slides of a Swiper carousel: they can be changed with a swipe
 *    gesture or by clicking the links of the navigation bar.
 *  - display: none / block can not be animated (there are no intermediate steps),
 *    so the visible section is chosen with swiper.slideTo() and its content is
 *    animated with AnimeJS.
 *  - The attributes of the <a> links decide what happens:
 *      href            -> target section (#home, #movies, #profile)
 *      navigation-type -> "slide": the section is shown with Swiper
 *      animation-type  -> animation of the section: "fade", "slide-up" or "zoom"
 *    All links use "slide-up" so that the app feels consistent, but the animation
 *    of each link can be changed only with its attribute.
 *  - The buttons that open a modal window also have an animation-type attribute
 *    (all of them use "zoom").
 */


// ---------- SECTIONS (SWIPER) ----------

const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('nav a');

// Index of a section inside the Swiper (0 = home, 1 = movies, 2 = profile)
const sectionIndex = (targetId) => [...sections].findIndex(section => section.id === targetId);

// Animation type of a section = animation-type attribute of its link in the navigation bar.
// Used when the user swipes (there is no clicked link in that case).
const sectionAnimationType = (targetId) => {
    const link = document.querySelector(`nav a[href="#${targetId}"]`);
    return link ? link.getAttribute('animation-type') : 'slide-up';
};

// The animation type of the next section change. It is set when a link is clicked,
// otherwise (swipe gesture, pagination) the type of the target section is used.
let nextAnimationType = null;


// ---------- ANIMATIONS BETWEEN SECTIONS (AnimeJS) ----------

// Starting values of each animation type (they all end at the normal state of the element)
const sectionAnimations = {
    'fade':     { opacity: [0, 1] },
    'slide-up': { opacity: [0, 1], translateY: [60, 0] },
    'zoom':     { opacity: [0, 1], scale: [0.85, 1] }
};

// Animates the content of a section with a timeline:
// first the title, then the content (offset '-=300': starts before the title has finished)
const animateSection = (section, animationType) => {
    const title   = section.querySelector('h1');
    const content = section.querySelector('h1 + div');
    const properties = sectionAnimations[animationType] || sectionAnimations['fade'];

    anime.timeline({
        easing: 'easeOutQuad',
        duration: 600
    })
    .add({ targets: [title],   ...properties })
    .add({ targets: [content], ...properties }, '-=300');
};

// Marks the link of the visible section as active
const updateActiveLink = (targetId) => {
    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + targetId);
    });
};

// Swiper initialization
const swiper = new Swiper('.swiper', {
    speed: 500,                                      // duration of the slide transition (ms)
    pagination: { el: '.swiper-pagination', clickable: true },
    noSwipingClass: 'swiper-no-swiping',             // elements with this class do not start a swipe
    on: {
        // Called after every slide change (link, swipe gesture or pagination dot)
        slideChange: (sw) => {
            const section = sections[sw.activeIndex];
            animateSection(section, nextAnimationType || sectionAnimationType(section.id));
            updateActiveLink(section.id);
            nextAnimationType = null;
        }
    }
});

// Goes to the section with the given id. Used by the links and by Movies.js
// (e.g. after a search it goes to the "movies" section).
const showSection = (targetId, animationType = sectionAnimationType(targetId)) => {
    const index = sectionIndex(targetId);
    if (index === -1) return;

    if (index === swiper.activeIndex) {
        animateSection(sections[index], animationType);   // already visible: only animate again
    } else {
        nextAnimationType = animationType;
        swiper.slideTo(index);                            // the slideChange event animates the section
    }
};


// ---------- MODAL WINDOW (AnimeJS toggle with play() and reverse()) ----------

const modal        = document.getElementById('modal');
const modalContent = modal.querySelector('.modal-content');

// Values of the modal content for each animation type (the dark background always fades)
const modalAnimations = {
    'fade':     { opacity: [0, 1] },
    'slide-up': { opacity: [0, 1], translateY: [100, 0] },
    'zoom':     { opacity: [0, 1], scale: [0.6, 1] }
};

let modalAnimation = null;   // the animation of the modal that is open at the moment

// Creates the opening animation of the modal. autoplay: false -> it only starts with play().
// The same animation is played in reverse to close the modal (toggle).
const createModalAnimation = (animationType) => {
    const animation = anime.timeline({
        easing: 'easeOutQuad',
        duration: 350,
        autoplay: false,
        complete: (anim) => {
            // when the closing animation (reversed) has finished, the modal is hidden
            if (anim.reversed) modal.classList.remove('open');
        }
    });
    animation
        .add({ targets: [modal],        opacity: [0, 1] })
        .add({ targets: [modalContent], ...(modalAnimations[animationType] || modalAnimations['zoom']) }, '-=200');
    return animation;
};

// Opens the modal window with the given view (HTML) and animation type
const openModal = (view, animationType = 'zoom') => {
    document.getElementById('modal-body').innerHTML = view;

    if (modal.classList.contains('open') && modalAnimation && !modalAnimation.reversed) {
        // the modal is already open (e.g. keywords -> my keywords): only the new content fades in
        anime({ targets: [document.getElementById('modal-body')], opacity: [0, 1], duration: 300, easing: 'easeOutQuad' });
        return;
    }

    modal.classList.add('open');
    modalAnimation = createModalAnimation(animationType);
    modalAnimation.play();
};

// Closes the modal window: the opening animation is played backwards
const closeModal = () => {
    if (!modal.classList.contains('open') || !modalAnimation || modalAnimation.reversed) return;

    modalAnimation.reverse();
    modalAnimation.completed = false;   // otherwise play() would restart the animation from the beginning
    modalAnimation.play();
};


// ---------- NAVIGATION EVENTS ----------

document.addEventListener('DOMContentLoaded', () => {
    navLinks.forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const navigationType = link.getAttribute('navigation-type');
            const animationType  = link.getAttribute('animation-type');
            const targetId       = link.getAttribute('href').substring(1);

            if (navigationType === 'slide') {
                showSection(targetId, animationType);
            }
        });
    });
});

// Inicialización: mostrar solo la primera sección.
// (Initialization: Swiper starts with the first slide, here it is animated and marked as active.)
animateSection(sections[0], sectionAnimationType(sections[0].id));
updateActiveLink(sections[0].id);
