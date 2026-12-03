const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const moviesGrid = document.getElementById('movies-grid');
const statusMessage = document.getElementById('status-message');

const modal = document.getElementById('modal');
const modalBody = document.getElementById('modal-body');
const closeModalBtn = document.getElementById('close-modal');

const API_URL = 'https://api.tvmaze.com/search/shows?q=';
const TOP_URL = 'https://api.tvmaze.com/shows?page=0';
const PLACEHOLDER_IMG = 'https://via.placeholder.com/210x295/1e293b/94a3b8?text=Немає+постера';

window.addEventListener('DOMContentLoaded', () => {
    loadTop();
});

searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
        fetchMovies(query);
    }
});

async function loadTop() {
    statusMessage.textContent = 'Завантаження...';
    moviesGrid.innerHTML = '';

    try {
        const response = await fetch(TOP_URL);

        if (!response.ok) {
            throw new Error(`Помилка HTTP: ${response.status}`);
        }

        const shows = await response.json();

        const top20 = shows
            .filter(show => show.rating?.average)
            .sort((a, b) => b.rating.average - a.rating.average)
            .slice(0, 20);

        statusMessage.textContent = 'Топ за рейтингом';
        renderMovies(top20);
    } catch (error) {
        console.error('Помилка завантаження:', error);
        statusMessage.textContent = 'Виникла помилка під час завантаження даних. Спробуйте пізніше.';
    }
}

async function fetchMovies(query) {
    statusMessage.textContent = 'Завантаження...';
    moviesGrid.innerHTML = '';

    try {
        const response = await fetch(`${API_URL}${encodeURIComponent(query)}`);

        if (!response.ok) {
            throw new Error(`Помилка HTTP: ${response.status}`);
        }

        const data = await response.json();

        if (data.length === 0) {
            statusMessage.textContent = `За запитом "${query}" нічого не знайдено.`;
            return;
        }

        statusMessage.textContent = `Результати: ${query}`;
        const shows = data.map(item => item.show);
        renderMovies(shows);
    } catch (error) {
        console.error('Помилка завантаження:', error);
        statusMessage.textContent = 'Виникла помилка під час завантаження даних. Спробуйте пізніше.';
    }
}

function renderMovies(shows) {
    shows.forEach((show) => {
        const poster = show.image ? show.image.medium : PLACEHOLDER_IMG;
        const year = show.premiered ? show.premiered.slice(0, 4) : 'Н/Д';
        const rating = show.rating?.average ? `⭐ ${show.rating.average}` : 'Без рейтингу';

        const card = document.createElement('div');
        card.className = 'movie-card';
        card.innerHTML = `
            <img src="${poster}" alt="${show.name}" loading="lazy">
            <div class="movie-info">
                <h3 class="movie-title">${show.name}</h3>
                <div class="movie-meta">
                    <span>${year}</span>
                    <span class="rating">${rating}</span>
                </div>
            </div>
        `;

        card.addEventListener('click', () => openModal(show));
        moviesGrid.appendChild(card);
    });
}

function openModal(show) {
    const poster = show.image ? show.image.original : PLACEHOLDER_IMG;
    const summary = show.summary || '<p>Опис відсутній.</p>';
    const genres = show.genres.length
        ? show.genres.map(g => `<span class="tag">${g}</span>`).join('')
        : '<span class="tag">Жанр не вказано</span>';
    const rating = show.rating?.average ? `⭐ ${show.rating.average} / 10` : 'Немає оцінок';
    const year = show.premiered || 'Невідомо';

    modalBody.innerHTML = `
        <img src="${poster}" alt="${show.name}">
        <div class="modal-details">
            <h2>${show.name}</h2>
            <p style="margin-bottom: 10px; color: #94a3b8;">
                Прем'єра: ${year} | Рейтинг: <strong style="color: #fbbf24;">${rating}</strong>
            </p>
            <div class="modal-tags">${genres}</div>
            <div class="modal-summary">${summary}</div>
        </div>
    `;

    modal.classList.remove('hidden');
}

closeModalBtn.addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
});