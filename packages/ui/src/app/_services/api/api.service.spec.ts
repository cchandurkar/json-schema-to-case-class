import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiService } from './api.service';

describe('ApiService', () => {

  it('fetches JSON from a URL', () => {
    TestBed.configureTestingModule({
      providers: [ApiService, provideHttpClient(), provideHttpClientTesting()]
    });
    const http = TestBed.inject(HttpTestingController);
    let result: any;
    TestBed.inject(ApiService).getJSONfromURL('http://example.com/a.json').subscribe(r => result = r);
    http.expectOne('http://example.com/a.json').flush({ title: 'A' });
    expect(result).toEqual({ title: 'A' });
    http.verify();
  });

});
