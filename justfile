firebase_cli := "npx --yes firebase-tools@15.39.0"

# List available commands
help:
    @just --list

# Install locked dependencies
install:
    npm --prefix web ci

# Start the local dashboard and open it in the browser
launch:
    npm --prefix web run launch

# Start the local development server
dev:
    npm --prefix web run dev

alias run := dev
alias web-dev := dev

# Build the local dashboard
build:
    npm --prefix web run build

alias web-build := build

# Serve the local production dashboard and API
start:
    npm --prefix web start

alias web-start := start

# Check TypeScript
typecheck:
    npm --prefix web run typecheck

# Run the selected non-GUI dashboard tests
test:
    npm --prefix web test

alias web-test := test

# Remove generated dashboard output and coverage only
clean:
    rm -rf web/dist web/coverage

# Test and build the Learning reader locally, keeping the catalog outside Hosting
check:
    npm --prefix web run mobile:test
    npm --prefix web run mobile:build

# Sign in to the Firebase CLI if needed
login:
    {{ firebase_cli }} login

# Publish only the dedicated Learning Hosting site after local checks
deploy: check
    project="$(cd web && node --import tsx scripts/mobile-config.ts)" && \
        test -n "$project" && \
        {{ firebase_cli }} deploy --only hosting:kontrol-learning --project "$project"
