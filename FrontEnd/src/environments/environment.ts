export const environment = {
  production: false,
  /** Same-origin API base. In dev, proxy.conf.json forwards /api -> http://localhost:8086 (ApiGateway). */
  apiUrl: '',
  keycloak: {
    enabled: false,  // set to true when Keycloak is running on :8080
    url: 'http://localhost:8080',
    realm: 'rideshare',
    clientId: 'rideshare-frontend',
  },
};
