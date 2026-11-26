# Frontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.5.

## Development server

Start the backend first on port `5000`, then run:

```bash
npm start
```

The Angular development server listens on the network and proxies `/api` requests to the backend. On this computer, open `http://localhost:4200/`; from another device on the same network, open `http://<computer-ip>:4200/` (for example, replace `<computer-ip>` with the host address shown by `ng serve`). Sign in separately in each browser.

This development server is for local development and trusted-network testing, not public internet hosting. To share the site over the internet, deploy the frontend and backend and configure the hosting server to proxy `/api` to the backend.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
