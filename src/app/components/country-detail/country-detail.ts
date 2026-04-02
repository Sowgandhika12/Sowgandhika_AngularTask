import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

import { CountryService } from '../../services/country';
import { WeatherService, WeatherData } from '../../services/weather';
import { Loader } from '../loader/loader';

@Component({
  selector: 'app-country-detail',
  standalone: true,
  imports: [CommonModule, Loader],
  templateUrl: './country-detail.html',
  styleUrl: './country-detail.css',
})
export class CountryDetail implements OnInit, OnDestroy {

  country: any = null;
  weather: WeatherData | null = null;

  loading = true;
  error = '';

  weatherLoading = false;
  weatherError = '';

  private routeSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private countryService: CountryService,
    private weatherService: WeatherService,
    private cdr: ChangeDetectorRef   // ✅ IMPORTANT
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe(params => {
      const code = params.get('code');
      if (code) {
        this.fetchCountry(code);
      }
    });
  }

  private fetchCountry(code: string): void {
    this.resetState();

    this.countryService.getCountries().subscribe({
      next: countries => {
        this.country = countries.find(c => c.cca3 === code);

        if (!this.country) {
          this.error = 'Country not found';
          this.loading = false;
          this.cdr.detectChanges();   // ✅ FORCE UI UPDATE
          return;
        }

        this.loading = false;
        this.cdr.detectChanges();     // ✅ IMPORTANT
        this.fetchWeather();
      },

      error: () => {
        this.error = 'Failed to load country data';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private fetchWeather(): void {
    const capital = this.getCapital(this.country);
    if (!capital) return;

    this.weatherLoading = true;
    this.weatherError = '';

    this.weatherService.getWeather(capital).subscribe({
      next: data => {
        this.weather = data;
        this.weatherLoading = false;
        this.cdr.detectChanges();     // ✅ IMPORTANT
      },
      error: err => {
        this.weatherError = err.message || 'Weather unavailable';
        this.weatherLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private resetState(): void {
    this.loading = true;
    this.error = '';
    this.country = null;
    this.weather = null;
    this.weatherLoading = false;
    this.weatherError = '';
  }

  // ✅ used in HTML
  getCapital(country: any): string {
    return country?.capital?.[0] ?? '';
  }

  // ✅ used in HTML
  getCurrencyText(country: any): string {
    if (!country?.currencies) return 'N/A';
    return Object.values(country.currencies)
      .map((c: any) => `${c.name} (${c.symbol})`)
      .join(', ');
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }
}