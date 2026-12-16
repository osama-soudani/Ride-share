/** Extract a human-readable message from Spring ProblemDetail / validation errors / network failures. */
export function apiErrorMessage(error: unknown): string {
  const e: any = error as any;
  const body = e?.error;
  if (typeof body === 'string' && body.trim()) return body;
  const fieldErrors = body?.errors;
  const details = fieldErrors && typeof fieldErrors === 'object'
    ? Object.values(fieldErrors).flatMap((v: any) => (Array.isArray(v) ? v : [v])).join(' · ')
    : body?.violations ? JSON.stringify(body.violations) : '';
  const message = body?.detail || body?.title || body?.message || body?.error;
  if (message) return details ? `${message} — ${details}` : String(message);
  if (e?.status === 0) return 'Serveur injoignable. Vérifiez que les microservices et l’ApiGateway (8086) sont démarrés.';
  if (e?.status === 401) return 'Session expirée ou non authentifié (401).';
  if (e?.status === 403) return 'Accès refusé (403) : rôle Keycloak insuffisant ou un chauffeur ne peut voir que son propre solde.';
  if (e?.status === 404) return 'Ressource introuvable (404).';
  return e?.message ?? 'Erreur de communication avec le serveur.';
}
