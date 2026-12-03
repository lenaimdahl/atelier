import * as i18next from "i18next";
import { initReactI18next } from "react-i18next";

import enApp from "src/i18n/locales/en/app.en.json";
import enCitizenLab from "src/i18n/locales/en/citizenLab.en.json";
import enContrastLab from "src/i18n/locales/en/contrastLab.en.json";
import enLogoMotion from "src/i18n/locales/en/logoMotion.en.json";
import deApp from "src/i18n/locales/de/app.de.json";
import deCitizenLab from "src/i18n/locales/de/citizenLab.de.json";
import deContrastLab from "src/i18n/locales/de/contrastLab.de.json";
import deLogoMotion from "src/i18n/locales/de/logoMotion.de.json";

export const LANGUAGES = {
  EN: "en",
  DE: "de",
} as const;

const resources = {
  [LANGUAGES.DE]: {
    translation: {
      ...deApp,
      pages: {
        ...deApp.pages,
        citizenLab: deCitizenLab,
        contrastLab: deContrastLab,
        logoMotion: deLogoMotion,
      },
    },
  },
  [LANGUAGES.EN]: {
    translation: {
      ...enApp,
      pages: {
        ...enApp.pages,
        citizenLab: enCitizenLab,
        contrastLab: enContrastLab,
        logoMotion: enLogoMotion,
      },
    },
  },
};

i18next.use(initReactI18next).init({
  fallbackLng: LANGUAGES.EN,
  interpolation: {
    escapeValue: false,
  },
  lng: LANGUAGES.EN,
  resources,
});

export default i18next;
