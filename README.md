# Application mobile de gestion de rendez-vous

Projet conforme au canevas **« Conception et déploiement d'une application mobile de gestion
de rendez-vous avec React Native CLI et API REST Node.js/Express »**
(Enseignant : M. Ahamadi Nasry — EC2LT).

```
C:\dev\
├── backend\     API REST Node.js / Express / PostgreSQL
└── mobile\      Application React Native CLI (TypeScript)
```

---

## 1. Prérequis

| Logiciel | Version vérifiée |
|---|---|
| Node.js | 22.23.5 |
| PostgreSQL | 18.7 (service `postgresql-x64-18`, port 5432) |
| Java JDK | 17 |
| Android SDK | présent, 2 AVD (`Pixel_8_API_36`, `Medium_Phone_API_36`) |
| Yarn | 3.6.4 (embarqué dans `mobile/`) |

Identifiants PostgreSQL : utilisateur `postgres`, mot de passe `present`.

---

## 2. Démarrer le backend

```powershell
cd C:\dev\backend
npm run db:init     # crée les tables + 5 services (à faire une seule fois)
npm run dev         # API sur http://localhost:3000
```

Vérification : `http://localhost:3000/api/health` → `{"ok":true}`

Fichier `.env` :

```env
PORT=3000
DATABASE_URL=postgres://postgres:present@localhost:5432/rdv_db
DB_SSL=false
JWT_SECRET=...
JWT_EXPIRES=7d
```

---

## 3. Démarrer l'application mobile

```powershell
cd C:\dev\mobile
npx react-native start          # Metro (terminal 1)
npx react-native run-android    # compilation + installation (terminal 2)
```

L'application détecte automatiquement l'adresse du backend en testant
`http://<IP LAN>:3000` puis `http://10.0.2.2:3000` (émulateur Android).
L'IP LAN courante est dans `src/config/api.ts` (`LAN_HOST`) — à mettre à jour si
l'adresse de la machine change.

---

## 4. API REST

| Méthode | Route | Protégée | Description |
|---|---|---|---|
| POST | `/api/auth/register` | non | Inscription |
| POST | `/api/auth/login` | non | Connexion → JWT |
| GET | `/api/users/me` | oui | Profil courant |
| PUT | `/api/users/me` | oui | Modifier nom / téléphone |
| POST | `/api/users/me/photo` | oui | Photo de profil (champ `photo`) |
| GET | `/api/services` | oui | Liste des services |
| GET | `/api/appointments?filter=upcoming\|history\|all` | oui | Mes rendez-vous |
| GET | `/api/appointments/slots?date=AAAA-MM-JJ` | oui | Créneaux d'une date |
| POST | `/api/appointments` | oui | Prendre rendez-vous |
| PUT | `/api/appointments/:id` | oui | Modifier |
| DELETE | `/api/appointments/:id` | oui | Annuler (statut, pas de suppression) |

- Statuts : `prevu`, `annule`, `termine` (calculé automatiquement si l'heure est passée)
- Créneaux : 09:00 → 16:30 toutes les 30 min, heure de Dakar
- Un seul rendez-vous **actif** par créneau → HTTP `409` en cas de doublon
- Mots de passe hashés avec **bcryptjs**, jetons signés avec **JWT**

Collection Postman : `backend/RDV-API.postman_collection.json` (15 requêtes).

---

## 5. Fonctionnalités mobile

- Inscription / connexion / déconnexion (JWT stocké en `AsyncStorage`)
- Prise de rendez-vous : service → date (14 jours) → horaire → précision
- Consultation : onglets *À venir* / *Historique* / *Tout*
- Modification et annulation d'un rendez-vous
- Profil : nom, téléphone, photo de profil
- Sécurité : hash bcrypt, token JWT, middleware d'authentification

---

## 6. Avancement

| Phase | État |
|---|---|
| 1. Installation de l'environnement | ✅ |
| 2. Création du backend Express | ✅ |
| 3. API REST + authentification JWT | ✅ testée |
| 4. Développement des écrans mobile | ✅ |
| 5. Gestion de session (stockage du token) | ✅ |
| 6. Tests (Postman, émulateur, téléphone) | 🔄 en cours |
| 7. Personnalisation UI/UX | ⬜ |
| 8. Génération de l'APK | ⬜ |

---

## 7. Points d'attention

- **HTTP non chiffré** : le backend sert du HTTP. Pour l'APK de release (Phase 8),
  `android:usesCleartextTraffic` devra être forcé à `true`, sinon Android bloquera
  les appels réseau.
- **Rappels** : le canevas mentionne « recevoir des rappels ». Ce rôle revient aux
  *notifications locales* côté React Native — à ajouter en Phase 7/8.
- **Base `mobile`** : vestige d'une première version, inutilisée. Le projet utilise `rdv_db`.
