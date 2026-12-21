export interface VehicleLookupResponse {
  chassisNumber: string;
  make: string | null;
  model: string | null;
  year: number | null;
  fuel: string | null;
  transmission: string | null;
  bodyType: string | null;
  engineCode: string | null;
  engineCapacity: number | null;
  driveType: string | null;
  grade: string | null;
  source: string;
}
