// =====================================================================
// Seed dummy data — demandeCourse service (MongoDB, database "demandeCourse",
// collection "demandes_course").
// Run: mongosh "mongodb://localhost:27017/demandeCourse" BackEnd/seed/01-demande-course.mongo.js
// Idempotent: the demo documents (fixed _ids) are deleted then re-inserted.
// The fixed user/course ids below are shared with 02-rating.mongo.js and
// 04-sos.postgres.sql so the front-end filters line up across services.
// =====================================================================

const dbDemande = db.getSiblingDB("demandeCourse");

// Canonical demo user ids (Mongo ObjectIds, 24 hex)
const PASSAGER_SARA = "665f1c2e8b3a4d0012ab34c1";
const PASSAGER_OMAR = "665f1c2e8b3a4d0012ab34c2";
const CHAUFFEUR_KARIM = "665f1c2e8b3a4d0012ab34c3";
const CHAUFFEUR_YASSINE = "665f1c2e8b3a4d0012ab34c4";

const demoCourseIds = [
  "665f1c2e8b3a4d0012ab34d1", "665f1c2e8b3a4d0012ab34d2", "665f1c2e8b3a4d0012ab34d3",
  "665f1c2e8b3a4d0012ab34d4", "665f1c2e8b3a4d0012ab34d5", "665f1c2e8b3a4d0012ab34d6",
  "665f1c2e8b3a4d0012ab34d7", "665f1c2e8b3a4d0012ab34d8",
].map((id) => ObjectId(id));

// Only remove the demo rows (safe to re-run)
dbDemande.demandes_course.deleteMany({ _id: { $in: demoCourseIds } });

dbDemande.demandes_course.insertMany([
  {
    _id: ObjectId("665f1c2e8b3a4d0012ab34d1"),
    idPassager: PASSAGER_SARA,
    depart: { latitude: 36.8065, longitude: 10.1815, adresse: "Tunis Centre — Avenue Habib Bourguiba" },
    destination: { latitude: 36.8687, longitude: 10.3227, adresse: "La Marsa" },
    prixPropose: NumberDecimal("18.50"),
    statut: "TERMINEE",
    dateCreation: ISODate("2025-12-01T08:15:00Z"),
  },
  {
    _id: ObjectId("665f1c2e8b3a4d0012ab34d2"),
    idPassager: PASSAGER_OMAR,
    depart: { latitude: 36.8625, longitude: 10.1956, adresse: "Ariana Ville" },
    destination: { latitude: 36.8065, longitude: 10.1815, adresse: "Tunis Centre" },
    prixPropose: NumberDecimal("12.00"),
    statut: "EN_COURS",
    dateCreation: ISODate("2025-12-08T09:40:00Z"),
  },
  {
    _id: ObjectId("665f1c2e8b3a4d0012ab34d3"),
    idPassager: PASSAGER_SARA,
    depart: { latitude: 36.8390, longitude: 10.1920, adresse: "La Charguia" },
    destination: { latitude: 36.8538, longitude: 10.3422, adresse: "Carthage" },
    prixPropose: NumberDecimal("15.75"),
    statut: "EN_ATTENTE",
    dateCreation: ISODate("2025-12-10T07:05:00Z"),
  },
  {
    _id: ObjectId("665f1c2e8b3a4d0012ab34d4"),
    idPassager: PASSAGER_OMAR,
    depart: { latitude: 36.7538, longitude: 10.2272, adresse: "Ben Arous" },
    destination: { latitude: 36.8065, longitude: 10.1815, adresse: "Tunis Centre" },
    prixPropose: NumberDecimal("9.50"),
    statut: "ASSOCIEE",
    dateCreation: ISODate("2025-12-10T08:20:00Z"),
  },
  {
    _id: ObjectId("665f1c2e8b3a4d0012ab34d5"),
    idPassager: PASSAGER_SARA,
    depart: { latitude: 36.7980, longitude: 10.1610, adresse: "Bab Bhar" },
    destination: { latitude: 36.8538, longitude: 10.3422, adresse: "Carthage" },
    prixPropose: NumberDecimal("14.00"),
    statut: "ANNULEE",
    dateCreation: ISODate("2025-12-09T17:30:00Z"),
  },
  {
    _id: ObjectId("665f1c2e8b3a4d0012ab34d6"),
    idPassager: PASSAGER_OMAR,
    depart: { latitude: 36.7538, longitude: 10.2272, adresse: "Radès" },
    destination: { latitude: 36.8065, longitude: 10.1815, adresse: "Tunis — Gare centrale" },
    prixPropose: NumberDecimal("11.25"),
    statut: "TERMINEE",
    dateCreation: ISODate("2025-12-05T12:10:00Z"),
  },
  {
    _id: ObjectId("665f1c2e8b3a4d0012ab34d7"),
    idPassager: PASSAGER_SARA,
    depart: { latitude: 36.8860, longitude: 10.1650, adresse: "Le Kram" },
    destination: { latitude: 36.8065, longitude: 10.1815, adresse: "Tunis Centre" },
    prixPropose: NumberDecimal("13.00"),
    statut: "EN_ATTENTE",
    dateCreation: ISODate("2025-12-11T06:45:00Z"),
  },
  {
    _id: ObjectId("665f1c2e8b3a4d0012ab34d8"),
    idPassager: PASSAGER_OMAR,
    depart: { latitude: 36.8065, longitude: 10.1815, adresse: "Tunis — Place du 14 Janvier" },
    destination: { latitude: 36.7982, longitude: 10.1860, adresse: "Sidi El Béchir" },
    prixPropose: NumberDecimal("22.00"),
    statut: "TERMINEE",
    dateCreation: ISODate("2025-12-02T19:55:00Z"),
  },
]);

print("demandeCourse seed: inserted 8 demandes_course (chauffeurs refs: " + CHAUFFEUR_KARIM + ", " + CHAUFFEUR_YASSINE + ")");
