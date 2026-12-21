import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  DomSanitizer
} from '@angular/platform-browser';

@Component({
  selector: 'bingwa-tra-calculator',
  standalone: true,

  template: `
    <main class="calculator-page">

      <header class="calculator-header">

        <span class="calculator-eyebrow">
          BINGWA MOTOR VEHICLE SERVICES
        </span>

        <h1>Motor Vehicle Tax Calculator</h1>

        <p>
          Calculate your vehicle import duties,
          taxes and applicable charges.
        </p>

      </header>

      <section class="calculator-workspace">

        @if (loading()) {
          <div class="calculator-loading">
            <div class="loading-spinner"></div>
            <span>Loading vehicle calculator...</span>
          </div>
        }

        <iframe
          [src]="calculatorUrl"
          title="Motor Vehicle Tax Calculator"
          (load)="loading.set(false)"
          referrerpolicy="strict-origin-when-cross-origin">
        </iframe>

      </section>

      <footer class="calculator-footer">
        Calculations provided by Tanzania Revenue Authority.
        Final charges are subject to official assessment.
      </footer>

    </main>
  `,

  styles: [`
    :host {
      display: block;
      width: 100%;
      min-height: 100vh;
      background: #ffffff;
    }

    .calculator-page {
      width: 100%;
      max-width: 1600px;
      margin: 0 auto;
      padding: 28px 32px;
      box-sizing: border-box;
    }

    .calculator-header {
      margin-bottom: 24px;
    }

    .calculator-eyebrow {
      display: block;
      color: #b50920;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 2px;
      margin-bottom: 10px;
    }

    .calculator-header h1 {
      font-size: clamp(25px, 3vw, 36px);
      font-weight: 800;
      letter-spacing: -1px;
      color: #18181b;
      margin: 0 0 10px;
    }

    .calculator-header p {
      color: #64748b;
      font-size: 15px;
      margin: 0;
      line-height: 1.6;
    }

    .calculator-workspace {
      position: relative;
      width: 100%;
      min-height: 900px;
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      overflow: hidden;
    }

    iframe {
      display: block;
      width: 100%;
      height: max(1000px, calc(100dvh - 200px));
      border: 0;
      margin: 0;
      padding: 0;
      background: #ffffff;
    }

    .calculator-loading {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 16px;
      background: #ffffff;
      z-index: 2;
      color: #64748b;
      font-size: 14px;
    }

    .loading-spinner {
      width: 36px;
      height: 36px;
      border: 3px solid #eeeeee;
      border-top-color: #b50920;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    .calculator-footer {
      padding: 18px 0;
      color: #64748b;
      font-size: 12px;
      text-align: center;
    }

    @media (max-width: 768px) {
      .calculator-page {
        padding: 20px 10px;
      }

      .calculator-workspace {
        border-radius: 8px;
      }

      iframe {
        height: 1400px;
      }
    }
  `]
})
export class TraCalculator {

  private readonly sanitizer = inject(DomSanitizer);

  readonly loading = signal(true);

  readonly calculatorUrl =
    this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://taxpayerportal.tra.go.tz/#/umvvs/calculator'
    );
}
