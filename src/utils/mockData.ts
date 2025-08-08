import { DataRow } from '../components/EditableDataTable/EditableDataTable';

// Function to generate a random string
const generateRandomString = (length: number): string => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

// Function to generate a random name
const generateRandomName = (): string => {
  const firstNames = [
    'John', 'Jane', 'Michael', 'Emily', 'David', 'Sarah', 'Robert', 'Lisa',
    'William', 'Emma', 'James', 'Olivia', 'Daniel', 'Sophia', 'Matthew', 'Ava',
    'Joseph', 'Isabella', 'Christopher', 'Mia', 'Andrew', 'Charlotte', 'Ethan', 'Amelia'
  ];
  
  const lastNames = [
    'Smith', 'Johnson', 'Williams', 'Jones', 'Brown', 'Davis', 'Miller', 'Wilson',
    'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin',
    'Thompson', 'Garcia', 'Martinez', 'Robinson', 'Clark', 'Rodriguez', 'Lewis', 'Lee'
  ];
  
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  
  return `${firstName} ${lastName}`;
};

// Function to generate a random email
const generateRandomEmail = (name: string): string => {
  const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'example.com'];
  const domain = domains[Math.floor(Math.random() * domains.length)];
  
  // Convert name to lowercase and replace spaces with dots
  const formattedName = name.toLowerCase().replace(/\s+/g, '.');
  
  return `${formattedName}@${domain}`;
};

// Function to generate a random date within the last 5 years
const generateRandomDate = (): string => {
  const now = new Date();
  const fiveYearsAgo = new Date();
  fiveYearsAgo.setFullYear(now.getFullYear() - 5);
  
  const randomTimestamp = fiveYearsAgo.getTime() + Math.random() * (now.getTime() - fiveYearsAgo.getTime());
  const randomDate = new Date(randomTimestamp);
  
  return randomDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
};

// Function to generate a random salary between 30,000 and 150,000
const generateRandomSalary = (): number => {
  return Math.floor(Math.random() * (150000 - 30000 + 1)) + 30000;
};

// Function to generate a random department
const generateRandomDepartment = (): string => {
  const departments = [
    'Engineering', 'Marketing', 'Sales', 'Finance', 'HR', 'Product', 'Design',
    'Customer Support', 'Operations', 'Research', 'Legal', 'Administration'
  ];
  
  return departments[Math.floor(Math.random() * departments.length)];
};

// Function to generate a random status
const generateRandomStatus = (): string => {
  const statuses = ['Active', 'Inactive', 'On Leave', 'Terminated', 'Pending'];
  return statuses[Math.floor(Math.random() * statuses.length)];
};

// Function to generate a large dataset
export const generateLargeDataset = (count: number): DataRow[] => {
  const data: DataRow[] = [];
  
  for (let i = 0; i < count; i++) {
    const name = generateRandomName();
    
    data.push({
      id: i + 1,
      name,
      email: generateRandomEmail(name),
      department: generateRandomDepartment(),
      salary: generateRandomSalary(),
      hireDate: generateRandomDate(),
      status: generateRandomStatus(),
      employeeId: `EMP-${generateRandomString(6)}`,
      performance: Math.floor(Math.random() * 5) + 1, // 1-5 rating
    });
  }
  
  return data;
};