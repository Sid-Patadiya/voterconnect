import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import en from './en';
import sp from './sp';

const resources = {
  en,
  sp,
};
i18n.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  resources,
  lng: 'en',
  interpolation: {
    escapeValue: false,
  },
});
export default i18n;
