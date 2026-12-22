# Backend – API de rendez-vous (Node.js / Express / PostgreSQL)

## Installation (Windows)
1. Créer la base : ouvrir pgAdmin, clic droit sur *Databases* > *Create* > *Database* > nom `rdv_db`.
2. Dans ce dossier :
   ```
   npm install express pg cors dotenv jsonwebtoken bcryptjs multer
   copy .env.example .env
   ```
   Ouvrir `.env` et remplacer `MOTDEPASSE` et `JWT_SECRET`.
3. Créer les tables et les services : `npm run db:init`
4. Lancer : `npm run dev` puis ouvrir http://localhost:3000/api/health

## Endpoints
| Méthode | Route | Protégée |
|---|---|---|
| POST | /api/auth/register | non |
| POST | /api/auth/login | non |
| GET / PUT | /api/users/me | oui |
| POST | /api/users/me/photo (champ `photo`) | oui |
| GET | /api/services | oui |
| GET | /api/appointments?filter=upcoming\|history | oui |
| GET | /api/appointments/slots?date=AAAA-MM-JJ | oui |
| POST | /api/appointments | oui |
| GET / PUT / DELETE | /api/appointments/:id (DELETE = annuler) | oui |

Statuts : `prevu`, `annule`, `termine` (un rendez-vous prévu dont l'heure est passée est renvoyé comme `termine`).
Créneaux : 09:00 à 16:30 toutes les 30 min, heure de Dakar. Un seul rendez-vous par créneau.
Les mots de passe sont hashés avec bcryptjs (version JavaScript de bcrypt, sans compilation sous Windows).
