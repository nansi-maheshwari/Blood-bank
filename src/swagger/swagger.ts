import swaggerJsdoc from 'swagger-jsdoc';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Blood Bank Management System API',
      version: '1.0.0',
      description: `
## Blood Bank Management System

REST API for managing blood donations, requests, and stock.

### Roles
- **DONOR** – Register, book appointments, view donation history
- **HOSPITAL** – Request blood, view request history
- **ADMIN** – Manage stock, approve/reject requests, complete donations

### Authentication
All protected endpoints require a **Bearer** JWT token in the \`Authorization\` header.

\`\`\`
Authorization: Bearer <access_token>
\`\`\`
      `,
      contact: { name: 'Blood Bank Admin' },
    },
    servers: [
      { url: 'http://localhost:3000', description: 'Local development server' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter the access token obtained from /api/v1/auth/login',
        },
      },
      schemas: {
        // Auth
        RegisterDonor: {
          type: 'object',
          required: ['email', 'password', 'role', 'name', 'phone', 'bloodGroup'],
          properties: {
            email: { type: 'string', format: 'email', example: 'donor@test.com' },
            password: { type: 'string', example: 'Donor@123', description: 'Min 8 chars, 1 uppercase, 1 number' },
            role: { type: 'string', enum: ['DONOR'] },
            name: { type: 'string', example: 'Donor' },
            phone: { type: 'string', example: '+919800000001' },
            bloodGroup: { type: 'string', enum: bloodGroups, example: 'B+' },
            dob: { type: 'string', format: 'date-time', nullable: true, example: '2000-01-01T00:00:00.000Z' },
            address: { type: 'string', nullable: true, example: '123 Donor Street' },
          },
        },
        RegisterHospital: {
          type: 'object',
          required: ['email', 'password', 'role', 'hospitalName', 'licenseId', 'address', 'city', 'state', 'contactPerson', 'contactPhone'],
          properties: {
            email: { type: 'string', format: 'email', example: 'hospital@test.com' },
            password: { type: 'string', example: 'Hospital@123', description: 'Min 8 chars, 1 uppercase, 1 number' },
            role: { type: 'string', enum: ['HOSPITAL'] },
            hospitalName: { type: 'string', example: 'Hospital' },
            licenseId: { type: 'string', example: 'LIC-0001' },
            address: { type: 'string', example: '456 Hospital Road' },
            city: { type: 'string', example: 'Mumbai' },
            state: { type: 'string', example: 'Maharashtra' },
            lat: { type: 'number', nullable: true, example: 19.076 },
            lng: { type: 'number', nullable: true, example: 72.877 },
            contactPerson: { type: 'string', example: 'Dr. Contact' },
            contactPhone: { type: 'string', example: '+919800000002' },
          },
        },
        Login: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'admin@bloodbank.com' },
            password: { type: 'string', example: 'Admin@123' },
          },
        },
        RefreshToken: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          },
        },
        // Donor
        UpdateDonorProfile: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Donor' },
            phone: { type: 'string', example: '+919800000001' },
            bloodGroup: { type: 'string', enum: bloodGroups, example: 'B+' },
            dob: { type: 'string', format: 'date-time', nullable: true, example: '2000-01-01T00:00:00.000Z' },
            address: { type: 'string', nullable: true, example: '123 Donor Street' },
          },
        },
        BookAppointment: {
          type: 'object',
          required: ['appointmentDateTime'],
          properties: {
            appointmentDateTime: {
              type: 'string',
              format: 'date-time',
              example: '2026-05-10T10:30:00.000Z',
              description: 'Must be a future date/time (IST shown in UTC here)',
            },
          },
        },
        // Hospital
        UpdateHospitalProfile: {
          type: 'object',
          properties: {
            hospitalName: { type: 'string', example: 'Hospital' },
            address: { type: 'string', example: '456 Hospital Road' },
            city: { type: 'string', example: 'Mumbai' },
            state: { type: 'string', example: 'Maharashtra' },
            lat: { type: 'number', nullable: true, example: 19.076 },
            lng: { type: 'number', nullable: true, example: 72.877 },
            contactPerson: { type: 'string', example: 'Dr. Contact' },
            contactPhone: { type: 'string', example: '+919800000002' },
          },
        },
        CreateBloodRequest: {
          type: 'object',
          required: ['bloodGroup', 'unitsRequested'],
          properties: {
            bloodGroup: { type: 'string', enum: bloodGroups, example: 'B+' },
            unitsRequested: { type: 'integer', minimum: 1, example: 2 },
            priority: { type: 'string', enum: ['NORMAL', 'URGENT'], default: 'NORMAL', example: 'URGENT' },
            notes: { type: 'string', nullable: true, example: 'Required for cardiac surgery patient admitted in ICU' },
          },
        },
        // Admin
        RejectRequest: {
          type: 'object',
          properties: {
            reason: { type: 'string', example: 'Insufficient B+ stock currently. Please reapply after 3 days.' },
          },
        },
        AdjustStock: {
          type: 'object',
          required: ['bloodGroup', 'unitsDelta'],
          properties: {
            bloodGroup: { type: 'string', enum: bloodGroups, example: 'B+' },
            unitsDelta: { type: 'integer', example: 10, description: 'Positive to add stock, negative to remove stock' },
            reason: { type: 'string', example: 'Received 10 units from Rotary Club blood donation camp, Pune' },
          },
        },
      },
    },
  },
  apis: ['./src/modules/**/*.routes.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
