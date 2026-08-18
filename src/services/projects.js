import api from './api';

export async function getProjects() {
  const res = await api.get('/projects');
  return res.data;
}

export async function createProject(project) {
  const res = await api.post('/projects', project);
  return res.data._id || res.data.project?._id;
}

export async function setProjectStar(projectId, isStarred) {
  await api.patch(`/projects/${projectId}/star`, { isStarred });
}
