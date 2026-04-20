// Source entry point for the modular TypeScript structure.
//
// Suggested source order for future bundling:
// 1. ts/core/models.ts
// 2. ts/core/constants.ts
// 3. ts/core/utils.ts
// 4. ts/core/content.ts
// 5. ts/features/**/*
// 6. ts/pages/home-page.ts ... ts/pages/create-article-page.ts
// 7. ts/pages/admin-page.ts
// 8. ts/pages/renderers.ts (index only)
// 9. ts/features/admin/admin.ts
// 10. ts/app/navigation.ts
// 11. ts/app/mock-database.ts
// 12. ts/main.ts

async function bootstrapApp(): Promise<void> {
    console.log('Страница загружена:', window.location.pathname);

    await initializeMockDatabase();
    updateNavigation();

    if (window.location.pathname.includes('articles.html')) {
        renderArticlesPage();
    }

    if (window.location.pathname.includes('login.html')) {
        renderLoginPage();
    }

    if (window.location.pathname.includes('register.html')) {
        renderRegisterPage();
    }

    if (window.location.pathname.includes('profile.html')) {
        renderProfilePage();
    }

    if (window.location.pathname.includes('create-article.html')) {
        renderCreateArticlePage();
    }

    if (window.location.pathname.includes('admin.html')) {
        renderAdminPage();
    }

    if (
        window.location.pathname.includes('index.html') ||
        window.location.pathname === '/' ||
        window.location.pathname === '/index.html'
    ) {
        renderHomePage();
    }

    const logoutBtn = document.getElementById('logoutLink');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    void bootstrapApp();
});
