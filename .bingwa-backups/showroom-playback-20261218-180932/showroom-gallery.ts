import {
  Component,
  computed,
  inject,
  input,
  signal
} from '@angular/core';

import {
  DomSanitizer,
  SafeResourceUrl
} from '@angular/platform-browser';

import type { SocialPost } from '../../core/contracts';

interface ShowroomMedia {
  post: SocialPost;
  type: 'instagram' | 'video';
  embedUrl: SafeResourceUrl | null;
}

@Component({
  selector: 'bingwa-showroom-gallery',
  imports: [],
  templateUrl: './showroom-gallery.html',
  styles: [`
    /* SHOWROOM COMPONENT FIX */

    :host {
      display: block;
      width: 100%;
    }

    .bw-clean-showroom {
      display: block;
      width: 100%;
      margin: 32px 0;
    }

    .bw-clean-video-grid {
      display: grid !important;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
      width: 100%;
      align-items: start;
    }

    .bw-clean-video {
      display: block;
      width: 100%;
      min-width: 0;
      padding: 0;
      margin: 0;
      border: 0;
      border-radius: 12px;
      overflow: hidden;
      background: #111;
    }

    .bw-clean-video iframe {
      display: block !important;
      width: 100% !important;
      height: 620px !important;
      min-height: 620px !important;
      max-height: none !important;
      border: 0 !important;
    }

    .bw-clean-video video {
      display: block;
      width: 100%;
      aspect-ratio: 9 / 16;
      object-fit: contain;
    }

    .bw-video-more {
      display: flex;
      justify-content: center;
      margin-top: 28px;
    }

    @media (max-width: 1100px) {
      .bw-clean-video-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 850px) {
      .bw-clean-video-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 550px) {
      .bw-clean-video-grid {
        grid-template-columns: 1fr;
      }

      .bw-clean-video iframe {
        height: 720px !important;
      }
    }
  
    
    /* INSTAGRAM VIDEO VIEWPORT */

    .bw-clean-video-grid {
      display: grid !important;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 14px;
      align-items: start;
    }

    .bw-clean-video:has(iframe) {
      position: relative;
      width: 100%;
      aspect-ratio: 9 / 16;
      overflow: hidden;
      border-radius: 12px;
      background: transparent !important;
      border: none;
      box-shadow: none;
    }

    .bw-clean-video iframe {
      position: absolute !important;
      top: -55px !important;
      left: -21.43% !important;
      width: 142.86% !important;
      max-width: none !important;
      height: 850px !important;
      min-height: 850px !important;
      max-height: none !important;
      border: 0 !important;
      background: transparent !important;
    }

    @media (max-width: 1200px) {
      .bw-clean-video-grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }

    @media (max-width: 950px) {
      .bw-clean-video-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 650px) {
      .bw-clean-video-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
    }

`],

})
export class ShowroomGallery {

  private readonly sanitizer = inject(DomSanitizer);

  readonly posts = input.required<SocialPost[]>();

  readonly visibleCount = signal(8);

  readonly media = computed(() =>
    this.posts()
      .map(post => this.resolveMedia(post))
      .filter(
        (item): item is ShowroomMedia => item !== null
      )
  );

  showMore(): void {
    this.visibleCount.update(count => count + 8);
  }

  private resolveMedia(
    post: SocialPost
  ): ShowroomMedia | null {

    try {
      const url = new URL(post.url);

      if (url.protocol !== 'https:') {
        return null;
      }

      if (
        url.hostname === 'www.instagram.com' ||
        url.hostname === 'instagram.com'
      ) {
        const match = url.pathname.match(
          /^\/(reel|p|tv)\/([A-Za-z0-9_-]+)\/?$/
        );

        if (!match) {
          return null;
        }

        const embed =
          `https://www.instagram.com/${match[1]}/${match[2]}/embed/`;

        return {
          post,
          type: 'instagram',
          embedUrl:
            this.sanitizer.bypassSecurityTrustResourceUrl(embed)
        };
      }

      if (/\.(mp4|webm)$/i.test(url.pathname)) {
        return {
          post,
          type: 'video',
          embedUrl: null
        };
      }

      return null;

    } catch {
      return null;
    }
  }
}
