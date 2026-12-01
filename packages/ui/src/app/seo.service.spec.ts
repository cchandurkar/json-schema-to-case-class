import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { SeoService } from './seo.service';

describe('SeoService', () => {

  it('writes social meta tags, allowing overrides', () => {
    const service = TestBed.inject(SeoService);
    const meta = TestBed.inject(Meta);
    service.generateTags({ title: 'Custom' });
    expect(meta.getTag('property="og:title"')?.content).toBe('Custom');
    expect(meta.getTag('name="twitter:site"')?.content).toBe('@cchandurkar');
  });

});
