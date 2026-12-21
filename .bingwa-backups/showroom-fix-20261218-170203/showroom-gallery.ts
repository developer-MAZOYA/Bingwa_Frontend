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
