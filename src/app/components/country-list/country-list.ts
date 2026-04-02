import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';

import { Country, CountryService } from '../../services/country';
import { Loader } from '../loader/loader';

@Component({
  selector: 'app-country-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, Loader],
  templateUrl: './country-list.html',
  styleUrl: './country-list.css',
})
export class CountryList implements OnInit, OnDestroy {

  countries: Country[] = [];
  filteredCountries: Country[] = [];
  searchText = '';
  loading = true;
  errorMessage = '';

  private destroy$ = new Subject<void>();

  constructor(private countryService: CountryService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // ✅ Load data ONCE
    this.countryService
      .getCountries()
      .pipe(
        timeout(10000),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (data: Country[]) => {
          this.countries = data;
          this.filteredCountries = data;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.errorMessage = 'Failed to load countries.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  filterCountries(): void {
    this.filteredCountries = this.countries.filter(country =>
      country.name.common
        .toLowerCase()
        .includes(this.searchText.toLowerCase())
    );
  }

  trackByCode(index: number, country: Country): string {
    return country.cca3;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
