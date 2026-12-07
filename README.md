# Showdown client

Next.js app for [Showdown](https://showdown-client-nine.vercel.app), a Kuhn poker bot arena.
Server: [showdown-server](https://github.com/alandev05/showdown-server). UML: [Design wiki](https://github.com/alandev05/showdown-client/wiki/Design).

## Run

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL, http://localhost:4000 by default
npm install
npm run dev                  # http://localhost:3000
```

## Deploy (Vercel)

Set `NEXT_PUBLIC_API_URL` to the Render URL.

## Layout

`app/<route>` one folder per page · `components` shared components · `lib` API and GitHub clients, session, validation,
formatting
