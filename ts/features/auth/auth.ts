// Source module: authentication, current user state and auth forms.

function getUsers(): User[] {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
}

function saveUsers(users: User[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser(): User | null {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
}

function setCurrentUser(user: User): void {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function isAdmin(user: User | null): boolean {
    return !!user && (user.role === 'admin' || user.email === ADMIN_EMAIL);
}

function logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = 'index.html';
}

// ==================== Р Р•Р“РРЎРўР РђР¦РРЇ ====================

function setupRegistration() {
    const form = document.getElementById('registerForm') as HTMLFormElement | null;
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = (document.getElementById('name') as HTMLInputElement).value;
        const email = (document.getElementById('email') as HTMLInputElement).value;
        const password = (document.getElementById('password') as HTMLInputElement).value;
        
        if (!name || !email || !password) {
            const msg = document.getElementById('message');
            if (msg) msg.innerHTML = '<div class="alert alert-danger">Р—Р°РїРѕР»РЅРёС‚Рµ РІСЃРµ РїРѕР»СЏ</div>';
            return;
        }
        
        const users = getUsers();
        
        if (users.find(u => u.email === email)) {
            const msg = document.getElementById('message');
            if (msg) msg.innerHTML = '<div class="alert alert-danger">РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ СЃ С‚Р°РєРёРј email СѓР¶Рµ СЃСѓС‰РµСЃС‚РІСѓРµС‚</div>';
            return;
        }
        
        const newUser: User = {
            name,
            email,
            password,
            registeredAt: new Date().toLocaleDateString('ru-RU'),
            role: 'user'
        };
        
        users.push(newUser);
        saveUsers(users);
        setCurrentUser(newUser);
        
        const msg = document.getElementById('message');
        if (msg) msg.innerHTML = '<div class="alert alert-success">Р РµРіРёСЃС‚СЂР°С†РёСЏ СѓСЃРїРµС€РЅР°! <a href="profile.html">РџРµСЂРµР№С‚Рё РІ РїСЂРѕС„РёР»СЊ</a></div>';
        
        form.reset();
        setTimeout(() => {
            window.location.href = 'profile.html';
        }, 1500);
    });
}

// ==================== Р’РҐРћР” ====================

function setupLogin() {
    const form = document.getElementById('loginForm') as HTMLFormElement | null;
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = (document.getElementById('email') as HTMLInputElement).value;
        const password = (document.getElementById('password') as HTMLInputElement).value;
        
        if (!email || !password) {
            const msg = document.getElementById('message');
            if (msg) msg.innerHTML = '<div class="alert alert-danger">Р—Р°РїРѕР»РЅРёС‚Рµ РІСЃРµ РїРѕР»СЏ</div>';
            return;
        }
        
        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        const msg = document.getElementById('message');
        if (msg) {
            if (user) {
                setCurrentUser(user);
                msg.innerHTML = '<div class="alert alert-success">Р’С…РѕРґ РІС‹РїРѕР»РЅРµРЅ! <a href="profile.html">РџРµСЂРµР№С‚Рё РІ РїСЂРѕС„РёР»СЊ</a></div>';
                form.reset();
                setTimeout(() => {
                    window.location.href = 'profile.html';
                }, 1500);
            } else {
                msg.innerHTML = '<div class="alert alert-danger">РќРµРІРµСЂРЅС‹Р№ email РёР»Рё РїР°СЂРѕР»СЊ</div>';
            }
        }
    });
}

// ==================== РЎРћРҐР РђРќР•РќРР• РЎРўРђРўР•Р™ ====================

