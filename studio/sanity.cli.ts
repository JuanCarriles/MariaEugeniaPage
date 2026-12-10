import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // Dirección del Studio publicado: https://<studioHost>.sanity.studio
  studioHost: process.env.SANITY_STUDIO_HOST || 'dramoyanomariaeugenia',
  // appId: identifica al Studio ya publicado, así "sanity deploy" no vuelve a preguntar
  deployment: { appId: 'xhhb1lpukrpmv1aoms54viin', autoUpdates: true },
});
