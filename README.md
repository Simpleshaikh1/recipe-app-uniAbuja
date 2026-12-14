# Recipe App API

A REST API for sharing recipes. Users register, verify their email, log in, and manage their own recipes with images.

Built with Node.js, Express, MongoDB (Mongoose), Cloudinary for images and Mailgun for email.

## Getting started

You need:

- Node.js 18 or later
- A MongoDB **replica set**. Registration uses a transaction, which a standalone server rejects. MongoDB Atlas clusters work as they are.
- Cloudinary and Mailgun accounts

```bash
git clone https://github.com/Simpleshaikh1/recipe-app-uniAbuja.git
cd recipe-app-uniAbuja
npm install
```

Create a `.env` file in the project root, then start the server:

```bash
npm start
```

`npm start` runs the app with nodemon, so it restarts when you change a file.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `MONGO_URL` | MongoDB connection string |
| `JWT_SECRET` | Signs the tokens and cookies. Use a long random value. |
| `PORT` | Server port. Defaults to `5000`. |
| `NODE_ENV` | Set to `production` to send cookies over HTTPS only |
| `CLIENT_URL` | Frontend address, without a trailing slash. Reset emails link to `CLIENT_URL/user/reset-password?token=...&email=...`. If unset, the email contains the token instead of a link. |
| `MAILGUN_API_KEY`, `MAILGUN_DOMAIN` | Mailgun credentials |
| `EMAIL_SENDER_NAME`, `EMAIL_SENDER_ADDRESS` | Sender shown on emails |
| `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials |

Never commit `.env`.

## Authentication

Login sets two signed, HTTP-only cookies: `accessToken` (1 day) and `refreshToken` (30 days). Protected routes read these cookies, so clients must send them with each request. When the access cookie expires, the refresh cookie renews the session automatically.

The first account registered becomes an `admin`. Every later account is a `user`.

## API

All paths start with `/api/v1`. Each IP address is limited to 60 requests per 15 minutes.

### Auth: `/auth`

| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| POST | `/register` | `email`, `password` | Emails a 6-digit code. Passwords need at least 6 characters. |
| POST | `/verify-email` | `email`, `token` | `token` is the emailed code, sent as a string. It expires after 10 minutes or 5 attempts. |
| POST | `/resend-verification` | `email` | Emails a new code |
| POST | `/login` | `email`, `password` | Requires a verified email |
| DELETE | `/logout` | | Requires login |
| POST | `/forgot-password` | `email` | Emails a reset token that lasts 10 minutes |
| POST | `/reset-password` | `email`, `token`, `password` | Sets the new password and logs out every existing session. A wrong or expired token returns 400. |

### Users: `/users`

All routes require login.

| Method | Path | Body | Access |
| --- | --- | --- | --- |
| GET | `/` | | Admin |
| GET | `/showMe` | | Any user |
| GET | `/:id` | | That user or an admin |
| PATCH | `/updateUser` | `email`, `name`, and optional profile fields | Own profile |
| PATCH | `/updateUserPassword` | `oldPassword`, `newPassword` | Own account |
| POST | `/uploads` | Multipart form with an `image` file | Any user. Returns the image URL. |

Optional profile fields: `phone`, `address`, `location`, `gender`, `birthday`, `skills`, `tools`, `profilePicture`, `aboutMe`. Send all of them on each update, because omitted fields are cleared.

### Recipes: `/recipes`

All routes require login.

| Method | Path | Access |
| --- | --- | --- |
| POST | `/post-recipe` | Any user |
| GET | `/get-recipe?page=1&limit=10` | `user` role |
| GET | `/get-recipes-by-user?page=1&limit=10` | `user` role. Returns your own recipes. |
| GET | `/get-a-recipe/:recipeName` | Any user. Searches titles. |
| PATCH | `/update-recipe/:recipeId` | `user` role, recipe owner only |
| DELETE | `/delete-recipe/:recipeId` | `user` role, recipe owner only |

Recipe fields:

| Field | Required | Notes |
| --- | --- | --- |
| `title`, `description`, `estimatedTime`, `ingredients` | Yes | Text |
| `category` | Yes | `main meal`, `appetizer` or `dessert` |
| `recipeImage` | No | On create, send an image file as multipart form data. On update, send an image URL. |

### Example

```bash
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"your-password"}' \
  http://localhost:5000/api/v1/auth/login

curl -b cookies.txt -H "Content-Type: application/json" \
  -d '{"title":"Jollof rice","description":"Party style","estimatedTime":"1 hour","ingredients":"Rice, tomatoes, peppers","category":"main meal"}' \
  http://localhost:5000/api/v1/recipes/post-recipe
```

## Project structure

```
app.js         Entry point: middleware, routes, database connection
controllers/   Request handlers
routes/        Route definitions
models/        Mongoose schemas
middleware/    Authentication, error and 404 handling
errors/        Error classes with HTTP status codes
utils/         Tokens, cookies, permissions, email, image uploads
```
