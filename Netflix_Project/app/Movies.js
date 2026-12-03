/**
 * Movies.js
 * MVC code of the movie application (taken from Practice 6 - Netflix 3.0).
 * Changes for Netflix 4.0:
 *  - the views are no longer rendered into one #main div, but into the sections
 *    #search-form (Home), #results (Movies) and #my-movies (Profile)
 *  - show, edit, new, keywords and my keywords are opened in a modal window
 *  - navigation and modal window (with their animations) are in Navigation.js:
 *    showSection(id, animationType), openModal(view, animationType), closeModal()
 *  - buttons that open a modal have an animation-type attribute, like the links
 *  - the movies of the Profile can be reordered with drag and drop (DragDrop.js)
 */


// DATA MODEL

let initial_movies = [
    { title: "Superlópez", director: "Javier Ruiz Caldera", thumbnail: "files/superlopez.png" },
    { title: "Jurassic Park", director: "Steven Spielberg", thumbnail: "files/jurassicpark.png" },
    { title: "Interstellar", director: "Christopher Nolan", thumbnail: "files/interstellar.png" }
];

localStorage.my_movies = localStorage.my_movies || JSON.stringify(initial_movies);

// NETFLIX 2.0: TMDb API
const TMDB_API_URL = "https://api.themoviedb.org/3";
const TMDB_IMG_URL = "https://image.tmdb.org/t/p/w500";
let search_results = [];   // results of the last search, used by the "Add" buttons

// NETFLIX 3.0: custom keyword list, saved in localStorage (array of strings)
localStorage.my_keywords = localStorage.my_keywords || JSON.stringify([]);


// VIEWS

