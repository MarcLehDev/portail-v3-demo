/** What each setting is for, by the id of its menu link; a setting without a sentence shows only its link. */
export const SETTING_DESCRIPTIONS: Readonly<Record<string, string>> = {
  'profil-comptes': 'Ajouter ou retirer les comptes affichés dans le widget E-Mails et dans la page E-Mails.',
  'profil-agendas': 'Connecter les comptes professionnel et personnel pour consulter leurs agendas sur l’accueil.',
  'profil-connexions': 'Clés OpenRouter chiffrées et solde lu en lecture seule, pour les propositions de réponse et le laboratoire.',
  'profil-categories': 'Libellés, descriptions et ordre des catégories : l’ordre est celui des groupes du widget E-Mails, la description guide le classement par l’IA.',
  'profil-personas': 'Votre façon d’écrire (ton, formules, ce qu’il faut éviter), par boîte, pour les propositions de réponse.',
  'profil-expediteurs': 'Gérer les expéditeurs connus : ceux dont les mails sont classés ou traités à part.',
  'profil-appareils': 'Voir les appareils qui restent connectés et couper l’accès de l’un d’eux.',
  'profil-notifications': 'Choisir les alertes que le portail affiche et leur durée.',
};
