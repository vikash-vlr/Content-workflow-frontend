# Content Publishing Workflow System (FSD-28) - Frontend

This is the **frontend** repository (React + Vite). The REST API is in a separate repository: _add backend repo link_.

## Project overview
Authors write content and submit it for review; editors publish or reject it. Published content is locked: the backend rejects any edit with `403 Published content cannot be modified`, and the UI shows that message. The UI always re-fetches from the API after every action, so what you see is the real database state.

## Tech stack
React 18, Vite, React Router 6, Fetch API, JWT stored in `localStorage`.

## User roles and permissions
| Role | Pages | Can do |
|---|---|---|
| AUTHOR | `/author` | Create drafts, edit own DRAFT/REJECTED content, submit for review, delete, view own status |
| EDITOR | `/editor` | View submitted/reviewed content, publish or reject submitted content |
| Public | `/login`, `/register` | Register and log in |

Routes are protected: an unauthenticated user is sent to `/login`, and a user with the wrong role is redirected to their own dashboard. The backend enforces the same rules on every API.

## Pages
- `/login`, `/register`
- `/author`: content creation, submission, and list of own content with status
- `/editor`: review queue with filters (SUBMITTED, PUBLISHED, REJECTED, ALL), Publish and Reject buttons

## API used
All calls go to `VITE_API_URL` (see backend repository for the full endpoint list): `/auth/register`, `/auth/login`, `/auth/me`, `/content`, `/content/mine`, `/content/:id`, `/content/:id/submit`, `/content/:id/publish`, `/content/:id/reject`.

## Database schema
The database belongs to the backend (MongoDB: `users` and `contents` collections). See the backend repository README.

## Run locally
Prerequisites: Node 18+ and the backend running.

```bash
cp .env.example .env      # Windows cmd: copy .env.example .env
npm install
npm run dev               # http://localhost:5173
```

`.env`:
```
VITE_API_URL=http://localhost:5000/api
```

Build: `npm run build` (output in `dist`).

## Deployment (Vercel / Netlify)
- Build command `npm run build`, output directory `dist`.
- Environment variable `VITE_API_URL=https://<your-backend>/api`.
- `vercel.json` and `public/_redirects` are included so page refreshes work on `/author` and `/editor`.
- After deploying, set the backend's `CLIENT_URL` to this site's URL.

## Live links
- Frontend: '<https://content-workflow-frontend.vercel.app>'
- Backend:'<https://content-workflow-backend-5xso.onrender.com>' 
- Backend repository:'<https://github.com/vikash-vlr/Content-workflow-backend>' 