// Escapes text (e.g. data received from the TMDb API) before inserting it as HTML
const escapeHTML = (text) => String(text ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// PROFILE: local database
const indexView = (movies) => {
    let i = 0;
    let view = `<div class="movie-list">`;

    while (i < movies.length) {
        view += `
            <div class="movie swiper-no-swiping" data-my-id="${i}">  <!-- swiper-no-swiping: dragging the card does not change the slide -->
               <div class="movie-img">
                    <img class="show" data-my-id="${i}" animation-type="zoom" src="${escapeHTML(movies[i].thumbnail)}" onerror="this.src='files/noimage.png'"/>
               </div>
               <div class="title">
                   ${escapeHTML(movies[i].title) || "<em>No title</em>"}
               </div>
               <div class="actions">
                   <button class="show" data-my-id="${i}" animation-type="zoom">show</button>
                   <button class="edit" data-my-id="${i}" animation-type="zoom">edit</button>
                   <button class="delete" data-my-id="${i}">delete</button>
                </div>
            </div>\n`;
        i = i + 1;
    };

    view += `</div>
            <div class="actions">
                <button class="new" animation-type="zoom">add</button>
                <button class="reset">reset</button>
                <button class="my-keywords" animation-type="zoom">my keywords</button>
            </div>`;

    return view;
};


// MODAL: edit a movie
const editView = (i, movie) => {
    return `<h2>Edit Movie</h2>
        <div class="field">
        Title <br>
        <input  type="text" id="title" placeholder="Title"
                value="${escapeHTML(movie.title)}">
        </div>
        <div class="field">
        Director <br>
        <input  type="text" id="director" placeholder="Director"
                value="${escapeHTML(movie.director)}">
        </div>
        <div class="field">
        Thumbnail <br>
        <input  type="text" id="thumbnail" placeholder="Thumbnail URL"
                value="${escapeHTML(movie.thumbnail)}">
        </div>
        <div class="actions">
            <button class="update" data-my-id="${i}">Update</button>
            <button class="modal-close">Back</button>
        </div>`;
};


// MODAL: show the information of a movie
const showView = (movie) => {
    return `<h2>${escapeHTML(movie.title) || "<em>No title</em>"}</h2>
        <div class="show-img">
            <img src="${escapeHTML(movie.thumbnail)}" onerror="this.src='files/noimage.png'"/>
        </div>
        <p>
            <strong>Title:</strong> ${escapeHTML(movie.title)} <br>
            <strong>Director:</strong> ${escapeHTML(movie.director)}
        </p>
        <div class="actions">
            <button class="modal-close">Back</button>
        </div>`;
};


// MODAL: form to create a new movie
const newView = () => {
    return `<h2>Create Movie</h2>
        <div class="field">
        Title <br>
        <input  type="text" id="title" placeholder="Title">
        </div>
        <div class="field">
        Director <br>
        <input  type="text" id="director" placeholder="Director">
        </div>
        <div class="field">
        Thumbnail <br>
        <input  type="text" id="thumbnail" placeholder="Thumbnail URL">
        </div>
        <div class="actions">
            <button class="create">Create</button>
            <button class="modal-close">Back</button>
        </div>`;
};


// ----- NETFLIX 2.0: TMDb VIEWS -----

// HOME: search form. Optional: a message (e.g. validation error) and the previous query
const searchView = (message = "", query = "") => {
    return `<h2>Search Movies on TMDb</h2>
        <div class="field">
        Movie title <br>
        <input  type="text" id="query" placeholder="e.g. Titanic"
                value="${escapeHTML(query)}">
        </div>
        <p class="message">${escapeHTML(message)}</p>
        <div class="actions">
            <button class="search">Search</button>
        </div>`;
};

// MOVIES: search results in a grid: poster, title, release date, synopsis, "Add" and "Keywords"
const resultsView = (results) => {
    let view = `<h2>Search Results</h2>
        <p class="status" id="status"></p>`;

    if (results.length === 0) {
        view += `<p class="message">No movies were found. Please try another title.</p>`;
    } else {
        view += `<div class="result-grid">`;
        results.forEach((movie, i) => {
            let poster = movie.poster_path
                ? `${TMDB_IMG_URL}${movie.poster_path}`
                : "files/noimage.png";
            view += `
            <div class="result">
                <div class="result-img">
                    <img src="${poster}" onerror="this.src='files/noimage.png'"/>
                </div>
                <div class="title">${escapeHTML(movie.title) || "<em>No title</em>"}</div>
                <div class="date">Release date: ${escapeHTML(movie.release_date) || "unknown"}</div>
                <p class="overview">${escapeHTML(movie.overview) || "<em>No synopsis available</em>"}</p>
                <div class="actions">
                    <button class="add-from-api" data-my-id="${i}">Add</button>
                    <button class="keywords" data-my-id="${movie.id}" animation-type="zoom">Keywords</button>
                </div>
            </div>`;
        });
        view += `</div>`;
    }

    view += `<div class="actions">
                <button class="open-search">New search</button>
            </div>`;
    return view;
};

// MOVIES: shown before the first search
const noSearchView = () => {
    return `<p class="message">No search yet. Search a movie on the Home tab.</p>
        <div class="actions">
            <button class="open-search">Go to search</button>
        </div>`;
};


// ----- NETFLIX 3.0: KEYWORD VIEWS -----

// MODAL: keywords of the selected movie, each with an "Add to my list" button
// keywords: array of processed (clean, lowercase, sorted) strings
const keywordsView = (movieId, keywords, title = "") => {
    const my_keywords = JSON.parse(localStorage.my_keywords);

    let view = `<h2>Keywords${title ? ": " + escapeHTML(title) : ""}</h2>
        <p class="status" id="keyword-status"></p>`;

    if (keywords.length === 0) {
        view += `<p class="message">This movie has no keywords on TMDb.</p>`;
    } else {
        view += `<ul class="keyword-list">`;
        for (const keyword of keywords) {
            const in_list = my_keywords.includes(keyword);
            view += `
            <li>
                <span class="keyword">${escapeHTML(keyword)}</span>
                <button class="add-keyword" data-keyword="${escapeHTML(keyword)}"
                        ${in_list ? "disabled" : ""}>
                    ${in_list ? "In my list" : "Add to my list"}
                </button>
            </li>`;
        }
        view += `</ul>`;
    }

    view += `<div class="actions">
                <button class="modal-close">Back to results</button>
                <button class="my-keywords" animation-type="zoom">My keywords</button>
            </div>`;
    return view;
};

// MODAL: custom keyword list with a "Remove" button for each keyword
const myKeywordsView = (my_keywords) => {
    let view = `<h2>My Keywords</h2>`;

    if (my_keywords.length === 0) {
        view += `<p class="message">Your list is empty. Search a movie on TMDb and add some keywords.</p>`;
    } else {
        view += `<ul class="keyword-list">`;
        my_keywords.forEach((keyword, i) => {
            view += `
            <li>
                <span class="keyword">${escapeHTML(keyword)}</span>
                <button class="remove-keyword" data-my-id="${i}">Remove</button>
            </li>`;
        });
        view += `</ul>`;
    }

    view += `<div class="actions">
                <button class="modal-close">Back</button>
            </div>`;
    return view;
};


// CONTROLLERS

// PROFILE: renders the local database
const indexContr = () => {
    let my_movies = JSON.parse(localStorage.my_movies);
    document.getElementById('my-movies').innerHTML = indexView(my_movies);
    initDragDrop();   // the new cards can be dragged (DragDrop.js)
};

// NETFLIX 4.0: moves the movie at position "from" to position "to" (drag and drop)
const moveMovieContr = (from, to) => {
    let my_movies = JSON.parse(localStorage.my_movies);
    const [movie] = my_movies.splice(from, 1);   // remove the movie from its old position
    my_movies.splice(to, 0, movie);              // insert it at the new position
    localStorage.my_movies = JSON.stringify(my_movies);
    indexContr();
};

const showContr = (i, animationType) => {
    let movie = JSON.parse(localStorage.my_movies)[i];
    openModal(showView(movie), animationType);
};

const newContr = (animationType) => {
    openModal(newView(), animationType);
};

const createContr = () => {
    let title     = document.getElementById('title').value.trim();
    let director  = document.getElementById('director').value.trim();
    let thumbnail = document.getElementById('thumbnail').value.trim();

    // Validate user input: title and director are required
    if (title === "" || director === "") {
        alert("Please enter at least a title and a director.");
        return;
    }

    let my_movies = JSON.parse(localStorage.my_movies);
    my_movies.push({ title: title, director: director, thumbnail: thumbnail });
    localStorage.my_movies = JSON.stringify(my_movies);
    closeModal();
    indexContr();
};

const editContr = (i, animationType) => {
    let movie = JSON.parse(localStorage.my_movies)[i];
    openModal(editView(i, movie), animationType);
};

const updateContr = (i) => {
    let my_movies = JSON.parse(localStorage.my_movies);
    my_movies[i].title     = document.getElementById('title').value;
    my_movies[i].director  = document.getElementById('director').value;
    my_movies[i].thumbnail = document.getElementById('thumbnail').value;
    localStorage.my_movies = JSON.stringify(my_movies);
    closeModal();
    indexContr();
};

const deleteContr = (i) => {
    // Generates confirmation dialog: Accept button returns true, Cancel false
    let my_movies = JSON.parse(localStorage.my_movies);
    if (confirm(`Do you really want to delete "${my_movies[i].title}"?`)) {
        // NETFLIX 4.0 - extra animation: the card shrinks and fades out (AnimeJS).
        // Only when the animation is complete, the movie is deleted and the list rendered again.
        const card = document.querySelector(`#my-movies .movie[data-my-id="${i}"]`);

        anime({
            targets: [card],
            scale: [1, 0],
            opacity: [1, 0],
            duration: 400,
            easing: 'easeInQuad',
            complete: () => {
                my_movies.splice(i, 1);
                localStorage.my_movies = JSON.stringify(my_movies);
                indexContr();
            }
        });
    }
};

const resetContr = () => {
    localStorage.my_movies = JSON.stringify([...initial_movies]);
    indexContr();
};


// ----- NETFLIX 2.0: TMDb CONTROLLERS -----

// GET request to the TMDb API. Throws an Error with a clear message if something fails
const tmdbGet = async (path) => {
    if (typeof TMDB_TOKEN === "undefined" || TMDB_TOKEN === "" || TMDB_TOKEN === "YOUR_API_READ_ACCESS_TOKEN") {
        throw new Error("No TMDb API token found. Please add your token to config.js.");
    }

    const options = {
        method: 'GET',
        headers: {
            accept: 'application/json',
            Authorization: 'Bearer ' + TMDB_TOKEN
        }
    };

    let response;
    try {
        response = await fetch(TMDB_API_URL + path, options);
    } catch (err) {
        // fetch only rejects if the request could not be sent (e.g. no internet connection)
        throw new Error("Could not connect to TMDb. Please check your internet connection.");
    }

    if (response.status === 401) throw new Error("Invalid TMDb API token. Please check config.js.");
    if (!response.ok)            throw new Error(`TMDb request failed (HTTP ${response.status}).`);

    return response.json();
};

// HOME: shows the search form
const searchFormContr = () => {
    document.getElementById('search-form').innerHTML = searchView();
};

// Goes back to the Home tab to start a new search
const openSearchContr = () => {
    showSection('home');
    document.getElementById('query').focus();
};

// Validates the query, searches TMDb and shows the results in the Movies tab
const searchContr = async (query) => {
    query = (query || "").trim();

    // Validation: not empty, max. 100 characters, only letters, numbers, spaces and common punctuation
    if (query === "") {
        document.getElementById('search-form').innerHTML = searchView("Please enter a movie title.", query);
        return;
    }
    if (query.length > 100 || !/^[\p{L}\p{N}\s.,:;'!?&()\-]+$/u.test(query)) {
        document.getElementById('search-form').innerHTML = searchView("The search term contains invalid characters.", query);
        return;
    }

    try {
        const response = await tmdbGet('/search/movie?query=' + encodeURIComponent(query));
        search_results = response.results || [];
        document.getElementById('results').innerHTML = resultsView(search_results);
        document.getElementById('search-form').innerHTML = searchView("", query);
        showSection('movies');
    } catch (err) {
        document.getElementById('search-form').innerHTML = searchView(err.message, query);
    }
};

// Adds a movie from the search results to the local database (localStorage)
// Returns true if the movie was added, false otherwise
const addFromAPIContr = async (movie) => {
    const status = document.getElementById('status');

    // Validate the data before adding
    if (!movie || !movie.title) {
        status.textContent = "This movie has no valid data and cannot be added.";
        return false;
    }

    try {
        // The search results do not include the director, so it is requested separately
        const credits = await tmdbGet(`/movie/${movie.id}/credits`);
        const directors = (credits.crew || [])
            .filter(person => person.job === "Director")
            .map(person => person.name);

        const new_movie = {
            title:     movie.title,
            director:  directors.join(", ") || "Unknown",
            thumbnail: movie.poster_path ? TMDB_IMG_URL + movie.poster_path : "files/noimage.png"
        };

        // Avoid duplicates: same title and same director
        const my_movies = JSON.parse(localStorage.my_movies);
        const exists = my_movies.some(m =>
            (m.title || "").trim().toLowerCase()    === new_movie.title.trim().toLowerCase() &&
            (m.director || "").trim().toLowerCase() === new_movie.director.trim().toLowerCase()
        );
        if (exists) {
            status.textContent = `"${new_movie.title}" is already in your movies.`;
            return false;
        }

        my_movies.push(new_movie);
        localStorage.my_movies = JSON.stringify(my_movies);
        status.textContent = `"${new_movie.title}" was added to your movies.`;
        indexContr();   // the Profile tab shows the new movie immediately
        return true;
    } catch (err) {
        status.textContent = err.message;
        return false;
    }
};


// ----- NETFLIX 3.0: KEYWORD CONTROLLERS -----

// Cleans one keyword with a regular expression (example from the task description)
const cleanKeyword = (keyword) => {
    return keyword
        .replace(/[^a-zñáéíóú0-9 ]+/igm, "")  // Remove special characters
        .trim()                               // Remove leading and trailing spaces
        .toLowerCase();                       // Convert to lowercase
};

// Processes the keywords from the API: clean, lowercase, no duplicates, sorted
// keywords: array of objects from TMDb, e.g. [{ id: 1, name: "Shipwreck" }, ...]
const processKeywords = (keywords) => {
    const list = [];
    for (const keyword of keywords) {                       // iterate over all keywords
        const clean = cleanKeyword(keyword.name || "");
        if (clean !== "" && !list.includes(clean)) {        // skip empty words and duplicates
            list.push(clean);
        }
    }
    return list.sort((a, b) => a.localeCompare(b));        // alphabetical order
};

// Requests the keywords of a movie from TMDb and shows them in the modal window
const keywordsContr = async (movieId, animationType) => {
    const movie = search_results.find(m => m.id === movieId);
    const title = movie ? movie.title : "";

    try {
        const response = await tmdbGet(`/movie/${movieId}/keywords`);
        const keywords = processKeywords(response.keywords || []);
        openModal(keywordsView(movieId, keywords, title), animationType);
    } catch (err) {
        openModal(keywordsView(movieId, [], title), animationType);
        document.getElementById('keyword-status').textContent = err.message;
        document.querySelector('#modal-body p.message').remove();   // the error replaces the "no keywords" message
    }
};

// Adds a keyword to the custom list in localStorage. Returns true if it was added
const addKeywordToList = (keyword) => {
    const status = document.getElementById('keyword-status');
    const clean = cleanKeyword(keyword || "");               // validate again before saving

    if (clean === "") {
        status.textContent = "This keyword is not valid.";
        return false;
    }

    const my_keywords = JSON.parse(localStorage.my_keywords);
    if (my_keywords.includes(clean)) {
        status.textContent = `"${clean}" is already in your list.`;
        return false;
    }

    my_keywords.push(clean);
    localStorage.my_keywords = JSON.stringify(my_keywords);
    status.textContent = `"${clean}" was added to your list.`;
    return true;
};

// Shows the custom keyword list (sorted alphabetically) in the modal window
const myKeywordsContr = (animationType) => {
    const my_keywords = JSON.parse(localStorage.my_keywords).sort((a, b) => a.localeCompare(b));
    localStorage.my_keywords = JSON.stringify(my_keywords);  // keep stored order = displayed order
    openModal(myKeywordsView(my_keywords), animationType);
};

// Removes a keyword from the custom list and shows the updated list
const removeKeywordContr = (i) => {
    const my_keywords = JSON.parse(localStorage.my_keywords);
    my_keywords.splice(i, 1);
    localStorage.my_keywords = JSON.stringify(my_keywords);
    myKeywordsContr();
};


// EVENT ROUTER
const matchEvent = (ev, sel) => ev.target.matches(sel);
const myId = (ev) => Number(ev.target.dataset.myId);
const animType = (ev) => ev.target.getAttribute('animation-type') || undefined;   // undefined -> default animation

document.addEventListener('click', ev => {
    // Modal window: close button, "Back" buttons or click on the dark background
    if      (matchEvent(ev, '.modal-close, #modal')) closeModal ();
    // Profile (local database)
    else if (matchEvent(ev, '.edit'))   editContr   (myId(ev), animType(ev));
    else if (matchEvent(ev, '.update')) updateContr (myId(ev));
    else if (matchEvent(ev, '.show'))   showContr   (myId(ev), animType(ev));
    else if (matchEvent(ev, '.new'))    newContr    (animType(ev));
    else if (matchEvent(ev, '.create')) createContr ();
    else if (matchEvent(ev, '.delete')) deleteContr (myId(ev));
    else if (matchEvent(ev, '.reset'))  resetContr  ();
    // Netflix 2.0
    else if (matchEvent(ev, '.open-search')) openSearchContr ();
    else if (matchEvent(ev, '.search'))      searchContr (document.getElementById('query').value);
    else if (matchEvent(ev, '.add-from-api')) {
        const button = ev.target;
        button.disabled = true;               // prevents pressing the button multiple times
        button.textContent = "Adding...";
        addFromAPIContr(search_results[myId(ev)]).then(added => {
            if (added) {
                button.textContent = "Added";  // stays disabled: movie is already saved
            } else {
                button.textContent = "Add";
                button.disabled = false;
            }
        });
    }
    // Netflix 3.0
    else if (matchEvent(ev, '.keywords'))       keywordsContr      (myId(ev), animType(ev));
    else if (matchEvent(ev, '.my-keywords'))    myKeywordsContr    (animType(ev));
    else if (matchEvent(ev, '.remove-keyword')) removeKeywordContr (myId(ev));
    else if (matchEvent(ev, '.add-keyword')) {
        const button = ev.target;
        if (addKeywordToList(button.dataset.keyword)) {
            button.textContent = "In my list";
            button.disabled = true;
        }
    }
});

// Enter key in the search field also starts the search
document.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' && matchEvent(ev, '#query')) searchContr (ev.target.value);
    if (ev.key === 'Escape') closeModal ();
});


// Initialization: render the three sections
searchFormContr();
document.getElementById('results').innerHTML = noSearchView();
indexContr();
