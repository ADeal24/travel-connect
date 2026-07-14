# Travel Connect

Application mobile pour voyageurs — connectez-vous avec les personnes présentes dans la même ville.

## Fonctionnalités

- **Sélection de ville** — recherche ou détection GPS
- **Chat local** — discussion en temps réel avec les voyageurs de votre ville
- **Carte** — affichage optionnel sur la carte (position floutée)
- **Événements** — créer et rejoindre des rencontres locales

## Prérequis

- Node.js 20+
- Compte [Supabase](https://supabase.com) (gratuit)
- [Expo Go](https://expo.dev/go) sur votre téléphone

## Installation

```bash
cd travel-connect
npm install
cp .env.example .env
```

Renseignez `.env` avec vos clés Supabase :

```
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

## Configuration Supabase

1. Créez un projet sur [supabase.com](https://supabase.com)
2. Ouvrez **SQL Editor** et exécutez le contenu de `supabase/migrations/001_initial_schema.sql`
3. Dans **Authentication > Providers**, activez Email (désactivez la confirmation email en dev si besoin)
4. Dans **Project Settings > API**, copiez l'URL et la clé `anon`

## Lancement

```bash
npm start
```

Scannez le QR code avec Expo Go (Android) ou l'app Appareil photo (iOS).

## Structure

```
app/
  (auth)/          # Connexion / inscription
  (tabs)/          # Chat, Carte, Événements, Profil
  city-select.tsx  # Choix de ville
components/        # UI réutilisable
hooks/             # Auth, messages, événements, carte
lib/               # Supabase, Nominatim, types
supabase/          # Migration SQL
```

## Stack

- Expo (React Native) + Expo Router
- Supabase (Auth, PostgreSQL, Realtime)
- react-native-maps + expo-location
- OpenStreetMap Nominatim (recherche villes)
