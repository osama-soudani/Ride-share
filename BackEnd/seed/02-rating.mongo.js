// =====================================================================
// Seed dummy data — ratingService (MongoDB, database "rating_db",
// collections "evaluations" and "signalements").
// Run: mongosh "mongodb://localhost:27017/rating_db" BackEnd/seed/02-rating.mongo.js
// Idempotent: demo documents (fixed _ids) are deleted then re-inserted.
// idAuteur / idCible / idCourseRef are stored as ObjectId (the JPA/Mongo
// mapping uses @Field(targetType = OBJECT_ID)) and reuse the canonical ids
// from 01-demande-course.mongo.js.
// =====================================================================

const dbRating = db.getSiblingDB("rating_db");

const PASSAGER_SARA = "665f1c2e8b3a4d0012ab34c1";
const PASSAGER_OMAR = "665f1c2e8b3a4d0012ab34c2";
const CHAUFFEUR_KARIM = "665f1c2e8b3a4d0012ab34c3";
const CHAUFFEUR_YASSINE = "665f1c2e8b3a4d0012ab34c4";
const CHAUFFEUR_NOUR = "665f1c2e8b3a4d0012ab34c5";
const COURSE1 = "665f1c2e8b3a4d0012ab34d1";
const COURSE2 = "665f1c2e8b3a4d0012ab34d2";
const COURSE6 = "665f1c2e8b3a4d0012ab34d6";
const COURSE8 = "665f1c2e8b3a4d0012ab34d8";

// --- Evaluations (unique index on auteur+cible+course) ---
const evalIds = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ObjectId("665f1c2e8b3a4d0012ab34ee0" + n));
dbRating.evaluations.deleteMany({ _id: { $in: evalIds } });

dbRating.evaluations.insertMany([
  { _id: evalIds[0], idAuteur: ObjectId(PASSAGER_SARA), idCible: ObjectId(CHAUFFEUR_KARIM), idCourseRef: ObjectId(COURSE1), note: 5, commentaire: "Conduite douce, ponctuel et très courtois. Je recommande !", date: ISODate("2025-12-01T09:05:00Z") },
  { _id: evalIds[1], idAuteur: ObjectId(PASSAGER_OMAR), idCible: ObjectId(CHAUFFEUR_YASSINE), idCourseRef: ObjectId(COURSE2), note: 4, commentaire: "Trajet rapide malgré la circulation, climatisation au top.", date: ISODate("2025-12-08T10:20:00Z") },
  { _id: evalIds[2], idAuteur: ObjectId(PASSAGER_OMAR), idCible: ObjectId(CHAUFFEUR_KARIM), idCourseRef: ObjectId(COURSE6), note: 5, commentaire: "Chauffeur expérimenté, aide pour les bagages appréciée.", date: ISODate("2025-12-05T13:00:00Z") },
  { _id: evalIds[3], idAuteur: ObjectId(PASSAGER_SARA), idCible: ObjectId(CHAUFFEUR_NOUR), idCourseRef: ObjectId(COURSE8), note: 3, commentaire: "Arrivée avec 10 minutes de retard, trajet correct sinon.", date: ISODate("2025-12-02T20:40:00Z") },
  { _id: evalIds[4], idAuteur: ObjectId(CHAUFFEUR_KARIM), idCible: ObjectId(PASSAGER_SARA), idCourseRef: ObjectId(COURSE1), note: 5, commentaire: "Passagère ponctuelle et respectueuse, paiement immédiat.", date: ISODate("2025-12-01T09:10:00Z") },
  { _id: evalIds[5], idAuteur: ObjectId(CHAUFFEUR_YASSINE), idCible: ObjectId(PASSAGER_OMAR), idCourseRef: ObjectId(COURSE2), note: 4, commentaire: "Bon passager, adresse de destination un peu difficile à trouver.", date: ISODate("2025-12-08T10:25:00Z") },
  { _id: evalIds[6], idAuteur: ObjectId(PASSAGER_SARA), idCible: ObjectId(CHAUFFEUR_YASSINE), idCourseRef: ObjectId(COURSE6), note: 2, commentaire: "Musique trop forte et détour inutile, prix final plus élevé que prévu.", date: ISODate("2025-12-05T13:05:00Z") },
  { _id: evalIds[7], idAuteur: ObjectId(CHAUFFEUR_NOUR), idCible: ObjectId(PASSAGER_SARA), idCourseRef: ObjectId(COURSE8), note: 5, commentaire: "Très agréable, nous avons récupéré un colis oublié sans problème.", date: ISODate("2025-12-02T20:45:00Z") },
]);

// --- Signalements ---
const sigIds = [1, 2, 3, 4].map((n) => ObjectId("665f1c2e8b3a4d0012ab34ff0" + n));
dbRating.signalements.deleteMany({ _id: { $in: sigIds } });

dbRating.signalements.insertMany([
  { _id: sigIds[0], idAuteur: ObjectId(PASSAGER_SARA), idCible: ObjectId(CHAUFFEUR_YASSINE), motif: "Le chauffeur a demandé un supplément de prix après coup, sans justification.", statut: "OUVERT", dateCreation: ISODate("2025-12-05T14:00:00Z") },
  { _id: sigIds[1], idAuteur: ObjectId(PASSAGER_OMAR), idCible: ObjectId(CHAUFFEUR_NOUR), motif: "Retard de plus de 20 minutes sans prévenir, course presque manquée.", statut: "TRAITE", dateCreation: ISODate("2025-12-03T08:30:00Z") },
  { _id: sigIds[2], idAuteur: ObjectId(CHAUFFEUR_KARIM), idCible: ObjectId(PASSAGER_OMAR), motif: "Le passager a refusé de payer le montant convenu à l'arrivée.", statut: "OUVERT", dateCreation: ISODate("2025-12-09T18:15:00Z") },
  { _id: sigIds[3], idAuteur: ObjectId(PASSAGER_SARA), idCible: ObjectId(CHAUFFEUR_KARIM), motif: "Signalement pour vérifier le profil — comportement irréprochable sur la course.", statut: "TRAITE", dateCreation: ISODate("2025-12-01T10:00:00Z") },
]);

print("rating seed: inserted 8 evaluations + 4 signalements");
