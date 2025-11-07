import type { Workflow } from './definitions';

const WORKFLOWS_STORAGE_KEY = 'logiflow_workflows';

export function getWorkflows(): Workflow[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const storedWorkflows = localStorage.getItem(WORKFLOWS_STORAGE_KEY);
    return storedWorkflows ? JSON.parse(storedWorkflows) : [];
  } catch (error) {
    console.error('Error loading workflows from localStorage:', error);
    return [];
  }
}

export async function saveWorkflow(workflow: Workflow): Promise<boolean> {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    const workflows = getWorkflows();
    const existingIndex = workflows.findIndex((w) => w.id === workflow.id);
    if (existingIndex > -1) {
      workflows[existingIndex] = workflow;
    } else {
      workflows.push(workflow);
    }
    localStorage.setItem(WORKFLOWS_STORAGE_KEY, JSON.stringify(workflows));
    return true;
  } catch (error) {
    console.error('Error saving workflow to localStorage:', error);
    return false;
  }
}

export function getWorkflow(id: string): Workflow | undefined {
  const workflows = getWorkflows();
  return workflows.find((w) => w.id === id);
}

export function deleteWorkflow(id: string): boolean {
    if (typeof window === 'undefined') {
        return false;
    }
    try {
        let workflows = getWorkflows();
        workflows = workflows.filter((w) => w.id !== id);
        localStorage.setItem(WORKFLOWS_STORAGE_KEY, JSON.stringify(workflows));
        return true;
    } catch (error) {
        console.error('Error deleting workflow from localStorage:', error);
        return false;
    }
}
