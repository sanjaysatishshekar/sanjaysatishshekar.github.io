# Static Next.js portfolio (output: 'export'). Run `just` to list recipes.

set shell := ["bash", "-euo", "pipefail", "-c"]

port := "3000"
preview_port := "8080"

# List available recipes
default:
    @just --list

# Install dependencies from the lockfile
install:
    npm ci

# Install dependencies from package.json (updates the lockfile)
update:
    npm install

# Start the dev server
dev:
    npm run dev -- -p {{port}}

# Lint with ESLint
lint:
    npm run lint

# Type-check without emitting files
typecheck:
    npx tsc --noEmit

# Lint and type-check
check: lint typecheck

# Build the static site into out/
build:
    npm run build
    touch out/.nojekyll

# Lint, type-check, and build (what CI does)
verify: check build

# Build and serve out/ locally for a production check
preview: build
    @echo "Serving out/ at http://localhost:{{preview_port}} (Ctrl-C to stop)"
    npx --yes serve out -l {{preview_port}}

# Remove build artifacts and Next.js cache
clean:
    rm -rf .next out

# Nuke node_modules and reinstall from the lockfile
fresh: clean
    rm -rf node_modules
    npm ci
