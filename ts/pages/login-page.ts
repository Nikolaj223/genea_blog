// Page source: login page.

function renderLoginPage() {
    const container = document.getElementById('loginContent');
    if (!container) return;
    
    const html = `
        <div class="auth-form">
            <h3>рџ”ђ Р’С…РѕРґ РІ Р°РєРєР°СѓРЅС‚</h3>
            <form id="loginForm">
                <div class="mb-3">
                    <label for="email" class="form-label">Email</label>
                    <input type="email" class="form-control" id="email" required>
                </div>
                <div class="mb-3">
                    <label for="password" class="form-label">РџР°СЂРѕР»СЊ</label>
                    <input type="password" class="form-control" id="password" required>
                </div>
                <button type="submit" class="btn btn-success w-100">Р’РѕР№С‚Рё</button>
            </form>
            <div id="message" class="mt-3"></div>
            <p class="text-center mt-3">РќРµС‚ Р°РєРєР°СѓРЅС‚Р°? <a href="register.html">Р—Р°СЂРµРіРёСЃС‚СЂРёСЂСѓР№С‚РµСЃСЊ</a></p>
        </div>
    `;
    
    container.innerHTML = html;
    setupLogin();
}

