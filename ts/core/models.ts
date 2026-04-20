// Source module: shared domain models.

interface Article {
    id: number;
    title: string;
    shortDesc: string;
    content: string;
    category: string;
    date: string;
    author: string;
    readTime: number;
}

interface UserArticle extends Article {
    authorEmail: string;
    authorName: string;
    isUserCreated: boolean;
    imageUrl?: string;
}

interface User {
    name: string;
    email: string;
    password: string;
    registeredAt: string;
    role?: 'admin' | 'user';
}

interface UserComment {
    id: number;
    articleId: number;
    userName: string;
    userEmail: string;
    text: string;
    date: string;
}

// ==================== РљРћРќРЎРўРђРќРўР« ====================

