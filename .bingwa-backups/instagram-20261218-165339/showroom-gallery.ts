import { Component, computed, input, signal } from '@angular/core';
import type { SocialPost } from '../../core/contracts';

@Component({
  selector: 'bingwa-showroom-gallery',
  imports: [],
  templateUrl: './showroom-gallery.html',
})
export class ShowroomGallery {
  readonly visibleCount = signal(8);
  showMore() {
    this.visibleCount.update(count => count + 8);
  }

  readonly posts = input.required<SocialPost[]>();
  readonly videos = computed(() =>
    this.posts().filter(post => /^https:\/\/[^/?#]+\/[^?#]+\.(mp4|webm)(?:\?[^#]*)?$/i.test(post.url)),
  );
}
