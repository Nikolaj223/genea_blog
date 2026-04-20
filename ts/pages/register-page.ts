// Page source: register page.

function renderRegisterPage() {
    const container = document.getElementById('registerContent');
    if (!container) return;
    
    const html = `
        <div class="auth-form">
            <h3>рџ“ќ РЎРѕР·РґР°РЅРёРµ Р°РєРєР°СѓРЅС‚Р°</h3>
            <form id="registerForm">
                <div class="mb-3">
                    <label for="name" class="form-label">РРјСЏ</label>
                    <input type="text" class="form-control" id="name" required>
                </div>
                <div class="mb-3">
                    <label for="email" class="form-label">Email</label>
                    <input type="email" class="form-control" id="email" required>
                </div>
                <div class="mb-3">
                    <label for="password" class="form-label">РџР°СЂРѕР»СЊ</label>
                    <input type="password" class="form-control" id="password" required>
                </div>
                <button type="submit" class="btn btn-success w-100">Р—Р°СЂРµРіРёСЃС‚СЂРёСЂРѕРІР°С‚СЊСЃСЏ</button>
            </form>
            <div id="message" class="mt-3"></div>
            <p class="text-center mt-3">РЈР¶Рµ РµСЃС‚СЊ Р°РєРєР°СѓРЅС‚? <a href="login.html">Р’РѕР№РґРёС‚Рµ</a></p>
        </div>
    `;
    
    container.innerHTML = html;
    setupRegistration();
}

