// Source module: profile media, profile data, tabs and user article management.

function saveProfilePhoto(userEmail: string, photoData: string): void {
    localStorage.setItem(`profile_photo_${userEmail}`, photoData);
}

function loadProfilePhoto(userEmail: string): string | null {
    return localStorage.getItem(`profile_photo_${userEmail}`);
}

function deleteProfilePhoto(userEmail: string): void {
    localStorage.removeItem(`profile_photo_${userEmail}`);
}

function displayProfilePhoto(): void {
    const user = getCurrentUser();
    if (!user) return;
    
    const photoImg = document.getElementById('profilePhoto') as HTMLImageElement;
    const removeBtn = document.getElementById('removePhotoBtn');
    
    if (photoImg) {
        const savedPhoto = loadProfilePhoto(user.email);
        if (savedPhoto) {
            photoImg.src = savedPhoto;
            if (removeBtn) removeBtn.style.display = 'inline-block';
        } else {
            photoImg.src = '';
            photoImg.style.background = 'linear-gradient(135deg, #2c5f2d, #6b8c42)';
            if (removeBtn) removeBtn.style.display = 'none';
        }
    }
}

function setupPhotoUpload(): void {
    const user = getCurrentUser();
    if (!user) return;
    
    const fileInput = document.getElementById('photoUpload') as HTMLInputElement;
    const removeBtn = document.getElementById('removePhotoBtn');
    
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            const target = e.target as HTMLInputElement;
            const file = target.files?.[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const photoData = event.target?.result as string;
                    saveProfilePhoto(user.email, photoData);
                    displayProfilePhoto();
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    if (removeBtn) {
        removeBtn.addEventListener('click', () => {
            deleteProfilePhoto(user.email);
            displayProfilePhoto();
        });
    }
}

// ==================== РћРўРћР‘Р РђР–Р•РќРР• РЎРўРђРўР•Р™ ====================


function displayUserProfile() {
    const user = getCurrentUser();
    if (!user) return;
    
    const nameSpan = document.getElementById('userName');
    const emailSpan = document.getElementById('userEmail');
    const sinceSpan = document.getElementById('userSince');
    const editName = document.getElementById('editName') as HTMLInputElement;
    const editEmail = document.getElementById('editEmail') as HTMLInputElement;
    
    const readCount = document.getElementById('readCount');
    const savedCount = document.getElementById('savedCount');
    const createdCount = document.getElementById('createdCount');
    const likedCount = document.getElementById('likedCount');
    
    if (nameSpan) nameSpan.textContent = user.name;
    if (emailSpan) emailSpan.textContent = user.email;
    if (sinceSpan) sinceSpan.textContent = `Р—Р°СЂРµРіРёСЃС‚СЂРёСЂРѕРІР°РЅ: ${user.registeredAt || 'РЅРµРґР°РІРЅРѕ'}`;
    if (editName) editName.value = user.name;
    if (editEmail) editEmail.value = user.email;
    
    if (readCount) readCount.textContent = getReadArticlesCount().toString();
    if (savedCount) savedCount.textContent = getSavedArticlesCount().toString();
    if (createdCount) createdCount.textContent = getCreatedArticlesCount().toString();
    if (likedCount) likedCount.textContent = getLikedArticlesCount().toString();
}

function setupProfileForm() {
    const form = document.getElementById('profileForm') as HTMLFormElement | null;
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const user = getCurrentUser();
        if (!user) return;
        
        const newName = (document.getElementById('editName') as HTMLInputElement).value;
        const newEmail = (document.getElementById('editEmail') as HTMLInputElement).value;
        const newPassword = (document.getElementById('editPassword') as HTMLInputElement).value;
        
        const users = getUsers();
        const userIndex = users.findIndex(u => u.email === user.email);
        
        if (userIndex !== -1) {
            users[userIndex].name = newName;
            users[userIndex].email = newEmail;
            if (newPassword) users[userIndex].password = newPassword;
            saveUsers(users);
            
            const updatedUser = { ...users[userIndex] };
            setCurrentUser(updatedUser);
            
            alert('РџСЂРѕС„РёР»СЊ РѕР±РЅРѕРІР»С‘РЅ!');
            displayUserProfile();
            form.reset();
        }
    });
}

