package handler

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"

	"github.com/AntonLie/michi-cards/backend/internal/db"
)

type createCardRequest struct {
	Front string `json:"front"`
	Back  string `json:"back"`
}

func (h *Handler) ListCards(w http.ResponseWriter, r *http.Request) {
	cards, err := h.queries.ListCards(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to list cards")
		return
	}
	writeJSON(w, http.StatusOK, cards)
}

func (h *Handler) CreateCard(w http.ResponseWriter, r *http.Request) {
	var req createCardRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}
	if req.Front == "" || req.Back == "" {
		writeError(w, http.StatusBadRequest, "front and back are required")
		return
	}

	card, err := h.queries.CreateCard(r.Context(), db.CreateCardParams{
		Front: req.Front,
		Back:  req.Back,
	})
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create card")
		return
	}
	writeJSON(w, http.StatusCreated, card)
}

func (h *Handler) DeleteCard(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid card id")
		return
	}

	if err := h.queries.DeleteCard(r.Context(), id); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to delete card")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
