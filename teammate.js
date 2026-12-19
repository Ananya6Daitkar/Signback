const params = new URLSearchParams(location.hash.slice(1));
const id = params.get('id'), token = params.get('token');
const el = selector => document.querySelector(selector);
const request = async (path, method = 'GET', body = undefined) => {
  const response = await fetch(path, {method, headers: {'Authorization': `Bearer ${token}`, ...(body ? {'Content-Type':'application/json'} : {})}, body: body ? JSON.stringify(body) : undefined, cache:'no-store'});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not load this update.');
  return data;
};
function render(data) {
  if (data.role !== 'teammate') throw new Error('This is not a teammate invitation.');
  el('#approved-text').textContent = data.approved_text;
  el('#source-label').textContent = `Signed source: ${data.source_name || 'Signed update'} (held by signer)`;
  const status = data.status;
  el('#team-status').textContent = status === 'confirmed' ? '✓ Signer confirmed your understanding.' : status === 'needs_recipient_revision' ? 'The signer clarified the action. Please restate it.' : status === 'needs_signer_review' ? 'Your restatement was sent. Waiting for signer review.' : 'Please restate the update below.';
  el('#team-clarification').hidden = !data.correction;
  el('#team-clarification').textContent = data.correction ? `Signer clarification: ${data.correction}` : '';
  el('#team-form').hidden = status === 'confirmed' || status === 'needs_signer_review';
  if (data.proposal && status === 'needs_recipient_revision') {
    el('#team-action').value = data.proposal.action;
    el('#team-owner').value = data.proposal.owner;
    el('#team-when').value = data.proposal.when;
  }
}
async function refresh() {
  if (!/^[0-9a-f]{32}$/.test(id || '') || !token) throw new Error('This invitation link is incomplete.');
  render(await request(`/api/loops/${id}`));
}
el('#team-form').addEventListener('submit', async event => {
  event.preventDefault();
  const body = {action: el('#team-action').value.trim(), owner: el('#team-owner').value.trim(), when: el('#team-when').value.trim()};
  try { render(await request(`/api/loops/${id}/restatement`, 'POST', body)); }
  catch (error) { el('#team-status').textContent = error.message; }
});
refresh().catch(error => { el('#team-status').textContent = error.message; el('#team-form').hidden = true; });
