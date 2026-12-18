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
