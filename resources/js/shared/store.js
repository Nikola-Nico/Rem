// Data shared by REM Invest and REM Admin. Categories come from config/rem.php
// and projects from the database, both handed over by the server in window.REM.
export const CATEGORIES = window.REM.categories;

let PROJECTS = window.REM.projects || [];
export const setProjects = (list) => { PROJECTS = list || []; };

export const projectById = (id) => PROJECTS.find((p) => p.id === id);
export const activeProjects = () => PROJECTS.filter((p) => p.status === 'active');
export const projectsFor = (cat) => activeProjects().filter((p) => p.cat === cat);
export const realizedProjects = () => PROJECTS.filter((p) => p.status === 'realized');
export const lockedSum = (inv) => Object.values(inv.locked || {}).reduce((a, l) => a + l.amount, 0);
