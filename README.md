# ChronoNote Frontend

ChronoNote Frontend is the React based single page application that provides the user interface for ChronoNote. It communicates with the [ChronoNote Backend](https://github.com/IlyaBashlyaev/ChronoNote-Backend) API and uses Vite as the build and development tool.

## Requirements

- Docker
- Docker Compose
- A local copy of the ChronoNote Backend repository, since the Docker Compose configuration that starts this application lives there

## Local installation with Docker Compose

The frontend does not run on its own. It is started together with the backend through the Docker Compose configuration located in the ChronoNote Backend repository.

1. Clone this repository and the ChronoNote Backend repository, ideally as sibling directories.

2. In the ChronoNote Backend repository, copy the example environment file, if this has not been done already.

   ```
   cp .env.example .env
   ```

3. In that same `.env` file, set the `CHRONONOTE_FRONTEND_PATH` variable to the absolute path of this repository on your machine.

4. From the ChronoNote Backend repository, build and start the containers.

   ```
   docker compose up -d --build
   ```

5. Install the frontend dependencies inside the frontend container.

   ```
   docker compose exec frontend npm install
   ```

Once the containers are running, the frontend is served through the Vite development server on the port configured in `docker-compose.yml`, and is also reachable through the Nginx webserver container together with the backend API.
