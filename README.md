# DeshiCart server

The product API for [DeshiCart](https://github.com/0xzahed/deshicart).

## Getting started

```bash
git clone https://github.com/0xzahed/deshicart-server.git
cd deshicart-server
npm install
npm start
```

## Settings

Create a `.env` file:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `PORT` | Server port |

## Routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/products` | List products |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/products` | Add a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |
| GET | `/api/health` | Health check |

## Built with

Node.js, Express 5 and MongoDB.
