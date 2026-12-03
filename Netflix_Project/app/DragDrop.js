/**
 * DragDrop.js
 * Netflix 4.0 - Drag and drop with InteractJS to reorder the movies of the Profile.
 *
 * - Every movie card is draggable. Because there are several cards, a class is
 *   used: every card has its own instance with its own position (dPos).
 * - Every movie card is also a dropzone: when a card is dropped on another card,
 *   the movie is moved to that position (moveMovieContr() in Movies.js).
 */


// ---------- DRAGGABLE: one instance of the class per movie card ----------

class DraggableMovie {

    constructor(element) {
        this.element = element;
        this.dPos = { x: 0, y: 0 };     // accumulated deltas of the drag

        interact(this.element).draggable({
            listeners: {
                start: (ev) => this.start(ev),
                move:  (ev) => this.move(ev),
                end:   (ev) => this.end(ev)
            }
        });
    }

    // dragstart: the dragged card is put on top of the other cards
    start(ev) {
        ev.target.classList.add('dragging');
        ev.target.style.zIndex = 10;
    }

    // dragmove: the deltas are added to the stored position and applied with transform
    move(ev) {
        this.dPos.x += ev.dx;
        this.dPos.y += ev.dy;
        ev.target.style.transform = `translate(${this.dPos.x}px, ${this.dPos.y}px)`;
    }

    // dragend: the card goes back to its place and its styles are reset
    end(ev) {
        this.dPos = { x: 0, y: 0 };
        ev.target.style.transform = '';
        ev.target.style.zIndex = '';
        ev.target.classList.remove('dragging');
    }
}


// ---------- DROPZONE: every movie card ----------

interact('#my-movies .movie').dropzone({

    // enter: a card is dragged over this card -> it is marked
    ondragenter: (ev) => {
        ev.target.classList.add('drop-target');
    },

    // leave: the card leaves this card -> the mark is removed
    ondragleave: (ev) => {
        ev.target.classList.remove('drop-target');
    },

    // drop: the dragged movie (relatedTarget) is moved to the position of this movie (target)
    ondrop: (ev) => {
        ev.target.classList.remove('drop-target');
        const from = Number(ev.relatedTarget.dataset.myId);
        const to   = Number(ev.target.dataset.myId);
        moveMovieContr(from, to);
        animateMovedCard(to);
    }
});


// ---------- EXTRA ANIMATION (phase 4): the moved card "pops" at its new place ----------

// The list was rendered again, so the moved movie is now the card with data-my-id = to
const animateMovedCard = (position) => {
    const card = document.querySelector(`#my-movies .movie[data-my-id="${position}"]`);

    anime({
        targets: [card],          // which element: the moved movie card
        scale: [1.1, 1],          // which property: from 110 % back to the normal size
        duration: 400,            // how: 400 ms with a soft deceleration at the end
        easing: 'easeOutQuad'
    });
};


// ---------- INITIALIZATION ----------

// Creates one instance for every movie card that is found.
// Called by indexContr() in Movies.js every time the list is rendered.
const initDragDrop = () => {
    document.querySelectorAll('#my-movies .movie').forEach(card => new DraggableMovie(card));
};
