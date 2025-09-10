// GitHub API functions
const GITHUB_API_BASE = 'https://api.github.com';

// Legacy function exports for app.js compatibility
export async function getUser(username) {
    const api = new GitHubAPI();
    return await api.getUserProfile(username);
}

export async function getRepos(username) {
    const api = new GitHubAPI();
    return await api.getUserRepositories(username);
}

export async function searchUsers(query) {
    const api = new GitHubAPI();
    return await api.searchUsers(query);
}

export class GitHubAPI {
    constructor() {
        this.baseURL = GITHUB_API_BASE;
    }

    async searchUsers(query) {
        try {
            const response = await fetch(`${this.baseURL}/search/users?q=${encodeURIComponent(query)}&per_page=5`);
            if (!response.ok) throw new Error('Failed to search users');
            const data = await response.json();
            return data.items || [];
        } catch (error) {
            console.error('Error searching users:', error);
            return [];
        }
    }

    async getUserProfile(username) {
        try {
            const response = await fetch(`${this.baseURL}/users/${encodeURIComponent(username)}`);
            if (!response.ok) throw new Error('User not found');
            return await response.json();
        } catch (error) {
            console.error('Error fetching user profile:', error);
            throw error;
        }
    }

    async getUserRepositories(username, page = 1, perPage = 30) {
        try {
            const response = await fetch(
                `${this.baseURL}/users/${encodeURIComponent(username)}/repos?page=${page}&per_page=${perPage}&sort=updated&direction=desc`
            );
            if (!response.ok) throw new Error('Failed to fetch repositories');
            return await response.json();
        } catch (error) {
            console.error('Error fetching repositories:', error);
            throw error;
        }
    }

    async getRepositoryLanguages(username, repoName) {
        try {
            const response = await fetch(`${this.baseURL}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/languages`);
            if (!response.ok) throw new Error('Failed to fetch languages');
            return await response.json();
        } catch (error) {
            console.error('Error fetching languages:', error);
            return {};
        }
    }

    async getRepositoryStats(username, repoName) {
        try {
            const response = await fetch(`${this.baseURL}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}`);
            if (!response.ok) throw new Error('Failed to fetch repository stats');
            return await response.json();
        } catch (error) {
            console.error('Error fetching repository stats:', error);
            return {};
        }
    }

    async getRepositoryContributors(username, repoName) {
        try {
            const response = await fetch(`${this.baseURL}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/contributors?per_page=5`);
            if (!response.ok) throw new Error('Failed to fetch contributors');
            return await response.json();
        } catch (error) {
            console.error('Error fetching contributors:', error);
            return [];
        }
    }

    async getRepositoryReadme(username, repoName) {
        try {
            const response = await fetch(`${this.baseURL}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/readme`);
            if (!response.ok) throw new Error('Failed to fetch README');
            const data = await response.json();
            return atob(data.content);
        } catch (error) {
            console.error('Error fetching README:', error);
            return null;
        }
    }

    async getRepositoryIssues(username, repoName) {
        try {
            const response = await fetch(`${this.baseURL}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/issues?state=open&per_page=5`);
            if (!response.ok) throw new Error('Failed to fetch issues');
            return await response.json();
        } catch (error) {
            console.error('Error fetching issues:', error);
            return [];
        }
    }

    async getRepositoryPulls(username, repoName) {
        try {
            const response = await fetch(`${this.baseURL}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/pulls?state=open&per_page=5`);
            if (!response.ok) throw new Error('Failed to fetch pull requests');
            return await response.json();
        } catch (error) {
            console.error('Error fetching pull requests:', error);
            return [];
        }
    }

    async getRepositoryCommits(username, repoName) {
        try {
            const response = await fetch(`${this.baseURL}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/commits?per_page=5`);
            if (!response.ok) throw new Error('Failed to fetch commits');
            return await response.json();
        } catch (error) {
            console.error('Error fetching commits:', error);
            return [];
        }
    }

    async getRepositoryBranches(username, repoName) {
        try {
            const response = await fetch(`${this.baseURL}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/branches`);
            if (!response.ok) throw new Error('Failed to fetch branches');
            return await response.json();
        } catch (error) {
            console.error('Error fetching branches:', error);
            return [];
        }
    }

    async getRepositoryTags(username, repoName) {
        try {
            const response = await fetch(`${this.baseURL}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/tags`);
            if (!response.ok) throw new Error('Failed to fetch tags');
            return await response.json();
        } catch (error) {
            console.error('Error fetching tags:', error);
            return [];
        }
    }
}
