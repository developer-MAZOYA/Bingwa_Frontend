import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';

describe('Bingwa dealership', () => {
  beforeEach(async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json([])));
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('opens the branded catalogue and allows email or phone sign-in', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toContain('Find your');
    expect(page.querySelector('img')?.getAttribute('src')).toBe('/bingwa-logo.jpg');
    const signIn = [...page.querySelectorAll('nav button')].find(button => button.textContent?.trim() === 'Sign in');
    (signIn as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(page.querySelector('input[autocomplete="username"]')?.closest('label')?.textContent)
      .toContain('Email or phone number');
  });
});
