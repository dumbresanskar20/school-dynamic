# Run the demo backend

Create an empty MySQL database named school_demo and a user with access to it. Set the connection details in .env. Import data/school_demo.sql into that empty database, or run node scripts/setup-db.js. The SQL import recreates the demo tables.

Install dependencies with npm ci and start the API with npm start. Local uploads contain the sample guide and illustrations. For hosting, set the intended frontend origin and a deployment-specific JWT secret and database password.
