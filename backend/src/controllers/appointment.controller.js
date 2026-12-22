const Appointment = require("../models/appointment.model");
const Service = require("../models/service.model");
const { SLOTS, checkSlot } = require("../utils/slots");
const wrap = require("../utils/wrap");

const CONFLICT = { message: "Ce créneau est déjà réservé, choisissez une autre heure" };

exports.list = wrap(async (req, res) => {
  const filter = ["upcoming", "history"].includes(req.query.filter) ? req.query.filter : "all";
  res.json(await Appointment.listByUser(req.user.id, filter));
});

exports.getOne = wrap(async (req, res) => {
  const a = await Appointment.findOwn(req.params.id, req.user.id);
  if (!a) return res.status(404).json({ message: "Rendez-vous introuvable" });
  res.json(a);
});

// Créneaux libres pour une date : GET /api/appointments/slots?date=2026-12-01
exports.slots = wrap(async (req, res) => {
  const date = req.query.date;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return res.status(400).json({ message: "Date invalide (AAAA-MM-JJ)" });
  const taken = await Appointment.takenSlots(date);
  res.json({ date, slots: SLOTS.map((heure) => ({ heure, disponible: !taken.includes(heure) })) });
});

exports.create = wrap(async (req, res) => {
  const { service_id, date_rdv, heure_rdv, notes } = req.body || {};
  const problem = checkSlot(date_rdv, heure_rdv);
  if (problem) return res.status(400).json({ message: problem });
  if (!(await Service.findById(service_id))) return res.status(400).json({ message: "Service inconnu" });

  try {
    const a = await Appointment.create({
      userId: req.user.id, serviceId: service_id, date: date_rdv, heure: heure_rdv, notes,
    });
    res.status(201).json(a);
  } catch (e) {
    if (e.code === "23505") return res.status(409).json(CONFLICT); // index unique : créneau déjà pris
    throw e;
  }
});

exports.update = wrap(async (req, res) => {
  const current = await Appointment.findOwn(req.params.id, req.user.id);
  if (!current) return res.status(404).json({ message: "Rendez-vous introuvable" });
  if (current.statut !== "prevu") return res.status(400).json({ message: "Ce rendez-vous ne peut plus être modifié" });

  const b = req.body || {};
  const next = {
    serviceId: b.service_id ?? current.service_id,
    date: b.date_rdv ?? current.date_rdv,
    heure: b.heure_rdv ?? current.heure_rdv,
    notes: b.notes ?? current.notes,
  };
  const problem = checkSlot(next.date, next.heure);
  if (problem) return res.status(400).json({ message: problem });
  if (!(await Service.findById(next.serviceId))) return res.status(400).json({ message: "Service inconnu" });

  try {
    res.json(await Appointment.update(req.params.id, req.user.id, next));
  } catch (e) {
    if (e.code === "23505") return res.status(409).json(CONFLICT);
    throw e;
  }
});

// "Supprimer" = annuler : la ligne reste en base et apparaît dans l'historique
exports.cancel = wrap(async (req, res) => {
  const current = await Appointment.findOwn(req.params.id, req.user.id);
  if (!current) return res.status(404).json({ message: "Rendez-vous introuvable" });
  if (current.statut !== "prevu") return res.status(400).json({ message: "Ce rendez-vous ne peut plus être annulé" });
  res.json(await Appointment.cancel(req.params.id, req.user.id));
});
