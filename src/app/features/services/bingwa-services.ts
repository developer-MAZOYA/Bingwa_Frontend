import { Component, input, output } from '@angular/core';

@Component({
  selector: 'bingwa-services',
  standalone: true,
  template: `
    <section class="services-section">

      <div class="services-grid">

        <!-- CASH PURCHASE -->
        <article class="service-card">
          <div class="service-top">
            <span class="service-number">01</span>
            <span class="service-category">DIRECT PURCHASE</span>
          </div>

          <div class="service-icon">
            <svg viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.6">
              <rect x="2" y="5" width="20" height="14" rx="2"/>
              <circle cx="12" cy="12" r="3"/>
              <path d="M5 9v6M19 9v6"/>
            </svg>
          </div>

          <h2>Buy a Car by Cash</h2>

          <p>
            Choose your preferred vehicle from our available
            stock and purchase it through full payment.
          </p>

          <ul>
            <li>Explore available vehicles</li>
            <li>Request a purchase quotation</li>
            <li>Complete payment and delivery</li>
          </ul>

          <div class="service-actions">
            <button class="service-primary"
              (click)="navigate.emit('stock')">
              Browse vehicles →
            </button>

            @if (!staff()) {
              <button class="service-secondary"
                (click)="inquiry.emit('CASH')">
                Request purchase
              </button>
            }
          </div>
        </article>

        <!-- OVERSEAS ORDER -->
        <article class="service-card">
          <div class="service-top">
            <span class="service-number">02</span>
            <span class="service-category">INTERNATIONAL IMPORT</span>
          </div>

          <div class="service-icon">
            <svg viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.6">
              <path d="M4 13V6h16v7M9 6V3h6v3"/>
              <path d="m2 13 10-4 10 4-3 7H5z"/>
              <path d="M12 9v11M2 22h20"/>
            </svg>
          </div>

          <h2>Order a Car from Overseas</h2>

          <p>
            Order your preferred vehicle from international
            markets through Bingwa's importation service.
          </p>

          <ul>
            <li>Vehicle sourcing and purchasing</li>
            <li>TRA tax and registration calculations</li>
            <li>Shipping, clearing and delivery</li>
          </ul>

          <div class="service-actions">
            @if (!staff()) {
              <button class="service-primary"
                (click)="inquiry.emit('IMPORT')">
                Order a vehicle →
              </button>
            }

            <button class="service-secondary"
              (click)="navigate.emit('tra-calculator')">
              Calculate TRA taxes
            </button>
          </div>
        </article>

        <!-- LOAN PURCHASE -->
        <article class="service-card">
          <div class="service-top">
            <span class="service-number">03</span>
            <span class="service-category">VEHICLE FINANCING</span>
          </div>

          <div class="service-icon">
            <svg viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.6">
              <path d="m3 9 9-6 9 6z"/>
              <path d="M5 10v9M10 10v9M14 10v9M19 10v9"/>
              <path d="M2 21h20"/>
            </svg>
          </div>

          <h2>Buy a Car by Loan</h2>

          <p>
            Request assistance with vehicle financing
            and purchase your preferred car through a loan.
          </p>

          <ul>
            <li>Vehicle financing inquiry</li>
            <li>Eligibility and document assessment</li>
            <li>Loan application assistance</li>
          </ul>

          <div class="service-actions">
            @if (!staff()) {
              <button class="service-primary"
                (click)="inquiry.emit('LOAN')">
                Apply for a car loan →
              </button>
            }

            <button class="service-secondary"
              (click)="navigate.emit('stock')">
              Explore vehicles
            </button>
          </div>
        </article>

        <!-- INSTALLMENT PURCHASE -->
        <article class="service-card">
          <div class="service-top">
            <span class="service-number">04</span>
            <span class="service-category">FLEXIBLE PAYMENTS</span>
          </div>

          <div class="service-icon">
            <svg viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.6">
              <rect x="3" y="5" width="18" height="16" rx="2"/>
              <path d="M7 2v6M17 2v6M3 11h18"/>
              <path d="m8 16 3 3 5-5"/>
            </svg>
          </div>

          <h2>Buy a Car by Installments</h2>

          <p>
            Request a flexible vehicle purchase arrangement
            with an agreed deposit and scheduled payments.
          </p>

          <ul>
            <li>Agree on an initial deposit</li>
            <li>Request a suitable payment plan</li>
            <li>Complete payments in installments</li>
          </ul>

          <div class="service-actions">
            @if (!staff()) {
              <button class="service-primary"
                (click)="inquiry.emit('INSTALLMENT')">
                Request installment plan →
              </button>
            }

            <button class="service-secondary"
              (click)="navigate.emit('stock')">
              Explore vehicles
            </button>
          </div>
        </article>

      </div>

      @if (!staff()) {
        <div class="service-tracking">
          <div>
            <h3>Already submitted a request?</h3>
            <p>Sign in to view your requests and quotations.</p>
          </div>

          <button class="service-primary"
            (click)="navigate.emit('account')">
            Track my request →
          </button>
        </div>
      }

    </section>
  `,

  styles: [`
    :host {
      display: block;
      width: 100%;
    }

    .services-section {
      max-width: 1440px;
      margin: 0 auto;
      padding: 20px 24px 40px;
    }

    .services-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px;
    }

    .service-card {
      display: flex;
      flex-direction: column;
      padding: 30px;
      background: #ffffff;
      color: #18181b;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      transition: transform .2s, box-shadow .2s;
    }

    .service-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 32px rgba(0,0,0,.07);
    }

    .service-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 22px;
    }

    .service-number {
      color: #b50920;
      font-size: 14px;
      font-weight: 800;
    }

    .service-category {
      color: #71717a;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 1.5px;
    }

    .service-icon {
      display: grid;
      place-items: center;
      width: 62px;
      height: 62px;
      background: #fff1f2;
      color: #b50920;
      border-radius: 14px;
      margin-bottom: 20px;
    }

    .service-icon svg {
      width: 32px;
      height: 32px;
    }

    h2 {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -.6px;
      margin: 0 0 12px;
    }

    p {
      font-size: 14px;
      line-height: 1.8;
      color: #64748b;
      margin: 0;
    }

    ul {
      list-style: none;
      padding: 0;
      margin: 24px 0;
    }

    li {
      position: relative;
      padding: 7px 0 7px 24px;
      color: #3f3f46;
      font-size: 14px;
    }

    li::before {
      content: '✓';
      position: absolute;
      left: 0;
      color: #b50920;
      font-weight: 800;
    }

    .service-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: auto;
    }

    .service-primary,
    .service-secondary {
      display: inline-flex;
      justify-content: center;
      align-items: center;
      padding: 13px 18px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: background .2s;
    }

    .service-primary {
      background: #b50920;
      color: #ffffff;
      border: 1px solid #b50920;
    }

    .service-primary:hover {
      background: #900719;
    }

    .service-secondary {
      background: #ffffff;
      color: #18181b;
      border: 1px solid #d4d4d8;
    }

    .service-secondary:hover {
      background: #f4f4f5;
    }

    .service-tracking {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      flex-wrap: wrap;
      background: #18181b;
      color: #ffffff;
      border-radius: 14px;
      padding: 28px;
      margin-top: 28px;
    }

    .service-tracking h3 {
      font-size: 20px;
      font-weight: 700;
      margin: 0 0 8px;
    }

    .service-tracking p {
      color: #d4d4d8;
    }

    @media (max-width: 768px) {
      .services-section {
        padding: 12px 10px 28px;
      }

      .services-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .service-card {
        padding: 22px;
      }

      .service-actions {
        flex-direction: column;
      }

      .service-actions button {
        width: 100%;
      }

      h2 {
        font-size: 21px;
      }
    }
  `]
})
export class BingwaServices {

  readonly staff = input(false);

  readonly inquiry = output<
    'CASH' | 'IMPORT' | 'LOAN' | 'INSTALLMENT'
  >();

  readonly navigate = output<
    'stock' | 'tra-calculator' | 'account'
  >();
}
