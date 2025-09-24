const apiUrl = 'https://json.extendsclass.com/bin/566e04e1db10';
 
let movies = [];  // will store data from API
 
const allMoviesList = document.getElementById('all-movies-list');
const favoritesList = document.getElementById('favorites-list');
const input = document.getElementById('movie-input');
const addButton = document.getElementById('add-button');
const messageP = document.getElementById('message');
 
const modal = document.getElementById('modal');
const modalClose = document.getElementById('modal-close');
const modalTitle = document.getElementById('modal-title');
const modalDirector = document.getElementById('modal-director');
const modalYear = document.getElementById('modal-year');
const modalRating = document.getElementById('modal-rating');
const modalDescription = document.getElementById('modal-description');
 
// Load favorites from localStorage
function getFavorites() {
  const fav = localStorage.getItem('favoriteMovies');
  if (fav) {
    try {
      return JSON.parse(fav);
    } catch (e) {
      return [];
    }
  }
  return [];
}
 
function saveFavorites(favArr) {
  localStorage.setItem('favoriteMovies', JSON.stringify(favArr));
}
 
let favorites = getFavorites();
 
// Fetch movies from API
async function fetchMovies() {
  try {
    const resp = await fetch(apiUrl);
    if (!resp.ok) throw new Error('Network response was not ok');
    const data = await resp.json();
    movies = data;
    renderAllMovies();
    renderFavorites();
  } catch (error) {
    console.error('Fetch error:', error);
    messageP.textContent = 'Could not load movies from API.';
  }
}
 
// Render all movies
function renderAllMovies() {
  allMoviesList.innerHTML = '';
  movies.forEach((movie, index) => {
    const li = document.createElement('li');
    li.textContent = movie.title;
    li.addEventListener('click', () => openModal(movie));
    allMoviesList.appendChild(li);
  });
}
 
// Modal functions
function openModal(movie) {
  modalTitle.textContent = movie.title;
  modalDirector.textContent = movie.director || 'Unknown';
  modalYear.textContent = movie.release_date ? movie.release_date.split('-')[0] : 'Unknown';
  modalRating.textContent = movie.vote_average != null ? movie.vote_average : 'N/A';
  modalDescription.textContent = movie.overview || '';
  modal.classList.remove('modal-hidden');
  modal.classList.add('modal-visible');
}
 
modalClose.addEventListener('click', () => {
  modal.classList.remove('modal-visible');
  modal.classList.add('modal-hidden');
});
 
// Add favorite movie
addButton.addEventListener('click', () => {
  const title = input.value.trim();
  messageP.textContent = '';
 
  if (!title) {
    messageP.textContent = 'Please enter a movie title.';
    return;
  }
 
  // Check if movie exists in API
  const movie = movies.find(m => m.title.toLowerCase() === title.toLowerCase());
  if (!movie) {
    messageP.textContent = 'Movie not found.';
    return;
  }
 
  // Check duplicates in favorites
  if (favorites.some(fav => fav.id === movie.id)) {
    messageP.textContent = 'Movie already in favorites.';
    return;
  }
 
  favorites.push({ id: movie.id, title: movie.title });
  saveFavorites(favorites);
  renderFavorites();
  input.value = '';
});
 
// Render favorites list
function renderFavorites() {
  favoritesList.innerHTML = '';
  favorites.forEach(fav => {
    const li = document.createElement('li');
    li.textContent = fav.title;
 
    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => {
      favorites = favorites.filter(f => f.id !== fav.id);
      saveFavorites(favorites);
      renderFavorites();
    });
 
    li.appendChild(removeBtn);
    favoritesList.appendChild(li);
  });
}
 
// Close popup   if clicking outside content
window.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.classList.remove('modal-visible');
    modal.classList.add('modal-hidden');
  }
});
 
// Start
fetchMovies();