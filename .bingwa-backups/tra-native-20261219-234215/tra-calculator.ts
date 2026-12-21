import { Component, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'bingwa-tra-calculator',
  standalone: true,
  template: `
    <section class="tra-page">

      <header class="tra-header">
        <div>
          <span class="eyebrow">BINGWA MOTOR VEHICLE TOOLS</span>
          <h1>Motor Vehicle Tax Calculator</h1>
          <p>
            Calculate vehicle import taxes and applicable
            charges using the official TRA calculator.
          </p>
        </div>

        <a
          [href]="calculatorUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="tra-button">
          Open TRA Calculator ↗
        </a>
      </header>

      <div class="tra-provider">
        Official service provided by Tanzania Revenue Authority
      </div>

      <div class="tra-container">
        <iframe
          [src]="safeCalculatorUrl"
          title="TRA Motor Vehicle Calculator"
          referrerpolicy="strict-origin-when-cross-origin"
          loading="lazy">
        </iframe>
      </div>

      <p class="tra-note">
        If the calculator does not appear,
        use the Open TRA Calculator button above.
        All calculations are provided by TRA.
      </p>

    </section>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }

    .tra-page {
      max-width: 1500px;
      margin: auto;
      padding: 32px 24px;
    }

    .tra-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 24px;
      margin-bottom: 24px;
    }

    .eyebrow {
      color: #b50920;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 2px;
    }

    h1 {
      font-size: clamp(26px, 4vw, 38px);
      margin: 10px 0;
      font-weight: 800;
    }

    p {
      color: #64748b;
    }

    .tra-button {
      background: #b50920;
      color: white;
      padding: 14px 22px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 700;
    }

    .tra-provider {
      background: #f1f5f9;
      padding: 14px 20px;
      border: 1px solid #e2e8f0;
      border-radius: 10px 10px 0 0;
      font-size: 13px;
      font-weight: 600;
    }

    .tra-container {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 0 0 10px 10px;
      overflow: hidden;
    }

    iframe {
      display: block;
      width: 100%;
      height: 1100px;
      border: none;
    }

    .tra-note {
      font-size: 13px;
      margin-top: 16px;
    }

    @media (max-width: 768px) {
      .tra-page {
        padding: 20px 12px;
      }

      .tra-button {
        width: 100%;
        text-align: center;
      }

      iframe {
        height: 1200px;
      }
    }
  `]
})
export class TraCalculator {

  private readonly sanitizer = inject(DomSanitizer);

  readonly calculatorUrl =
    'https://taxpayerportal.tra.go.tz/#/umvvs/calculator';

  readonly safeCalculatorUrl =
    this.sanitizer.bypassSecurityTrustResourceUrl(
      this.calculatorUrl
    );
}
