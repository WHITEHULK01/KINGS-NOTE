import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    resources: {
      en: {
        translation: {
          app_name: 'KINGS NOTE',
          search_placeholder: 'Search notes, links, apps...',
          all_items: 'All Items',
          notes: 'Notes',
          links: 'Links',
          webapps: 'Web Apps',
          categories: 'Categories',
          tags: 'Tags',
          new_item: 'New Item',
          new_note: 'New Note',
          new_link: 'New Link',
          new_webapp: 'New Web App',
          settings: 'Settings',
          dark_mode: 'Dark Mode',
          logout: 'Logout',
          login_with_google: 'Login with Google',
          encryption_passphrase: 'Encryption Passphrase',
          passphrase_info: 'This passphrase is used to encrypt your data. It is never sent to our servers. Do not lose it!',
          set_passphrase: 'Set Passphrase',
          export_data: 'Export Data',
          offline_mode: 'Offline Mode',
          collaborate: 'Collaborate',
          add_collaborator: 'Add Collaborator (Email)',
          custom_fields: 'Custom Fields',
          add_field: 'Add Field',
          title: 'Title',
          content: 'Content',
          save: 'Save',
          cancel: 'Cancel',
          delete: 'Delete',
          no_items: 'No items found.',
          enter_passphrase: 'Please enter your encryption passphrase to access your data.',
        }
      },
      es: {
        translation: {
          app_name: 'KINGS NOTE',
          search_placeholder: 'Buscar notas, enlaces, aplicaciones...',
          all_items: 'Todos los items',
          notes: 'Notas',
          links: 'Enlaces',
          webapps: 'Aplicaciones Web',
          categories: 'Categorías',
          tags: 'Etiquetas',
          new_item: 'Nuevo Item',
          settings: 'Ajustes',
          dark_mode: 'Modo Oscuro',
          logout: 'Cerrar sesión',
          login_with_google: 'Iniciar sesión con Google',
          encryption_passphrase: 'Frase de cifrado',
          set_passphrase: 'Establecer frase',
          export_data: 'Exportar datos',
          save: 'Guardar',
          cancel: 'Cancelar',
          delete: 'Eliminar',
        }
      }
    }
  });

export default i18n;
