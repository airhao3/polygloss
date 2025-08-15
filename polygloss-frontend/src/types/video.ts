export interface VideoInfo {
  videoId: string;
  title: string;
  description: string;
  thumbnails: {
    default: string;
    medium: string;
    high: string;
  };
  channelTitle: string;
  publishedAt: string;
  duration: string;
  viewCount?: string;
  likeCount?: string;
}

export interface VideoSearchResult {
  videos: VideoInfo[];
  nextPageToken?: string;
  totalResults: number;
}

export interface VideoSearchParams {
  query: string;
  maxResults?: number;
  order?: 'relevance' | 'date' | 'rating' | 'viewCount';
  regionCode?: string;
  language?: string;
  pageToken?: string;
}