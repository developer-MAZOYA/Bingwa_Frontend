import { TraCalculator } from './features/tra-calculator/tra-calculator';
import { VehiclePhoto } from './features/storefront/vehicle-photo';
import { Component, computed, inject, PLATFORM_ID, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { ApiFailure, DealerApi } from './core/dealer-api';
import type {
  Account,
  Quote,
  RequestCase,
  RequestEvent,
  Sale,
  SocialPost,
  StockFilters,
  Vehicle,
  VehicleForm,
} from './core/contracts';
import { VehicleCatalogue } from './features/storefront/vehicle-catalogue';
import { BuyingGuide } from './features/storefront/buying-guide';
import { ShowroomGallery } from './features/storefront/showroom-gallery';
import { InventoryWorkspace } from './features/inventory/inventory-workspace';
import { SalesRegister } from './features/sales/sales-register';

type Page =
  | 'home'
  | 'services'
  | 'showroom'
  | 'about'
  | 'contact'
  | 'stock'
  | 'vehicle'
  | 'request'
  | 'account'
  | 'customers'
  | 'inventory'
  | 'sales'
  | 'dashboard'
  | 'media'
  | 'saved'
  | 'staff'
  | 'profile' | 'tra-calculator';

@Component({
  imports: [
    TraCalculator,
    FormsModule,
    VehiclePhoto,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    BuyingGuide,
    ShowroomGallery,
    InventoryWorkspace,
    SalesRegister,
    VehicleCatalogue,
  ],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  readonly page = signal<Page>('home');
  readonly account = signal<Account | null>(null);

  readonly role = computed(() => this.account()?.role ?? null);

  readonly isAdmin = computed(() => this.role() === 'ADMIN');

  readonly isStaff = computed(
    () => this.role() === 'ADMIN' || this.role() === 'STAFF'
  );

  readonly isCustomer = computed(
    () => this.role() === 'CUSTOMER'
  );

  readonly staffMembers = signal<Account[]>([]);

  readonly activeStaff = computed(
    () => this.staffMembers().filter(user => user.active).length
  );

  readonly totalRevenue = computed(
    () => this.sales().reduce((total, sale) => total + Number(sale.amount), 0)
  );

  readonly workspace = computed(
    () => this.isStaff() && !['home', 'tra-calculator', 'stock', 'vehicle', 'saved', 'services', 'showroom', 'about', 'contact'].includes(this.page())
  );

  newStaff = {
    name: '',
    phone: '',
    email: '',
    password: ''
  };
  readonly error = signal('');
  readonly notice = signal('');
  readonly busy = signal(false);
  readonly vehicles = signal<Vehicle[]>([]);
  readonly savedIds = signal<string[]>([]);
  readonly savedVehicles = signal<Vehicle[]>([]);
  readonly inventory = signal<Vehicle[]>([]);
  readonly selectedVehicle = signal<Vehicle | null>(null);
  readonly listingEmbed = signal<SafeResourceUrl | null>(null);
  readonly sales = signal<Sale[]>([]);
  readonly availableStock = computed(
    () => this.inventory().filter((car) => car.state === 'PUBLISHED').length,
  );
  readonly draftStock = computed(
    () => this.inventory().filter((car) => car.state === 'DRAFT').length,
  );
  readonly inStock = computed(() =>
    this.inventory().filter((car) => car.state !== 'SOLD' && !car.demo),
  );
  readonly activeRequests = computed(
    () =>
      this.requests().filter((item) => !['COMPLETED', 'CANCELLED'].includes(item.status)).length,
  );
  private readonly sanitizer = inject(DomSanitizer);
  readonly posts = signal<SocialPost[]>([]);
  readonly managedPosts = signal<SocialPost[]>([]);
  newPost = { title: '', url: '' };
  readonly bodyTypes = ['SUV', 'Sedan', 'Hatchback', 'Pickup', 'Van', 'Wagon', 'Truck'];
  readonly popularMakes = ['Toyota', 'Nissan', 'Subaru', 'Mazda', 'Honda', 'Mitsubishi'];
  readonly requests = signal<RequestCase[]>([]);
  readonly customers = signal<Account[]>([]);
  readonly history = signal<{ id: string; events: RequestEvent[]; quotes: Quote[] } | null>(null);
  offer = { amount: null as number | null, details: '', validityDays: 7 };
  readonly services: Record<string, string> = {
    SALES: 'Buy a car',
    ADVERTISING: 'Previous advertising request',
    IMPORT: 'Import a car',
    FINANCING: 'Request financing',
  };
  readonly transitions: Record<string, string[]> = {
    SUBMITTED: ['IN_REVIEW', 'CANCELLED'],
    IN_REVIEW: ['AWAITING_CUSTOMER', 'COMPLETED', 'CANCELLED'],
    AWAITING_CUSTOMER: ['IN_REVIEW', 'CANCELLED'],
  };
  readonly filters: StockFilters = {
    keyword: '',
    make: '',
    model: '',
    year: null,
    maxPrice: null,
    fuel: '',
    transmission: '',
    bodyType: '',
    sort: 'year',
  };
  readonly importTransitions: Record<string, string[]> = {
    ...this.transitions,
    IN_REVIEW: ['AWAITING_CUSTOMER', 'ORDER_CONFIRMED', 'CANCELLED'],
    ORDER_CONFIRMED: ['SHIPPED', 'CANCELLED'],
    SHIPPED: ['ARRIVED'],
    ARRIVED: ['COMPLETED'],
  };
  readonly editing = signal<string | null>(null);
  readonly inventoryFilter = signal('');
  readonly filteredInventory = computed(() =>
    this.inventory().filter(
      (car) => !this.inventoryFilter() || car.state === this.inventoryFilter(),
    ),
  );
  readonly serviceFilter = signal('');
  readonly filteredRequests = computed(() =>
    this.requests().filter(
      (item) => !this.serviceFilter() || item.service === this.serviceFilter(),
    ),
  );
  readonly resultsPage = signal(0);
  login = { identifier: '', password: '' };
  newCustomer = { name: '', phone: '', email: '', password: '' };
  vehicle = this.emptyVehicle();
  sale = { vehicleId: '', customerPhone: '', amount: null as number | null, requestId: '' };
  request = { service: 'SALES', details: '', vehicleId: null as string | null };
  requestVehicle = '';
  lookup = '';
  private readonly dealerApi = inject(DealerApi);
  private resumeRequest = false;

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      try {
        const ids: unknown = JSON.parse(localStorage.getItem('bingwa.savedVehicles') ?? '[]');
        if (Array.isArray(ids)) {
          this.savedIds.set(
            [
              ...new Set(
                ids.filter(
                  (id): id is string => typeof id === 'string' && /^[a-f0-9-]{36}$/i.test(id),
                ),
              ),
            ].slice(0, 100),
          );
        }
      } catch {
        /* Saved vehicles are optional when browser storage is unavailable. */
      }
      const id = new URLSearchParams(location.search).get('vehicle');
      if (id && /^[a-f0-9-]{36}$/i.test(id)) {
        void this.run(async () => this.showVehicle(await this.api<Vehicle>('/vehicles/' + id)));
      } else {
        void this.loadStock().then(() => this.loadShowroom());
      }
    }
  }

  async open(page: Page) {
    if (this.busy()) return;

    if (page === 'staff' && !this.isAdmin()) {
      this.error.set('Administrator access is required.');
      return;
    }

    if (
      ['dashboard', 'inventory', 'sales', 'media', 'customers'].includes(page)
      && !this.isStaff()
    ) {
      this.error.set('Staff access is required.');
      return;
    }

    if (page === 'profile' && !this.account()) {
      page = 'account';
    }

    if (page === 'request' && this.isStaff()) {
      page = 'account';
    }

    this.page.set(page);
    this.error.set('');
    this.notice.set('');
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
    if (page === 'stock' || page === 'home') await this.loadStock(0);
    if (page === 'home' || page === 'showroom') await this.loadShowroom();
    if (page === 'account' && this.account()) await this.run(() => this.loadRequests());
    if (page === 'saved') await this.run(() => this.loadSaved());
    if (page === 'staff') await this.run(() => this.loadStaff());
    if (page === 'inventory') await this.run(() => this.loadInventory());
    if (page === 'media') await this.run(() => this.loadManagedPosts());
    if (page === 'sales' || page === 'dashboard') await this.run(() => this.loadManagement());
  }

  loadStock(page = this.resultsPage()) {
    return this.run(async () => {
      const params = new URLSearchParams({ page: String(page) });
      for (const [key, value] of Object.entries(this.filters)) {
        if (String(value ?? '').trim()) params.set(key, String(value).trim());
      }
      this.vehicles.set(await this.api<Vehicle[]>('/vehicles?' + params));
      this.resultsPage.set(page);
    });
  }

  toggleSaved(car: Vehicle) {
    const ids = this.savedIds();
    const removing = ids.includes(car.id);
    if (!removing && ids.length >= 100) {
      this.error.set('You can save up to 100 vehicles on this browser.');
      return;
    }
    const updated = removing ? ids.filter((id) => id !== car.id) : [...ids, car.id];
    this.savedIds.set(updated);
    if (removing)
      this.savedVehicles.update((vehicles) => vehicles.filter((vehicle) => vehicle.id !== car.id));
    try {
      localStorage.setItem('bingwa.savedVehicles', JSON.stringify(updated));
    } catch {
      /* Keep the list available for the current session. */
    }
  }

  private async loadSaved() {
    const ids = this.savedIds();
    if (!ids.length) {
      this.savedVehicles.set([]);
      return;
    }
    this.savedVehicles.set(
      await this.api<Vehicle[]>('/vehicles/saved?' + new URLSearchParams({ ids: ids.join(',') })),
    );
  }

  applyFilter(key: 'make' | 'bodyType', value: string) {
    this.filters[key] = this.filters[key] === value ? '' : value;
    void this.loadStock(0);
  }

  resetSearch() {
    Object.assign(this.filters, {
      keyword: '',
      make: '',
      model: '',
      year: null,
      maxPrice: null,
      fuel: '',
      transmission: '',
      bodyType: '',
      sort: 'year',
    });
    void this.loadStock(0);
  }

  showVehicle(vehicle: Vehicle) {
    this.selectedVehicle.set(vehicle);
    this.listingEmbed.set(
      vehicle.instagramUrl?.includes('/reel/') ? this.instagramEmbed(vehicle.instagramUrl) : null,
    );
    this.page.set('vehicle');
    window.scrollTo(0, 0);
  }

  private instagramEmbed(url: string) {
    const source = /^https:\/\/www\.instagram\.com\/(p|reel)\/([A-Za-z0-9_-]{5,32})\/$/.exec(url);
    return source
      ? this.sanitizer.bypassSecurityTrustResourceUrl(
          'https://www.instagram.com/' + source[1] + '/' + source[2] + '/embed/',
        )
      : null;
  }

  startRequest(service: string, vehicle?: Vehicle) {
    this.resumeRequest = !this.account();
    this.request.service = service;
    this.request.vehicleId = vehicle?.id ?? null;
    this.requestVehicle = vehicle ? vehicle.make + ' ' + vehicle.model : '';
    void this.open(this.account() ? 'request' : 'account');
  }

  readonly registering = signal(false);
  registration = { name: '', phone: '', email: '', password: '' };

  showRegistration(show: boolean) {
    this.registering.set(show);
    this.error.set('');
    this.notice.set('');
    this.login.password = '';
    this.registration.password = '';
  }

  register() {
    return this.run(async () => {
      const account = await this.api<Account>('/auth/register', 'POST', this.registration);
      this.registration = { name: '', phone: '', email: '', password: '' };
      this.login.identifier = account.phone;
      this.registering.set(false);
      this.notice.set('Account created. Sign in to continue.');
    });
  }

  signIn() {
    return this.run(async () => {
      const session = await this.api<{ token: string; account: Account }>(
        '/auth/login',
        'POST',
        this.login,
      );
      this.dealerApi.setSession(session.token);
      this.account.set(session.account);
      this.page.set(
        this.isStaff() ? 'dashboard' : this.resumeRequest ? 'request' : 'profile',
      );
      this.resumeRequest = false;
      if (this.isStaff()) await this.loadManagement();
      else await this.loadRequests();
    }).finally(() => {
      this.login.password = '';
    });
  }

  signOut() {
    return this.run(async () => {
      await this.api('/auth/logout', 'POST');
      this.clearSession();
      this.page.set('home');
    });
  }

  submitRequest() {
    if (!this.isCustomer()) {
      this.error.set('A customer account is required.');
      return;
    }
    return this.run(async () => {
      const result = await this.api<RequestCase>('/requests', 'POST', this.request);
      this.request = { service: 'SALES', details: '', vehicleId: null };
      this.requestVehicle = '';
      this.notice.set('Request submitted. Reference ' + result.id);
      this.page.set('account');
      await this.loadRequests();
    });
  }

  showHistory(id: string) {
    this.offer = { amount: null, details: '', validityDays: 7 };
    return this.run(() => this.loadHistory(id));
  }

  sendQuote(id: string) {
    return this.run(async () => {
      await this.api('/staff/requests/' + id + '/quotes', 'POST', this.offer);
      this.offer = { amount: null, details: '', validityDays: 7 };
      await this.loadHistory(id);
    });
  }

  respondToQuote(id: string, quoteId: string, status: string) {
    return this.run(async () => {
      await this.api('/requests/' + id + '/quotes/' + quoteId, 'PATCH', { status });
      await this.loadHistory(id);
    });
  }

  private async loadHistory(id: string) {
    const [events, quotes] = await Promise.all([
      this.api<RequestEvent[]>('/requests/' + id + '/history'),
      this.api<Quote[]>('/requests/' + id + '/quotes'),
    ]);
    this.history.set({ id, events, quotes });
  }

  setStatus(id: string, status: string) {
    return this.run(async () => {
      await this.api('/staff/requests/' + id, 'PATCH', { status });
      this.history.set(null);
      await this.loadRequests();
    });
  }

  findCustomer() {
    return this.run(async () => {
      this.customers.set(
        await this.api<Account[]>('/staff/customers?phone=' + encodeURIComponent(this.lookup)),
      );
      if (!this.customers().length) this.notice.set('No customer found for this phone number.');
    });
  }

  createCustomer() {
    return this.run(async () => {
      const result = await this.api<Account>('/staff/customers', 'POST', this.newCustomer);
      this.customers.set([result]);
      this.lookup = result.phone;
      this.newCustomer = { name: '', phone: '', email: '', password: '' };
      this.notice.set('Customer account created.');
    }).finally(() => {
      this.newCustomer.password = '';
    });
  }

  toggleCustomer(account: Account) {
    return this.run(async () => {
      const updated = await this.api<Account>('/staff/customers/' + account.id, 'PATCH', {
        active: !account.active,
      });
      this.customers.update((rows) => rows.map((row) => (row.id === updated.id ? updated : row)));
    });
  }

  saveVehicle() {
    return this.run(async () => {
      const id = this.editing();
      await this.api(
        id ? '/staff/vehicles/' + id : '/staff/vehicles',
        id ? 'PUT' : 'POST',
        this.vehicle,
      );
      this.cancelEditing();
      await this.loadInventory();
      this.notice.set(id ? 'Vehicle changes saved.' : 'Vehicle draft added.');
    });
  }

  editVehicle(car: Vehicle) {
    this.editing.set(car.id);
    this.vehicle = {
      ...car,
      bodyType: car.bodyType ?? '',
      description: car.description ?? '',
      instagramUrl: car.instagramUrl ?? '',
      imageUrl: car.imageUrl?.startsWith('https://') ? car.imageUrl : '',
    };
    document.getElementById('stock-form')?.scrollIntoView({ block: 'start' });
  }

  cancelEditing() {
    this.editing.set(null);
    this.vehicle = this.emptyVehicle();
  }

  private emptyVehicle(): VehicleForm {
    return {
      make: '',
      model: '',
      year: null,
      price: null,
      mileage: null,
      fuel: '',
      transmission: '',
      imageUrl: '',
      bodyType: '',
      description: '',
      instagramUrl: '',
    };
  }

  startSale(car: Vehicle) {
    this.sale = { vehicleId: car.id, customerPhone: '', amount: car.price, requestId: '' };
    void this.open('sales');
  }

  recordSale() {
    return this.run(async () => {
      const sale = await this.api<Sale>('/staff/sales', 'POST', {
        ...this.sale,
        requestId: this.sale.requestId || null,
      });
      this.sale = { vehicleId: '', customerPhone: '', amount: null, requestId: '' };
      await this.loadManagement();
      this.notice.set('Sale recorded for ' + sale.vehicle + '.');
    });
  }

  uploadPhoto(id: string, event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    return this.run(async () => {
      const form = new FormData();
      form.set('photo', file);
      await this.api('/staff/vehicles/' + id + '/photo', 'POST', form);
      await this.loadInventory();
      this.notice.set('Listing photo saved.');
    }).finally(() => {
      input.value = '';
    });
  }

  setListing(id: string, status: string) {
    return this.run(async () => {
      await this.api('/staff/vehicles/' + id, 'PATCH', { status });
      await this.loadInventory();
    });
  }

  status(value: string) {
    return value.replaceAll('_', ' ').toLowerCase();
  }

  addPost() {
    return this.run(async () => {
      await this.api('/staff/showroom', 'POST', this.newPost);
      this.newPost = { title: '', url: '' };
      await this.loadManagedPosts();
    });
  }

  setPostVisibility(post: SocialPost) {
    return this.run(async () => {
      await this.api('/staff/showroom/' + post.id, 'PATCH', { published: !post.published });
      await Promise.all([this.loadManagedPosts(), this.loadShowroom()]);
    });
  }

  private async loadManagedPosts() {
    this.managedPosts.set(await this.api<SocialPost[]>('/staff/showroom'));
  }

  private async loadShowroom() {
    try {
      const posts = await this.api<SocialPost[]>('/showroom');
      this.posts.set(posts);
    } catch {
      this.posts.set([]);
    }
  }

  private async loadStaff() {
    if (!this.isAdmin()) return;
    this.staffMembers.set(
      await this.api<Account[]>('/admin/staff')
    );
  }

  refreshStaff() {
    return this.run(() => this.loadStaff());
  }

  createStaff() {
    if (!this.isAdmin()) return;

    return this.run(async () => {
      await this.api<Account>(
        '/admin/staff',
        'POST',
        this.newStaff
      );

      this.newStaff = {
        name: '',
        phone: '',
        email: '',
        password: ''
      };

      await this.loadStaff();
      this.notice.set('Staff account created successfully.');
    }).finally(() => {
      this.newStaff.password = '';
    });
  }

  private async loadManagement() {
    await Promise.all([
      this.loadInventory(),
      this.loadRequests(),
      ...(this.isAdmin() ? [this.loadStaff()] : []),
      this.api<Sale[]>('/staff/sales').then((sales) => this.sales.set(sales)),
    ]);
  }

  private async loadInventory() {
    this.inventory.set(await this.api<Vehicle[]>('/staff/vehicles'));
  }
  private async loadRequests() {
    this.requests.set(await this.api<RequestCase[]>('/requests'));
  }

  private clearSession() {
    this.dealerApi.clearSession();
    this.account.set(null);
    this.staffMembers.set([]);
    this.newStaff = {
      name: '',
      phone: '',
      email: '',
      password: ''
    };
    this.requests.set([]);
    this.customers.set([]);
    this.inventory.set([]);
    this.sales.set([]);
    this.managedPosts.set([]);
    this.cancelEditing();
    this.sale = { vehicleId: '', customerPhone: '', amount: null, requestId: '' };
    this.history.set(null);
    this.lookup = '';
    this.resumeRequest = false;
    this.request = { service: 'SALES', details: '', vehicleId: null };
    this.requestVehicle = '';
  }

  private async run(action: () => Promise<unknown>) {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    try {
      await action();
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Request failed.');
    } finally {
      this.busy.set(false);
    }
  }

  private async api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    try {
      return await this.dealerApi.request<T>(path, method, body);
    } catch (error) {
      if (error instanceof ApiFailure && error.status === 401 && this.account()) {
        this.clearSession();
        this.page.set('account');
      }
      throw error;
    }
  }
}
