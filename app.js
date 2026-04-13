const searchInput = document.getElementById('search-input');
const profileContainer = document.getElementById('profile-container');
const reposContainer = document.getElementById('repos-container');
const loader = document.getElementById('loader');
const errorMessage = document.getElementById('error-message');

async function fetchData(url) {
    try {
        loader.style.display = 'block';
        errorMessage.style.display = 'none';

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("We couldn't find that! Try a different search.");
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Fetch Error:", error);
        errorMessage.innerText = error.message;
        errorMessage.style.display = 'block';
        return null; 
    } finally {
        loader.style.display = 'none';
    }
}

let debounceTimeout;

searchInput.addEventListener('input', (event) => {
    const username = event.target.value.trim();
    clearTimeout(debounceTimeout);

    if (username === '') {
        profileContainer.innerHTML = '';
        reposContainer.innerHTML = '';
        errorMessage.style.display = 'none';
        return;
    }

    debounceTimeout = setTimeout(async () => {
        const url = `https://api.github.com/users/${username}`;
        const userData = await fetchData(url);
        
        if (userData) {
            renderProfile(userData);
            
            currentRepoPage = 1;
            currentUsername = username;
            await fetchAndRenderRepos(username, currentRepoPage);
        } else {
            profileContainer.innerHTML = ''; 
            reposContainer.innerHTML = '';
        }
    }, 500); 
});

function renderProfile(user) {
    const profileHTML = `
        <div style="background: var(--card-bg); padding: 30px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); text-align: center;">
            <img src="${user.avatar_url}" alt="Avatar" style="width: 150px; height: 150px; border-radius: 50%; border: 4px solid var(--border-color);">
            <h2 style="margin-top: 15px; font-size: 24px;">${user.name || user.login}</h2>
            <p style="color: var(--text-secondary); margin-bottom: 15px;">@${user.login}</p>
            <p style="font-size: 16px; margin-bottom: 20px;">${user.bio || 'This user has no biography.'}</p>
            <div style="display: flex; justify-content: center; gap: 30px; margin-bottom: 20px; font-weight: 600;">
                <p>Followers: <span style="color: var(--accent-color);">${user.followers}</span></p>
                <p>Following: <span style="color: var(--accent-color);">${user.following}</span></p>
                <p>Repos: <span style="color: var(--accent-color);">${user.public_repos}</span></p>
            </div>
            <div style="color: var(--text-secondary); margin-bottom: 20px;">
                ${user.location ? `<p style="margin-bottom: 5px;">📍 ${user.location}</p>` : ''}
                ${user.company ? `<p>🏢 ${user.company}</p>` : ''}
            </div>
            <a href="${user.html_url}" target="_blank" style="display: inline-block; padding: 10px 24px; background-color: var(--text-primary); color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">View on GitHub</a>
        </div>
    `;

    profileContainer.innerHTML = profileHTML;
}

let currentRepoPage = 1;
let currentUsername = "";

async function fetchAndRenderRepos(username, page) {
    const repoUrl = `https://api.github.com/users/${username}/repos?per_page=6&page=${page}&sort=updated`;
    const reposData = await fetchData(repoUrl);
    
    if (reposData) {
        renderReposClassic(reposData, page);
    }
}

function renderReposClassic(reposArray, page) {
    if (page === 1) {
        reposContainer.innerHTML = '';
        
        const gridBox = document.createElement('div');
        gridBox.id = 'repo-grid';
        gridBox.style.display = 'grid';
        gridBox.style.gridTemplateColumns = '1fr 1fr';
        gridBox.style.gap = '20px';
        gridBox.style.marginTop = '30px';
        reposContainer.appendChild(gridBox);
    }

    const gridBox = document.getElementById('repo-grid');

    reposArray.forEach(repo => {
        const card = document.createElement('div');
        card.style.background = 'white';
        card.style.padding = '20px';
        card.style.borderRadius = '8px';
        card.style.border = '1px solid var(--border-color)';

        const titleAnchor = document.createElement('a');
        titleAnchor.href = repo.html_url;
        titleAnchor.target = '_blank';
        titleAnchor.innerText = repo.name;
        titleAnchor.style.color = 'var(--accent-color)';
        titleAnchor.style.fontWeight = 'bold';
        titleAnchor.style.textDecoration = 'none';
        titleAnchor.style.fontSize = '18px';

        const desc = document.createElement('p');
        desc.innerText = repo.description || 'No description available.';
        desc.style.marginTop = '10px';
        desc.style.color = 'var(--text-secondary)';

        const langBadge = document.createElement('span');
        langBadge.innerText = repo.language ? `💻 ${repo.language}` : 'Unknown';
        langBadge.style.display = 'inline-block';
        langBadge.style.marginTop = '15px';
        langBadge.style.fontSize = '12px';
        langBadge.style.fontWeight = 'bold';
        
        card.appendChild(titleAnchor);
        card.appendChild(desc);
        card.appendChild(langBadge);

        gridBox.appendChild(card);
    });

    const oldLoadButton = document.getElementById('load-more-btn');
    if (oldLoadButton) oldLoadButton.remove();

    if (reposArray.length === 6) {
        const loadMoreBtn = document.createElement('button');
        loadMoreBtn.id = 'load-more-btn';
        loadMoreBtn.innerText = 'Load More Repositories';
        loadMoreBtn.style.display = 'block';
        loadMoreBtn.style.margin = '30px auto';
        loadMoreBtn.style.padding = '10px 20px';
        loadMoreBtn.style.cursor = 'pointer';

        loadMoreBtn.addEventListener('click', () => {
            currentRepoPage++;
            fetchAndRenderRepos(currentUsername, currentRepoPage);
        });

        reposContainer.appendChild(loadMoreBtn);
    }
}
