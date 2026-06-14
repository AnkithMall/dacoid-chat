# Backend Setup

This document outlines the steps to set up and work with the backend, including environment configuration and creating new modules.

## Setting Up the Backend

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Navigate to the backend directory:
   ```bash
   cd app/backend
   ```

3. Install dependencies using pnpm (required to avoid deployment issues):
   ```bash
   pnpm i
   ```

4. Create an `.env` file in the project root and add the following environment variables:
   ```env
   OPENAI_API_KEY=
   MONGODB_CONNECTION_STRING=
   SUPABASE_URL=
   SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   MAILGUN_API_KEY=
   MAILGUN_DOMAIN=
   MAILGUN_USER=
   FRONTEND_BASE_URL=
   ```

5. Start the backend server:
   ```bash
   pnpm nx serve backend
   ```

## Creating a New Module

To generate a new module, use the following command:
```bash
nest g resource modules/<module_name>
```

### Explanation of Created Files
When you create a new module, the following files will be generated inside the `modules/<module_name>` directory:

1. `<module_name>.controller.ts`: Defines the controller, handling HTTP requests for the module.
2. `<module_name>.service.ts`: Contains the business logic for the module.
3. `<module_name>.module.ts`: Declares the module and integrates its components.
4. `dto/`: Directory for Data Transfer Objects, used for request validation and transformation.
5. `entities/`: Directory for defining the data models or entities used by the module.

### Importing the New Module
To use the new module in the server, import it in the `app.module.ts` file:

1. Open `app.module.ts`.
2. Add the import statement for the new module:
   ```typescript
   import { <ModuleName>Module } from './modules/<module_name>/<module_name>.module';
   ```
3. Include the module in the `imports` array:
   ```typescript
   @Module({
     imports: [
       ...,
       <ModuleName>Module,
     ],
   })
   export class AppModule {}
   ```

