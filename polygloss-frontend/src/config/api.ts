// API 配置文件
export const apiConfig = {
  youtube: {
    apiKey: import.meta.env.VITE_YOUTUBE_API_KEY || '',
    clientId: import.meta.env.VITE_YOUTUBE_CLIENT_ID || '',
    baseURL: 'https://www.googleapis.com/youtube/v3',
    scope: 'https://www.googleapis.com/auth/youtube.readonly',
    discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/youtube/v3/rest']
  },
  cloudflare: {
    accountId: import.meta.env.VITE_CLOUDFLARE_ACCOUNT_ID || '',
    apiToken: import.meta.env.VITE_CLOUDFLARE_API_TOKEN || '',
    workerURL: import.meta.env.VITE_CLOUDFLARE_WORKER_URL || '',
    aiBaseURL: 'https://api.cloudflare.com/client/v4/accounts'
  },
  app: {
    name: import.meta.env.VITE_APP_NAME || 'Polygloss',
    version: import.meta.env.VITE_APP_VERSION || '0.1.0',
    environment: import.meta.env.VITE_APP_ENV || 'development'
  }
};

// 验证必需的 API 配置
export const validateApiConfig = () => {
  const errors: string[] = [];

  if (!apiConfig.youtube.apiKey) {
    errors.push('YouTube API Key is required');
  }

  if (!apiConfig.cloudflare.accountId) {
    errors.push('Cloudflare Account ID is required');
  }

  if (!apiConfig.cloudflare.apiToken) {
    errors.push('Cloudflare API Token is required');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// 开发模式下的API配置检查
if (apiConfig.app.environment === 'development') {
  const validation = validateApiConfig();
  if (!validation.isValid) {
    console.warn('⚠️ API Configuration Issues:');
    validation.errors.forEach(error => console.warn(`  - ${error}`));
    console.warn('ℹ️ Please check your .env.local file');
  }
}