import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dataDirectory = new URL('../src/data/', import.meta.url);

async function loadJson(fileName) {
  const fileUrl = new URL(fileName, dataDirectory);
  const source = await readFile(fileUrl, 'utf8');

  try {
    return JSON.parse(source);
  } catch (error) {
    throw new Error(`${fileURLToPath(fileUrl)} : JSON invalide (${error.message})`);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertObject(value, label) {
  assert(value !== null && typeof value === 'object' && !Array.isArray(value), `${label} doit être un objet.`);
}

function assertString(value, label) {
  assert(typeof value === 'string' && value.trim().length > 0, `${label} doit être une chaîne non vide.`);
}

function assertStringArray(value, label) {
  assert(Array.isArray(value), `${label} doit être un tableau.`);
  value.forEach((item, index) => assertString(item, `${label}[${index}]`));
}

function assertUniqueIds(items, label) {
  const ids = items.map((item) => item.id);
  assert(new Set(ids).size === ids.length, `${label} contient des identifiants en double.`);
}

function validateProfile(profile) {
  assertObject(profile, 'profile.json');
  for (const field of ['name', 'job', 'tagline']) {
    assertString(profile[field], `profile.json.${field}`);
  }

  for (const field of ['experience', 'projects', 'technologies', 'companies']) {
    assert(Number.isFinite(profile[field]) && profile[field] >= 0, `profile.json.${field} doit être un nombre positif ou nul.`);
  }
}

function validateExperiences(experiences) {
  assert(Array.isArray(experiences), 'experiences.json doit être un tableau.');
  assertUniqueIds(experiences, 'experiences.json');

  for (const [index, experience] of experiences.entries()) {
    const label = `experiences.json[${index}]`;
    assertObject(experience, label);
    for (const field of ['id', 'company', 'title', 'location', 'start', 'end']) {
      assertString(experience[field], `${label}.${field}`);
    }
    assertStringArray(experience.responsibilities, `${label}.responsibilities`);
  }
}

function validateProjects(projects) {
  assert(Array.isArray(projects), 'projects.json doit être un tableau.');
  assertUniqueIds(projects, 'projects.json');

  for (const [index, project] of projects.entries()) {
    const label = `projects.json[${index}]`;
    assertObject(project, label);
    for (const field of ['id', 'title', 'category', 'company', 'status', 'description', 'context', 'role']) {
      assertString(project[field], `${label}.${field}`);
    }
    assert(typeof project.featured === 'boolean', `${label}.featured doit être un booléen.`);
    for (const field of ['technologies', 'highlights', 'skills']) {
      assertStringArray(project[field], `${label}.${field}`);
    }
  }
}

try {
  validateProfile(await loadJson('profile.json'));
  validateExperiences(await loadJson('experiences.json'));
  validateProjects(await loadJson('projects.json'));
  console.log('Contrôle des données réussi : profil, expériences et projets.');
} catch (error) {
  console.error(`Échec du contrôle des données : ${error.message}`);
  process.exitCode = 1;
}
