// Source module: article creation form logic.

function setupCreateArticle() {
    const form = document.getElementById('createArticleForm') as HTMLFormElement | null;
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const user = getCurrentUser();
        if (!user) {
            const msg = document.getElementById('message');
            if (msg) msg.innerHTML = '<div class="alert alert-danger">РќРµРѕР±С…РѕРґРёРјРѕ РІРѕР№С‚Рё РІ Р°РєРєР°СѓРЅС‚</div>';
            setTimeout(() => { window.location.href = 'login.html'; }, 1500);
            return;
        }
        
        const title = (document.getElementById('title') as HTMLInputElement).value;
        const category = (document.getElementById('category') as HTMLSelectElement).value;
        const shortDesc = (document.getElementById('shortDesc') as HTMLTextAreaElement).value;
        const content = (document.getElementById('content') as HTMLTextAreaElement).value;
        const imageUrl = (document.getElementById('imageUrl') as HTMLInputElement).value;
        
        if (!title || !category || !shortDesc || !content) {
            const msg = document.getElementById('message');
            if (msg) msg.innerHTML = '<div class="alert alert-danger">Р—Р°РїРѕР»РЅРёС‚Рµ РІСЃРµ РѕР±СЏР·Р°С‚РµР»СЊРЅС‹Рµ РїРѕР»СЏ</div>';
            return;
        }
        
        const newArticle: UserArticle = {
            id: Date.now(),
            title,
            shortDesc,
            content,
            category,
            date: new Date().toLocaleDateString('ru-RU'),
            author: user.name,
            authorEmail: user.email,
            authorName: user.name,
            readTime: Math.ceil(content.length / 1500),
            isUserCreated: true,
            imageUrl: imageUrl || undefined
        };
        
        addUserArticle(newArticle);
        
        const msg = document.getElementById('message');
        if (msg) msg.innerHTML = '<div class="alert alert-success">РЎС‚Р°С‚СЊСЏ СѓСЃРїРµС€РЅРѕ РѕРїСѓР±Р»РёРєРѕРІР°РЅР°! <a href="articles.html">РџРѕСЃРјРѕС‚СЂРµС‚СЊ РІСЃРµ СЃС‚Р°С‚СЊРё</a></div>';
        
        form.reset();
    });
}

// ==================== Р“Р›РђР’РќРђРЇ РЎРўР РђРќРР¦Рђ ====================

