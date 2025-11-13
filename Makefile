.PHONY: update-dps build-dps update-and-build-dps

SUBMODULE_PATH = services/dps-backend/externals/osrs-dps-calc
NVM_DIR := $(HOME)/.nvm

update-dps:
	@echo "🔄 Updating Weirdgloop DPS submodule..."
	@cd $(SUBMODULE_PATH) && \
	git fetch origin && \
	git checkout main && \
	git pull origin main
	@if git diff --quiet -- $(SUBMODULE_PATH); then \
		echo "✓ No changes to commit (submodule is up-to-date)."; \
	else \
		git add $(SUBMODULE_PATH); \
		git commit -m "Update submodule osrs-dps-calc"; \
		echo "✅ Submodule updated and commit created."; \
	fi

build-dps:
	@echo "🔨 Building Weirdgloop DPS project..."
	cd $(SUBMODULE_PATH) && \
	bash -c '\
	  export NVM_DIR="$(NVM_DIR)"; \
	  [ -s "$$NVM_DIR/nvm.sh" ] && \. "$$NVM_DIR/nvm.sh"; \
	  nvm install; \
	  nvm use; \
	  corepack enable; \
	  yarn workspaces focus --all \
	'
	@echo "✅ Weirdgloop DPS project dependencies installed"

update-and-build-dps: update-dps build-dps
	@echo "🚀 Weirdgloop DPS submodule updated and built successfully!"
