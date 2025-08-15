export interface SubtitleItem {
  id: string;
  startTime: number;
  endTime: number;
  text: string;
  language: string;
}

export interface CaptionTrack {
  id: string;
  language: string;
  name: string;
  isAutomatic: boolean;
  format: 'srt' | 'vtt' | 'ttml';
}

export interface SubtitleSettings {
  fontSize: number;
  color: string;
  backgroundColor: string;
  position: 'top' | 'bottom' | 'center';
}