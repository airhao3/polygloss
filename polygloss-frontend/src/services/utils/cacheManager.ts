interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresIn: number;
}

export class CacheManager {
  private cache = new Map<string, CacheItem<any>>();
  private readonly defaultTTL = 5 * 60 * 1000; // 5分钟

  /**
   * 设置缓存
   */
  set<T>(key: string, data: T, ttl: number = this.defaultTTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresIn: ttl
    });
  }

  /**
   * 获取缓存
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    
    if (!item) return null;
    
    // 检查是否过期
    if (Date.now() - item.timestamp > item.expiresIn) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  /**
   * 删除缓存
   */
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * 生成缓存键
   */
  generateKey(operation: string, params: any): string {
    const paramsStr = JSON.stringify(params, Object.keys(params).sort());
    return `${operation}_${this.hashString(paramsStr)}`;
  }

  /**
   * 获取缓存统计信息
   */
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }

  /**
   * 定期清理过期缓存
   */
  startCleanup(interval: number = 60000): () => void {
    const cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, item] of this.cache.entries()) {
        if (now - item.timestamp > item.expiresIn) {
          this.cache.delete(key);
        }
      }
    }, interval);

    // 返回清理函数
    return () => clearInterval(cleanupInterval);
  }

  /**
   * 简单的字符串哈希函数
   */
  private hashString(str: string): string {
    let hash = 0;
    if (str.length === 0) return hash.toString();
    
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // 转换为32位整数
    }
    
    return Math.abs(hash).toString(36);
  }
}

/**
 * 带缓存的API调用装饰器
 */
export class CachedAPIService {
  private cacheManager: CacheManager;

  constructor(cacheManager: CacheManager) {
    this.cacheManager = cacheManager;
  }

  /**
   * 执行带缓存的API调用
   */
  async withCache<T>(
    cacheKey: string,
    apiCall: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    // 先尝试从缓存获取
    const cached = this.cacheManager.get<T>(cacheKey);
    if (cached !== null) {
      console.debug(`Cache hit for key: ${cacheKey}`);
      return cached;
    }

    // 缓存未命中，执行API调用
    console.debug(`Cache miss for key: ${cacheKey}`);
    const result = await apiCall();
    
    // 将结果存入缓存
    this.cacheManager.set(cacheKey, result, ttl);
    
    return result;
  }
}

// 创建全局缓存管理器实例
export const globalCache = new CacheManager();
export const cachedAPI = new CachedAPIService(globalCache);

// 启动缓存清理
if (typeof window !== 'undefined') {
  globalCache.startCleanup();
}