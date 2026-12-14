export const environment = {
  production: false,
  api: {
    map: 'http://localhost:8081',
    moderation: 'http://localhost:8082',
    appeal: 'http://localhost:8083',
    admin: 'http://localhost:8084',
  },
  // Firebase web config for phone sign-in (public values from the Firebase console, not secrets).
  // Leave apiKey empty to hide phone sign-in.
  firebase: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    appId: '',
  },
};