async function displaySavedArticles() {
    const container = document.getElementById('savedArticlesContainer');
    if (!container) return;
    
    const savedIds = getSavedArticles();
    
    if (savedIds.length === 0) {
        container.innerHTML = '<p class="text-center text-muted">РЈ РІР°СЃ РїРѕРєР° РЅРµС‚ СЃРѕС…СЂР°РЅС‘РЅРЅС‹С… СЃС‚Р°С‚РµР№</p>';
        return;
    }
    
    const articles = await getAllArticles();
    const savedArticles = articles.filter(a => savedIds.includes(a.id));
    
    container.innerHTML = savedArticles.map(article => `
        <div class="saved-article-card">
            <div class="saved-article-image">
                <img src="${getImageForArticle(article.title)}" alt="${escapeHtml(article.title)}">
            </div>
            <div class="saved-article-content">
                <h5>${escapeHtml(article.title)}</h5>
                <p>${escapeHtml(article.category)} | ${article.date}</p>
            </div>
            <button class="remove-saved" data-id="${article.id}">рџ—‘пёЏ</button>
        </div>
    `).join('');
    
    document.querySelectorAll('.remove-saved').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = Number((e.currentTarget as HTMLElement).getAttribute('data-id'));
            removeSavedArticle(id);
            displaySavedArticles();
        });
    });
}

async function displayUserArticles() {
    const container = document.getElementById('userArticlesContainer');
    if (!container) return;
    
    const userArticles = getCurrentUserArticles();
    
    if (userArticles.length === 0) {
        container.innerHTML = '<p class="text-muted">РЈ РІР°СЃ РїРѕРєР° РЅРµС‚ СЃРѕР·РґР°РЅРЅС‹С… СЃС‚Р°С‚РµР№. <a href="create-article.html">РЎРѕР·РґР°С‚СЊ РїРµСЂРІСѓСЋ СЃС‚Р°С‚СЊСЋ</a></p>';
        return;
    }
    
    container.innerHTML = userArticles.map(article => `
        <div class="user-article-card">
            <div class="user-article-info">
                <h5>${escapeHtml(article.title)}</h5>
                <p class="text-muted small">рџ“… ${article.date} | рџЏ·пёЏ ${escapeHtml(article.category)}</p>
                <p class="small">${escapeHtml(article.shortDesc.substring(0, 100))}...</p>
            </div>
            <div class="user-article-actions">
                <button class="btn btn-sm btn-outline-danger delete-article" data-id="${article.id}">рџ—‘пёЏ РЈРґР°Р»РёС‚СЊ</button>
            </div>
        </div>
    `).join('');
    
    document.querySelectorAll('.delete-article').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = Number((e.currentTarget as HTMLElement).getAttribute('data-id'));
            if (confirm('РЈРґР°Р»РёС‚СЊ СЃС‚Р°С‚СЊСЋ?')) {
                deleteUserArticle(id);
                displayUserArticles();
            }
        });
    });
}

function setupProfileTabs() {
    const tabs = document.querySelectorAll('[data-tab]');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.getAttribute('data-tab');
            
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const savedTab = document.getElementById('savedTab');
            const myTab = document.getElementById('myTab');
            const settingsTab = document.getElementById('settingsTab');
            
            if (savedTab) savedTab.style.display = 'none';
            if (myTab) myTab.style.display = 'none';
            if (settingsTab) settingsTab.style.display = 'none';
            
            if (tabName === 'saved' && savedTab) {
                savedTab.style.display = 'block';
                displaySavedArticles();
            } else if (tabName === 'my' && myTab) {
                myTab.style.display = 'block';
                displayUserArticles();
            } else if (tabName === 'settings' && settingsTab) {
                settingsTab.style.display = 'block';
            }
        });
    });
}

// ==================== РЎРћР—Р”РђРќРР• РЎРўРђРўР¬Р ====================

