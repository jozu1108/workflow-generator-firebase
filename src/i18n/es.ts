
export default {
  dashboard: {
    title: 'Tablero',
    description: 'Bienvenido a LogiFlow. Aquí tiene un resumen rápido de su espacio de trabajo.',
    features: {
      heading: 'Características',
      ai_data_capture: {
        title: 'Captura de Datos con IA',
        description: 'Use su cámara para extraer y mapear datos de albaranes automáticamente.',
        button: 'Ir a Captura',
      },
      workflows: {
        title: 'Flujos de Trabajo',
        description: 'Cree, gestione y ejecute flujos de trabajo de almacén personalizados.',
        button: 'Ir a Flujos',
      },
      workflow_designer: {
        title: 'Diseñador de Flujos',
        description: 'Cree flujos de trabajo de almacén personalizados con una interfaz de arrastrar y soltar.',
        button: 'Ir al Diseñador',
      },
    },
  },
  nav: {
    dashboard: 'Tablero',
    workflows: 'Flujos de Trabajo',
    tasks: 'Tareas',
    management: 'Gestión',
    organizations: 'Organizaciones',
    branches: 'Sucursales',
    warehouses: 'Almacenes',
    users: 'Usuarios',
    devices: 'Dispositivos',
    smart_racks: 'Estantes Inteligentes',
    templates: 'Plantillas',
    milestones: 'Hitos',
    checklists: 'Listas de Verificación',
    library: 'Biblioteca',
    ai_capture: 'Captura con IA',
    widgets: 'Widgets',
  },
} as const;
