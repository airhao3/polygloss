export class APIErrorHandler {
  private maxRetries: number = 3;
  private retryDelay: number = 1000;

  /**
   * 重试机制包装器
   */
  async withRetry<T>(
    operation: () => Promise<T>,
    context: string,
    maxRetries: number = this.maxRetries
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        if (this.shouldRetry(error as Error, attempt, maxRetries)) {
          console.warn(`${context} failed (attempt ${attempt}/${maxRetries}), retrying...`, error);
          await this.delay(this.retryDelay * attempt);
          continue;
        }
        
        throw this.enrichError(error as Error, context, attempt);
      }
    }

    throw this.enrichError(lastError!, context, maxRetries);
  }

  /**
   * 判断是否应该重试
   */
  private shouldRetry(error: Error, attempt: number, maxRetries: number): boolean {
    if (attempt >= maxRetries) return false;
    
    const errorMessage = error.message.toLowerCase();
    const isNetworkError = errorMessage.includes('network') || 
                          errorMessage.includes('timeout') ||
                          errorMessage.includes('connection');
    
    const isServerError = errorMessage.includes('500') ||
                         errorMessage.includes('502') ||
                         errorMessage.includes('503') ||
                         errorMessage.includes('504');
    
    const isRateLimited = errorMessage.includes('429') ||
                         errorMessage.includes('quota') ||
                         errorMessage.includes('rate limit');

    return isNetworkError || isServerError || isRateLimited;
  }

  /**
   * 丰富错误信息
   */
  private enrichError(error: Error, context: string, attempt: number): Error {
    const enrichedMessage = `${context} failed after ${attempt} attempts: ${error.message}`;
    
    // 根据错误类型提供用户友好的消息
    let userMessage = this.getUserFriendlyMessage(error);
    
    const enrichedError = new Error(enrichedMessage);
    (enrichedError as any).userMessage = userMessage;
    (enrichedError as any).originalError = error;
    (enrichedError as any).context = context;
    
    return enrichedError;
  }

  /**
   * 获取用户友好的错误消息
   */
  private getUserFriendlyMessage(error: Error): string {
    const message = error.message.toLowerCase();
    
    if (message.includes('api key') || message.includes('unauthorized') || message.includes('403')) {
      return 'API 密钥无效或权限不足，请检查配置';
    }
    
    if (message.includes('quota') || message.includes('429')) {
      return 'API 配额已用完，请稍后重试';
    }
    
    if (message.includes('network') || message.includes('connection')) {
      return '网络连接失败，请检查网络设置';
    }
    
    if (message.includes('timeout')) {
      return '请求超时，请重试';
    }
    
    if (message.includes('500') || message.includes('502') || message.includes('503')) {
      return '服务器暂时不可用，请稍后重试';
    }
    
    if (message.includes('not found') || message.includes('404')) {
      return '请求的资源不存在';
    }
    
    return '操作失败，请重试';
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * 全局错误处理器
 */
export class GlobalErrorHandler {
  private static instance: GlobalErrorHandler;

  static getInstance(): GlobalErrorHandler {
    if (!GlobalErrorHandler.instance) {
      GlobalErrorHandler.instance = new GlobalErrorHandler();
    }
    return GlobalErrorHandler.instance;
  }

  /**
   * 处理API错误
   */
  handleAPIError(error: any, operation: string): never {
    console.error(`API Error in ${operation}:`, error);
    
    // 发送错误报告到监控服务（如果配置了）
    this.reportError(error, operation);
    
    // 抛出用户友好的错误
    const userMessage = this.extractUserMessage(error);
    throw new Error(userMessage);
  }

  /**
   * 提取用户友好的错误消息
   */
  extractUserMessage(error: any): string {
    // 如果错误已经被 APIErrorHandler 处理过
    if (error.userMessage) {
      return error.userMessage;
    }
    
    // 处理 Axios 错误
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      switch (status) {
        case 400:
          return '请求参数错误';
        case 401:
          return 'API 密钥无效，请检查配置';
        case 403:
          return '权限不足，请检查 API 配置';
        case 404:
          return '请求的资源不存在';
        case 429:
          return 'API 请求频率过高，请稍后重试';
        case 500:
          return '服务器内部错误';
        case 502:
        case 503:
        case 504:
          return '服务暂时不可用，请稍后重试';
        default:
          return data?.message || '网络请求失败';
      }
    }
    
    // 处理网络错误
    if (error.request) {
      return '网络连接失败，请检查网络设置';
    }
    
    // 其他错误
    return error.message || '操作失败，请重试';
  }

  /**
   * 上报错误到监控服务
   */
  private reportError(error: any, operation: string): void {
    // 在这里可以集成错误监控服务，如 Sentry
    if (import.meta.env.PROD) {
      // 示例：发送到错误监控服务
      console.error('Error reported:', {
        operation,
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });
    }
  }
}

// 导出单例实例
export const apiErrorHandler = new APIErrorHandler();
export const globalErrorHandler = GlobalErrorHandler.getInstance();