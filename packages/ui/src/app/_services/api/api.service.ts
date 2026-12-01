import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {

  private http = inject(HttpClient);

  /** Gets JSON data from a URL. */
  getJSONfromURL(url: string): Observable<unknown> {
    return this.http.get(url);
  }

}
