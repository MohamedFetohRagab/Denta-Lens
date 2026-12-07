export interface IPatient {
  patientId: number;
  username: string;
  password: string;
  name: string;
  age: number;
  xRay?: string;
  teethImage?: string[];
  phone: string;
}
