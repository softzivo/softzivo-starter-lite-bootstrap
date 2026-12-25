# Softzivo Starter Lite for Bootstrap

A .NET 10 app with pages in plain HTML and Bootstrap 5.3. One command starts the API and the site together, without Node.js. You get a landing page, accounts, teams with roles, a project tracker as the example, tests and Docker. MIT licensed.

**[Live demo](https://demo.softzivo.com/starter-lite-bootstrap/)** · [Product page](https://softzivo.com/products/starter-lite-bootstrap)

[![The landing page of the sample product](.github/screenshot.png)](https://demo.softzivo.com/starter-lite-bootstrap/)

- **Accounts:** register, log in, log out, forgotten password, change password. Passwords are hashed, the session is an HttpOnly cookie, five wrong passwords lock an account for 5 minutes, and a new password logs out every other device.
- **Teams:** owners invite people with a link, change roles and remove members. A team always keeps an owner. Nobody can reach another team's data.
- **Projects and tasks:** status, date, lead, progress, search, filters and paging.
- **Overview and history:** a dashboard with a chart, late projects and the next dates, and a list of who did what.
- **Landing page:** text and sample plans in one file, `web/src/content.mjs`.
- **Email:** any SMTP server. Without one, emails are written to the app's log, so you can develop without an account anywhere.
- **Few libraries:** no jQuery, no front-end framework, no MediatR or AutoMapper. The scripts are plain JavaScript modules.
- **Tests:** 37 tests run the real app on a throwaway database.

## Run it with Docker

```bash
docker compose up --build
```

Open http://localhost:3000 and create an account. Choose "Fill with sample projects" to see the app in use.

## Run it for development

You need the .NET 10 SDK.

```bash
dotnet run --project api
```

Open http://localhost:3000. The OpenAPI description of the API is at http://localhost:3000/openapi/v1.json. Run the tests with `dotnet test`.

## Two ways to change the pages

**Edit the finished pages.** Everything in `api/wwwroot` is readable HTML, CSS and JavaScript. Change a file and reload the browser.

**Edit the source.** In `web/src` the menu, the header and the form fields exist once, and the pages use them. You need Node.js 22 or newer.

```bash
cd web
npm install
npm run watch
```

This writes `api/wwwroot` anew after every change, so changes you made there by hand are lost. The templates are written in [Nunjucks](https://mozilla.github.io/nunjucks/), which is HTML with a few additions.

## How it fits together

```
browser  ->  api (.NET)  ->  SQLite
             /api/*  data
             /*      pages from wwwroot
```

A page arrives as finished HTML. Its script then asks the API for the data and fills it in. The name of a file is its address: `wwwroot/login.html` answers `/login`, and `wwwroot/app/projects/[id].html` answers for every project. Pages and API share one address, so you need no CORS setup.

| Folder | What is in it |
| --- | --- |
| `api/Features` | One folder per feature, with its requests, responses and endpoints |
| `api/Data` | Entities, `AppDbContext` and migrations |
| `api/Email` | The mailbox and the SMTP sender |
| `api.tests` | API tests |
| `api/wwwroot` | The finished pages |
| `web/src/pages` | The source of the pages, with `layouts`, `partials` and `macros` beside it |
| `web/src/js/pages` | One script per page |
| `web/src/js/lib` | `page.js` reads and draws a page, `form.js` sends forms, `html.js` builds HTML with escaped values |
| `DESIGN.md` | Colors, type and rules for new screens |

## Pages

| Address | What it shows |
| --- | --- |
| `/` | Landing page |
| `/login`, `/register`, `/forgot` | Accounts |
| `/join/…`, `/reset/…` | Where the links in emails lead |
| `/app` | Overview |
| `/app/projects` | Projects, and one page for each with its tasks |
| `/app/team` | People, roles and invites |
| `/app/activity` | Who did what |
| `/app/account` | Name, password, light or dark |

## Make it yours

1. Change the name in `web/src/content.mjs` and the drawing in `web/src/partials/logo.njk`.
2. Replace the texts in the same file. The plans there are an example: the starter takes no payments and sets no limits.
3. Change the colors in the first two blocks of `web/src/css/theme.css`. They also set Bootstrap's own variables, so its other components match.

## Add your own module

1. Add an entity in `api/Data` and a `DbSet` in `AppDbContext`.
2. Create the migration: `dotnet ef migrations add AddInvoices --project api -o Data/Migrations`. It is applied when the app starts.
3. Copy `api/Features/Projects`, rename it, and call its `Map…` method in `Program.cs`. `CurrentUser` tells you who is asking. `OwnersOnly()` keeps members out.
4. Copy `api.tests/ProjectTests.cs`. Keep the test that checks one team can't reach another team's data.
5. Add a page in `web/src/pages/app`, its script in `web/src/js/pages` and a line in the menu in `web/src/content.mjs`. Always build HTML with the `html` function, which escapes the values. Restart the app once, so it finds the new page.

`dotnet ef` comes from `dotnet tool install --global dotnet-ef`.

## Settings

| Name | Default | Meaning |
| --- | --- | --- |
| `ConnectionStrings__Default` | `Data Source=starter.db` | Database file |
| `WebUrl` | `http://localhost:3000` | Public address of the site, without a slash at the end. Links in emails start with it |
| `Auth__SecureCookies` | `true` (`false` in development) | Send the cookie over HTTPS only |
| `Auth__KeysPath` | `.keys` | Folder for the cookie keys. Keep it private and keep it between deployments |
| `Email__Host`, `Email__Port` | empty, `587` | Your SMTP server |
| `Email__User`, `Email__Password` | empty | Its login |
| `Email__UseTls` | `true` | Encrypt the connection with STARTTLS |
| `Email__From` | `Plumline <hello@example.com>` | The sender |

The pages expect to be at the top of your domain. If the site lives in a folder, build them with it, for example `BASE_PATH=/tracker/ npm run build`. The proxy in front must take that folder off the address.

With Docker, set `WEB_URL`, `SECURE_COOKIES` and the `EMAIL_…` values from `docker-compose.yml` in a `.env` file.

## Before you go live

- Use HTTPS and set `SECURE_COOKIES=true`.
- Set up email. Until then, reset links are in the app's log, and anyone who can read the log can use them.
- Back up the `data` volume. It holds the database and the cookie keys.
- Limit requests per visitor at your proxy or CDN. The starter only limits wrong passwords per account.
- SQLite suits one server. For more, change the EF Core provider and create new migrations.
- New accounts don't confirm their email address.
- A person belongs to one team. Removing them deletes their account.

## Other versions

The same design is available for [Next.js](https://github.com/softzivo/softzivo-starter-lite), [Vue](https://github.com/softzivo/softzivo-starter-lite-vue) and [Angular](https://github.com/softzivo/softzivo-starter-lite-angular).

## License

MIT, see `LICENSE`. Included: Bootstrap (MIT), the Schibsted Grotesk font (SIL Open Font License) and Lucide icons (ISC).

Made by [Softzivo](https://softzivo.com).
