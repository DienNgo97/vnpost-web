// Production settings. Values here are public URLs, never secrets.
export const environment = {
  production: true,
  api: {
    map: '/map-api',
    moderation: '/moderation-api',
    appeal: '/appeal-api',
    admin: '/admin-api',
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
