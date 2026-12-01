import { Injectable, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';

export interface SeoConfig {
  title: string;
  description: string;
  image: string;
}

const SITE_URL = 'https://cchandurkar.github.io/json-schema-to-case-class';

@Injectable({ providedIn: 'root' })
export class SeoService {

  private meta = inject(Meta);

  generateTags(overrides: Partial<SeoConfig> = {}): void {
    const config: SeoConfig = {
      title: 'Case Class Generator',
      description: 'Generate scala case classes from complex JSON schema',
      image: `${SITE_URL}/assets/media/screenshot-101.png`,
      ...overrides
    };

    this.meta.updateTag({ name: 'twitter:card', content: 'summary' });
    this.meta.updateTag({ name: 'twitter:site', content: '@cchandurkar' });
    this.meta.updateTag({ name: 'twitter:title', content: config.title });
    this.meta.updateTag({ name: 'twitter:description', content: config.description });
    this.meta.updateTag({ name: 'twitter:image', content: config.image });

    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: 'Case Class Generator' });
    this.meta.updateTag({ property: 'og:title', content: config.title });
    this.meta.updateTag({ property: 'og:description', content: config.description });
    this.meta.updateTag({ property: 'og:image', content: config.image });
    this.meta.updateTag({ property: 'og:url', content: SITE_URL });
  }

}
