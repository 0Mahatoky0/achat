# Backend

Ce projet utilise Spring Boot, Java 21, Maven et PostgreSQL.

## Prérequis

- Java 21
- Docker avec Docker Compose

Le Maven Wrapper (`mvnw`) est fourni : il n'est pas nécessaire d'installer Maven séparément.

## Installation et démarrage

Depuis la racine du dépôt :

```bash
cd bakend
```

1. Démarrer PostgreSQL avec Docker Compose :

   ```bash
   docker compose up -d
   ```

   Le service crée la base `app_dev` avec les identifiants configurés dans `docker-compose.yml`. Vérifier son état avec :

   ```bash
   docker compose ps
   ```

2. Démarrer le serveur backend :

   ```bash
   ./mvnw spring-boot:run
   ```

   Sous Windows, utiliser `mvnw.cmd spring-boot:run`.

Le serveur Spring Boot est disponible à l'adresse <http://localhost:8080>. Flyway applique automatiquement les migrations présentes au démarrage.

## Arrêter les services

- Arrêter le serveur avec `Ctrl+C` dans son terminal.
- Arrêter PostgreSQL tout en conservant les données :

  ```bash
  docker compose down
  ```

- Pour supprimer également les données persistées de la base :

  ```bash
  docker compose down -v
  ```

  Cette dernière commande supprime le volume PostgreSQL et les données qu'il contient.
