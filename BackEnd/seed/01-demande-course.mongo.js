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
        departAdresse: "Tunis Centre — Avenue Habib Bourguiba", departLatitude: 36.8065, departLongitude: 10.1815,
        destinationAdresse: "La Marsa", destinationLatitude: 36.8687, destinationLongitude: 10.3227,
        statut: "TERMINEE",
        dateCreation: ISODate("2025-12-01T08:15:00Z"),
    },
    {
        _id: ObjectId("665f1c2e8b3a4d0012ab34d2"),
        idPassager: PASSAGER_OMAR,
        departAdresse: "Ariana Ville", departLatitude: 36.8625, departLongitude: 10.1956,
        destinationAdresse: "Tunis Centre", destinationLatitude: 36.8065, destinationLongitude: 10.1815,
        statut: "EN_COURS",
        dateCreation: ISODate("2025-12-08T09:40:00Z"),
    },
    {
        _id: ObjectId("665f1c2e8b3a4d0012ab34d3"),
        idPassager: PASSAGER_SARA,
        departAdresse: "La Charguia", departLatitude: 36.8390, departLongitude: 10.1920,
        destinationAdresse: "Carthage", destinationLatitude: 36.8538, destinationLongitude: 10.3422,
        statut: "EN_ATTENTE",
        dateCreation: ISODate("2025-12-10T07:05:00Z"),
    },
    {
        _id: ObjectId("665f1c2e8b3a4d0012ab34d4"),
        idPassager: PASSAGER_OMAR,
        departAdresse: "Ben Arous", departLatitude: 36.7538, departLongitude: 10.2272,
        destinationAdresse: "Tunis Centre", destinationLatitude: 36.8065, destinationLongitude: 10.1815,
        statut: "ASSOCIEE",
        dateCreation: ISODate("2025-12-10T08:20:00Z"),
    },
    {
        _id: ObjectId("665f1c2e8b3a4d0012ab34d5"),
        idPassager: PASSAGER_SARA,
        departAdresse: "Bab Bhar", departLatitude: 36.7980, departLongitude: 10.1610,
        destinationAdresse: "Carthage", destinationLatitude: 36.8538, destinationLongitude: 10.3422,
        statut: "ANNULEE",
        dateCreation: ISODate("2025-12-09T17:30:00Z"),
    },
    {
        _id: ObjectId("665f1c2e8b3a4d0012ab34d6"),
        idPassager: PASSAGER_OMAR,
        departAdresse: "Radès", departLatitude: 36.7538, departLongitude: 10.2272,
        destinationAdresse: "Tunis — Gare centrale", destinationLatitude: 36.8065, destinationLongitude: 10.1815,
        statut: "TERMINEE",
        dateCreation: ISODate("2025-12-05T12:10:00Z"),
    },
    {
        _id: ObjectId("665f1c2e8b3a4d0012ab34d7"),
        idPassager: PASSAGER_SARA,
        departAdresse: "Le Kram", departLatitude: 36.8860, departLongitude: 10.1650,
        destinationAdresse: "Tunis Centre", destinationLatitude: 36.8065, destinationLongitude: 10.1815,
        statut: "EN_ATTENTE",
        dateCreation: ISODate("2025-12-11T06:45:00Z"),
    },
    {
        _id: ObjectId("665f1c2e8b3a4d0012ab34d8"),
        idPassager: PASSAGER_OMAR,
        departAdresse: "Tunis — Place du 14 Janvier", departLatitude: 36.8065, departLongitude: 10.1815,
        destinationAdresse: "Sidi El Béchir", destinationLatitude: 36.7982, destinationLongitude: 10.1860,
        statut: "TERMINEE",
        dateCreation: ISODate("2025-12-02T19:55:00Z"),
    },
]);

print("demandeCourse seed: inserted 8 demandes_course (chauffeurs refs: " + CHAUFFEUR_KARIM + ", " + CHAUFFEUR_YASSINE + ")");
