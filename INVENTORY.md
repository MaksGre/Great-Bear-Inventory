# Approved inventory

Update src/data/inventory.json only after owner approval. Increment revision, set updatedAt (ISO date), preserve stable IDs. Each container has observations in screenshot order: itemId, quantity, massKg (observed total slot mass), optional condition, optional gameDay on container. Replace a container only after confirming screenshot coverage. Git history retains previous revisions. Local draft is independent and can be exported; it is not synchronized or merged automatically.
