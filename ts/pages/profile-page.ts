// Page source: profile page.

function renderProfilePage() {
    const container = document.getElementById('profileContent');
    if (!container) return;
    
    const html = `
        <div class="row">
            <div class="col-md-4">
                <div class="card text-center">
                    <div class="card-body">
                        <div class="profile-photo-container">
                            <img id="profilePhoto" class="profile-photo" src="" alt="Р¤РѕС‚Рѕ РїСЂРѕС„РёР»СЏ">
                            <label for="photoUpload" class="photo-upload-btn">рџ“· Р—Р°РіСЂСѓР·РёС‚СЊ С„РѕС‚Рѕ</label>
                            <input type="file" id="photoUpload" accept="image/jpeg,image/png,image/jpg" style="display: none;">
                            <button id="removePhotoBtn" class="remove-photo-btn" style="display: none;">рџ—‘пёЏ РЈРґР°Р»РёС‚СЊ С„РѕС‚Рѕ</button>
                        </div>
                        <h4 id="userName">РРјСЏ РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ</h4>
                        <p class="text-muted" id="userEmail">email@example.com</p>
                        <p class="small text-muted" id="userSince">Р—Р°СЂРµРіРёСЃС‚СЂРёСЂРѕРІР°РЅ: --</p>
                    </div>
                </div>
                
                <div class="stats-card mt-3">
                    <div class="row text-center">
                        <div class="col-6">
                            <div class="stat-item">
                                <div class="stat-number" id="readCount">0</div>
                                <div class="stat-label">РџСЂРѕС‡РёС‚Р°РЅРѕ</div>
                            </div>
                        </div>
                        <div class="col-6">
                            <div class="stat-item">
                                <div class="stat-number" id="savedCount">0</div>
                                <div class="stat-label">РЎРѕС…СЂР°РЅРµРЅРѕ</div>
                            </div>
                        </div>
                        <div class="col-6 mt-2">
                            <div class="stat-item">
                                <div class="stat-number" id="createdCount">0</div>
                                <div class="stat-label">РЎРѕР·РґР°РЅРѕ</div>
                            </div>
                        </div>
                        <div class="col-6 mt-2">
                            <div class="stat-item">
                                <div class="stat-number" id="likedCount">0</div>
                                <div class="stat-label">Р›Р°Р№РєРѕРІ РїРѕСЃС‚Р°РІР»РµРЅРѕ</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="col-md-8">
                <ul class="nav nav-tabs mb-3" id="profileTabs">
                    <li class="nav-item">
                        <button class="nav-link active" data-tab="saved">рџ“љ РЎРѕС…СЂР°РЅС‘РЅРЅС‹Рµ СЃС‚Р°С‚СЊРё</button>
                    </li>
                    <li class="nav-item">
                        <button class="nav-link" data-tab="my">вњЌпёЏ РњРѕРё СЃС‚Р°С‚СЊРё</button>
                    </li>
                    <li class="nav-item">
                        <button class="nav-link" data-tab="settings">вљ™пёЏ РќР°СЃС‚СЂРѕР№РєРё</button>
                    </li>
                </ul>
                
                <div id="savedTab" class="tab-content">
                    <div id="savedArticlesContainer">
                        <p class="text-center text-muted">Р—Р°РіСЂСѓР·РєР°...</p>
                    </div>
                </div>
                
                <div id="myTab" class="tab-content" style="display: none;">
                    <div class="mb-3 text-end">
                        <a href="create-article.html" class="btn btn-success btn-sm">вћ• РќРѕРІР°СЏ СЃС‚Р°С‚СЊСЏ</a>
                    </div>
                    <div id="userArticlesContainer">
                        <p class="text-muted">Р—Р°РіСЂСѓР·РєР°...</p>
                    </div>
                </div>
                
                <div id="settingsTab" class="tab-content" style="display: none;">
                    <div class="card">
                        <div class="card-body">
                            <h5 class="card-title">Р РµРґР°РєС‚РёСЂРѕРІР°С‚СЊ РїСЂРѕС„РёР»СЊ</h5>
                            <form id="profileForm">
                                <div class="mb-3">
                                    <label for="editName" class="form-label">РРјСЏ</label>
                                    <input type="text" class="form-control" id="editName">
                                </div>
                                <div class="mb-3">
                                    <label for="editEmail" class="form-label">Email</label>
                                    <input type="email" class="form-control" id="editEmail">
                                </div>
                                <div class="mb-3">
                                    <label for="editPassword" class="form-label">РќРѕРІС‹Р№ РїР°СЂРѕР»СЊ</label>
                                    <input type="password" class="form-control" id="editPassword" placeholder="РћСЃС‚Р°РІСЊС‚Рµ РїСѓСЃС‚С‹Рј, РµСЃР»Рё РЅРµ С…РѕС‚РёС‚Рµ РјРµРЅСЏС‚СЊ">
                                </div>
                                <button type="submit" class="btn btn-success">РЎРѕС…СЂР°РЅРёС‚СЊ РёР·РјРµРЅРµРЅРёСЏ</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    displayUserProfile();
    setupProfileForm();
    setupProfileTabs();
    displaySavedArticles();
    displayUserArticles();
    displayProfilePhoto();
    setupPhotoUpload();
}

