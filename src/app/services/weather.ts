import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, switchMap } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';

interface GeocodingResponse {
  results?: Array<{
    latitude: number;
    longitude: number;
  }>;
}

interface ForecastResponse {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
  };
}

export interface WeatherData {
  temperature: number;
  condition: string;
}

@Injectable({ providedIn: 'root' })
export class WeatherService {

  constructor(private http: HttpClient) {}

  getWeather(city: string): Observable<WeatherData> {
    const geocodingUrl =
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    return this.http.get<GeocodingResponse>(geocodingUrl).pipe(
      switchMap(geo => {
        const location = geo.results?.[0];

        if (!location) {
          return throwError(() => new Error('City not found'));
        }

        const forecastUrl =
          `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,weather_code`;

        return this.http.get<ForecastResponse>(forecastUrl);
      }),
      map(forecast => {
        const temperature = forecast.current?.temperature_2m;
        const weatherCode = forecast.current?.weather_code;

        if (temperature === undefined || weatherCode === undefined) {
          throw new Error('Weather data not available');
        }

        return {
          temperature,
          condition: this.getWeatherDescription(weatherCode)
        };
      })
    );
  }

  private getWeatherDescription(code: number): string {
    if (code === 0) return 'Clear sky';
    if (code <= 3) return 'Partly cloudy';
    if (code <= 48) return 'Foggy';
    if (code <= 67) return 'Rainy';
    if (code <= 77) return 'Snowy';
    if (code <= 82) return 'Rain showers';
    if (code <= 99) return 'Thunderstorm';
    return 'Unknown';
  }
}