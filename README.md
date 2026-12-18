# API Forge — Browser REST API Tester

A lightweight, Postman-inspired REST API testing client that runs directly in your browser with zero backend or build setup.

## Features

- **Full HTTP Method Support**: Send `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` requests via Fetch API.
- **Query Params & Headers Builders**: Add dynamic key-value pairs for URL parameters and request headers.
- **JSON Body Editor**: Built-in JSON formatter (`Prettify`) with validation feedback.
- **Response Inspector**: Displays HTTP status code, latency (`ms`), payload size, syntax-highlighted JSON, and response headers.
- **Quick Sample Presets**: Pre-loaded public CORS-enabled endpoints (JSONPlaceholder, GitHub REST API) for instant testing.
- **Persistent History**: Saves recent requests in `localStorage` so you can replay them with one click.

## Project Structure

```text
api-forge-client/
├── index.html
├── styles.css
├── app.js
├── README.md
├── LICENSE
└── .gitignore
```

## Note on CORS

Because requests run from the browser, target APIs must allow Cross-Origin Resource Sharing (`CORS`). Public APIs like GitHub REST API and JSONPlaceholder work out of the box.

## Deploy to GitHub Pages

1. Push this directory to a GitHub repository.
2. Enable **Settings -> Pages -> Deploy from a branch (`main` / `(root)`)**.

## License

Licensed under the [MIT License](LICENSE).
