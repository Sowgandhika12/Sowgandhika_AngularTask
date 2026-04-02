import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export interface Country {
  cca3: string;
  name: {
    common: string;
  };
  flags: {
    png: string;
  };
  region: string;
  population: number;
  currencies?: Record<string, { name: string; symbol?: string }>;
  capital?: string[];
}

@Injectable({ providedIn: 'root' })
export class CountryService {

  private API =
    'https://restcountries.com/v3.1/all?fields=cca3,name,flags,region,capital,population,currencies';
  private API_BY_CODE =
    'https://restcountries.com/v3.1/alpha';

  constructor(private http: HttpClient) {}

  getCountries(): Observable<Country[]> {
    return this.http.get<Country[]>(this.API);
  }

  getCountryByCode(code: string): Observable<Country | undefined> {
    const fields = 'fields=cca3,name,flags,region,capital,population,currencies';
    const url = `${this.API_BY_CODE}/${encodeURIComponent(code)}?${fields}`;

    return this.http.get<Country | Country[]>(url).pipe(
      map(response => (Array.isArray(response) ? response[0] : response))
    );
  }
}