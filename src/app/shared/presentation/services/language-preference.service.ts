import { Injectable } from '@angular/core';

const STORAGE_KEY = 'o369-lang';
const DEFAULT = 'es';

@Injectable({ providedIn: 'root' })
export class LanguagePreferenceService {
  getStoredOrDefault(): string {
    return localStorage.getItem(STORAGE_KEY) ?? DEFAULT;
  }

  store(lang: string): void {
    localStorage.setItem(STORAGE_KEY, lang);
  }
}
