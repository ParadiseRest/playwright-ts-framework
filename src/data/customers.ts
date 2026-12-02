export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

const firstNames = ['Alex', 'Sam', 'Jordan', 'Taylor', 'Morgan', 'Riley'];
const lastNames = ['Perera', 'Smith', 'Fernando', 'Khan', 'Silva', 'Brown'];
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** Test data factory: a fresh, valid customer for every test, with optional overrides. */
export const buildCustomer = (overrides: Partial<CustomerInfo> = {}): CustomerInfo => ({
  firstName: pick(firstNames),
  lastName: pick(lastNames),
  postalCode: String(10000 + Math.floor(Math.random() * 89999)),
  ...overrides,
});

/** Data-driven negative cases for the checkout information form. */
export const checkoutValidationCases: { name: string; info: Partial<CustomerInfo>; error: string }[] = [
  { name: 'missing first name', info: { lastName: 'Smith', postalCode: '12345' }, error: 'Error: First Name is required' },
  { name: 'missing last name', info: { firstName: 'Alex', postalCode: '12345' }, error: 'Error: Last Name is required' },
  { name: 'missing postal code', info: { firstName: 'Alex', lastName: 'Smith' }, error: 'Error: Postal Code is required' },
];
