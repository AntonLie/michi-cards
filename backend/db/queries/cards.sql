-- name: ListCards :many
SELECT id, front, back, created_at, updated_at
FROM cards
ORDER BY created_at DESC;

-- name: GetCard :one
SELECT id, front, back, created_at, updated_at
FROM cards
WHERE id = $1;

-- name: CreateCard :one
INSERT INTO cards (front, back)
VALUES ($1, $2)
RETURNING id, front, back, created_at, updated_at;

-- name: DeleteCard :exec
DELETE FROM cards
WHERE id = $1;
