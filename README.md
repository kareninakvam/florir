<div align="center">

# Florir 🎀

**A personal planner for choosing your top three tasks, tracking habits, and saving ideas.**

[Getting started](#getting-started) · [Using Florir](#using-florir) · [Data and backups](#data-and-backups) · [Development](#development)

<img src="./preview.png" alt="Florir’s Today view with a calendar, portrait, habit tracker, water log, priorities, and notes" width="960">

</div>

## Getting started

To try Florir, download [Florir.html](./Florir.html) and open it in your browser. It works offline and comes with sample entries. Select **Remover exemplos** (Remove examples) in the footer to keep only the entries you created.

For everyday use, we recommend the **SQLite version**. It stores your planner in a single file that you can copy to make a backup.

| Version | Where your data lives | Requirements |
| --- | --- | --- |
| Standalone HTML | In your browser’s local storage for that file | A web browser |
| Local app | In `backend/storage/planner.sqlite` | PHP 8.2 or later, PDO SQLite, mbstring, and Composer 2 |

> [!IMPORTANT]
> The two versions store data separately and do not sync. If you use the HTML version, switching browsers, moving the file, or clearing browser data may make your entries inaccessible.

### Run Florir with SQLite

The repository includes a prebuilt frontend. On Linux or macOS, open a terminal in the project root and run the startup script.

```bash
bash iniciar.sh
```

To start the server manually on any platform, run these commands from the project root.

```bash
cd backend
composer install --no-dev
php -S 127.0.0.1:8765 -t public
```

[Open Florir in your browser](http://127.0.0.1:8765/). Keep the terminal open while you use the planner. Press **Ctrl+C** to stop the server.

## Using Florir

The interface is in Brazilian Portuguese. The labels below match what you’ll see on screen.

| View | What you can do |
| --- | --- |
| **Hoje** (Today) | Star up to three tasks for the day. The rest stay under **Outras tarefas** (Other tasks). Use **+** and **−** beside the glass to log your water intake. |
| **Calendário** (Calendar) | Pick a date to open that day’s planner. Select **Hoje** to return to today. |
| **Tarefas** (Tasks) | Set an optional time and filter by pending, starred, or completed tasks. |
| **Hábitos** (Habits) | Review the week and check off each day separately. Deleting a habit also removes its history. |
| **Notas** (Notes) | Write a dated note and use search to find it later. |

Click the text of a task, habit, or note to edit or delete it. Select **Salvar** (Save) to save form changes. Checkmarks, stars, and water counts save automatically with each click.

## Data and backups

- **Full SQLite backup** — Stop the server and copy `backend/storage/planner.sqlite` to a safe location. To restore a backup, stop the server and put the copy back at the same path.
- **JSON export** — Select **Exportar dados** (Export data) to download a JSON file for reference. Florir does not yet support importing this file.
- **Git** — The database, logs, and `.env` file stay out of version control. The repository includes the planner illustration and a screenshot with sample data.

> [!CAUTION]
> Florir is a single-user local app with no sign-in. Keep the server bound to `127.0.0.1`. Before making the app accessible over the internet, add authentication and review the dependencies. Composer lists Lumen 11 as abandoned.

## Development

The frontend uses **React 19, Vite, and Tailwind CSS**. The API uses **PHP, Lumen 11, and SQLite**.

| File | What it handles |
| --- | --- |
| [main.jsx](frontend/src/main.jsx) | Navigation, tasks, calendar, and forms |
| [Today.jsx](frontend/src/Today.jsx) | Daily habits and water tracking |
| [style.css](frontend/src/style.css) | Typography, colors, and responsive layouts |
| [model.js](frontend/src/model.js) | Local dates, sample entries, and data storage |
| [index.php](backend/public/index.php) | API routes and SQLite access |
| [validate.php](backend/bootstrap/validate.php) | Record validation |

### Edit the frontend

With the API running, open a second terminal in the project root. Use Node.js 22.12 or later.

```bash
cd frontend
npm ci
npm run dev
```

Open the URL that Vite prints in the terminal. When you’re done editing, run the tests and build the app from `frontend/`.

```bash
npm test
npm run build
```

The build updates both `backend/public/build/` and `Florir.html`. Commit both outputs to keep the two versions in sync.

### Test the API

Run `php tests/validacao.php` from the project root. The test uses sample data and never opens your personal database.

The API stores the planner as a versioned JSON document. `GET /api/planner` returns the data and its current version. `PUT /api/planner` validates updates and returns HTTP 422 for invalid data. If another tab has already saved a change, the API returns HTTP 409 to prevent an overwrite. Reload the page before editing again.

---

Florir’s layout takes inspiration from [Plannie](https://github.com/anadecastrob/plannie). See [licencas/](licencas/) for the licenses of the bundled fonts and libraries.
