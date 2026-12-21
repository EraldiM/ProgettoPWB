# General information
This project has the goal to simulate website where you can browse though various fitness coaches. After creating an account you can also book and hypothetical visit with this coach. After the (hypothetical) visit took place you can also leave a review that can be see on coach's page.

this website is a university project for a course called 'Programmazione web e mobile', at the university of Perugia.

---
## Tecnology used
This project forced us to use the following tecnologies:
- HTML.
- CSS.
- JS.
- Node.
	- express.
	- cookie-parser
	- mysql2
	- jsonwebtoken
- A relational Database.
	- In this case I've used MariaDB.
No framework were allowed.

---
## Running locally

1. Install Node.js 22 or later and run `npm ci`.
2. Copy `.env.example` to `.env`. Set the MariaDB connection details and a private, randomly generated `JWT_SECRET`.
3. Use an existing project database. The repository includes incremental migrations in `db/migrations/`, but no full database dump. Apply only migrations that are missing.
4. Run `npm start` and open [the home page](http://localhost:3000/public/new_index.html).

Coach QR codes are generated on demand. Set `PUBLIC_URL` to the server origin reachable by the scanning device if it differs from the request origin.

## Project structure

- `new_app.js` starts the Express server and defines the API.
- `public/` contains public pages and `private/` contains the profile and reservations pages.
- `JS/`, `style/new_style.css` and `imgs/` contain the client scripts, styles and images.
