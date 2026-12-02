/**
 * DragDrop.js
 * Netflix 4.0 - Drag and drop with InteractJS to reorder the movies of the Profile.
 *
 * - Every movie card has a handle (.drag-handle). The handle is the draggable
 *   element: only there the drag starts, so on mobile the rest of the card can
 *   still be used to scroll the list, and a click on the poster still opens "show".
 * - Every movie card is also a dropzone: when a card is dropped on another card,
 *   the movie is moved to that position (moveMovieContr() in Movies.js).
 * - One instance of the class DraggableMovie per card stores its own position
 *   (dPos), so several cards can be dragged without mixing their positions.
 */


// ---------- DRAGGABLE: one instance per movie card ----------

class DraggableMovie {

    constructor(card) {
        this.card   = card;                                   // element that moves
        this.handle = card.querySelector('.drag-handle');     // element that starts the drag
        this.dPos   = { x: 0, y: 0 };                         // accumulated deltas

        this.interactable = interact(this.handle).draggable({
            listeners: {
                start: (ev) => this.start(ev),
                move:  (ev) => this.move(ev),
                end:   (ev) => this.end(ev)
            }
        });
    }

    // dragstart: the card is marked and put on top of the other cards
    start(ev) {
        this.card.classList.add('dragging');
        this.card.style.zIndex = 10;
    }

    // dragmove: the deltas (ev.dx, ev.dy) are added to the stored position
    // and the card is moved with a CSS transform
    move(ev) {
        this.dPos.x += ev.dx;
        this.dPos.y += ev.dy;
        this.card.style.transform = `translate(${this.dPos.x}px, ${this.dPos.y}px)`;
    }

    // dragend: the card goes back to its place (if it was dropped on another
    // card, the list is rendered again in the new order by moveMovieContr())
    end(ev) {
        this.dPos = { x: 0, y: 0 };
        this.card.style.transform = '';
        this.card.style.zIndex = '';
        this.card.classList.remove('dragging');
    }

    // removes the InteractJS events (used before the list is rendered again)
    destroy() {
        this.interactable.unset();
    }
}


// ---------- DROPZONE: every movie card ----------

// The selector is used, so the dropzone also works for the cards that are
// created later (the list is rendered again after every change).
interact('#my-movies .movie').dropzone({
    accept: '.drag-handle',    // only the handles of the movie cards can be dropped
    overlap: 'pointer',        // the card under the mouse / finger is the target

    // checker: the dragged card is also a dropzone and is always under the pointer,
    // so it is ignored -> only the other cards can be the target
    checker: (dragEvent, event, dropped, dropzone, dropElement, draggable, draggableElement) => {
        return dropped && dropElement !== draggableElement.closest('.movie');
    },

    // a card enters the dropzone: the target is marked
    ondragenter: (ev) => {
        ev.target.classList.add('drop-target');
    },

    // the card leaves the dropzone: the mark is removed
    ondragleave: (ev) => {
        ev.target.classList.remove('drop-target');
    },

    // the card is dropped: the movie is moved to the position of the target
    ondrop: (ev) => {
        ev.target.classList.remove('drop-target');
        const from = Number(ev.relatedTarget.closest('.movie').dataset.myId);   // dragged movie
        const to   = Number(ev.target.dataset.myId);                            // target movie
        // setTimeout: the list is rendered again after InteractJS has finished the drag (dragend)
        if (from !== to) setTimeout(() => moveMovieContr(from, to), 0);
    }
});


// ---------- INITIALIZATION ----------

let draggableMovies = [];

// Creates one DraggableMovie for each card of the Profile.
// Called by indexContr() every time the list is rendered.
const initDragDrop = () => {
    draggableMovies.forEach(draggable => draggable.destroy());   // the old cards do not exist anymore
    draggableMovies = [...document.querySelectorAll('#my-movies .movie')]
        .map(card => new DraggableMovie(card));
};
