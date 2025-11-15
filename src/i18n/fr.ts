
export default {
  dashboard: {
    title: 'Tableau de Bord',
    description: "Bienvenue sur LogiFlow. Voici un aperçu rapide de votre espace de travail.",
    features: {
      heading: 'Fonctionnalités',
      ai_data_capture: {
        title: 'Capture de Données IA',
        description: "Utilisez votre appareil photo pour extraire et mapper automatiquement les données des bons de livraison.",
        button: 'Aller à la Capture',
      },
      workflows: {
        title: 'Flux de Travail',
        description: 'Créez, gérez et exécutez des flux de travail d\'entrepôt personnalisés.',
        button: 'Aller aux Flux',
      },
      workflow_designer: {
        title: 'Concepteur de Flux',
        description: "Créez des flux de travail d'entrepôt personnalisés avec une interface glisser-déposer.",
        button: 'Aller au Concepteur',
      },
    },
  },
  nav: {
    dashboard: 'Tableau de Bord',
    workflows: 'Flux de Travail',
    tasks: 'Tâches',
    management: 'Gestion',
    organizations: 'Organisations',
    branches: 'Succursales',
    warehouses: 'Entrepôts',
    users: 'Utilisateurs',
    devices: 'Appareils',
    smart_racks: 'Rayonnages Intelligents',
    templates: 'Modèles',
    milestones: 'Jalons',
    checklists: 'Listes de Contrôle',
    library: 'Bibliothèque',
    ai_capture: 'Capture par IA',
    widgets: 'Widgets',
  },
} as const;
