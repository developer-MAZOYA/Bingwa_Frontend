import { Component, computed, input, signal } from '@angular/core';
import type { SocialPost } from '../../core/contracts';

@Component({
  selector: 'bingwa-showroom-gallery',
  templateUrl: './showroom-gallery.html',
  styles: [`
    .video-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr)); gap: 16px; }
    article { min-width: 0; overflow: hidden; border: 1px solid #e5e7eb; border-radius: 12px; background: white; }
    video { display: block; width: 100%; aspect-ratio: 9 / 16; background: #141416; object-fit: contain; }
    h3, .video-error { margin: 0; padding: 12px; }
    .more { text-align: center; margin-top: 20px; }
  `],
})
export class ShowroomGallery {
  readonly posts = input.required<SocialPost[]>();
  readonly visibleCount = signal(10);
  readonly failed = signal<ReadonlySet<string>>(new Set());
  readonly media = computed(() => this.posts().filter(post => isShowroomVideoUrl(post.url)));

  markFailed(id: string): void {
    this.failed.update(ids => new Set([...ids, id]));
  }

  stopOtherVideos(event: Event): void {
    const active = event.currentTarget as HTMLVideoElement;
    const grid = active.closest('.video-grid');
    grid?.querySelectorAll('video').forEach(video => {
      if (video !== active) video.pause();
    });
  }
}

export function isShowroomVideoUrl(value: string): boolean {
  if (/^\/api\/v1\/showroom\/instagram\/[a-f0-9-]{36}\.mp4$/.test(value)) return true;
  if (/^\/api\/v1\/showroom\/videos\/[a-f0-9-]{36}\.(mp4|webm)$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.hash
      && /\.(mp4|webm)$/i.test(url.pathname);
  } catch {
    return false;
  }
}
