
export default {
  dashboard: {
    title: 'Dashboard',
    description: "Welcome to LogiFlow. Here's a quick overview of your workspace.",
    features: {
      heading: 'Features',
      ai_data_capture: {
        title: 'AI Data Capture',
        description: 'Use your camera to automatically extract and map data from packing slips.',
        button: 'Go to Capture',
      },
      workflows: {
        title: 'Workflows',
        description: 'Create, manage, and execute custom warehouse workflows.',
        button: 'Go to Workflows',
      },
      workflow_designer: {
        title: 'Workflow Designer',
        description: 'Create custom warehouse workflows with a drag-and-drop interface.',
        button: 'Go to Designer',
      },
    },
  },
  nav: {
    dashboard: 'Dashboard',
    workflows: 'Workflows',
    tasks: 'Tasks',
    management: 'Management',
    organizations: 'Organizations',
    branches: 'Branches',
    warehouses: 'Warehouses',
    users: 'Users',
    devices: 'Devices',
    smart_racks: 'Smart Racks',
    templates: 'Templates',
    milestones: 'Milestones',
    checklists: 'Checklists',
    library: 'Library',
    ai_capture: 'AI Capture',
    widgets: 'Widgets',
  },
} as const;
