const normalizeMeaning = value => String(value || '').trim().toLocaleLowerCase().replace(/\s+/g, ' ');
const currentMeaning = () => state.activeReceipt?.meaning || null;
const fieldValue = id => $(id).value.trim();
const formatMoment = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
async function loopRequest(path, token, body) {
  const response = await fetch(path, { method: body ? 'POST' : 'GET', headers: { ...(token ? {'Authorization': `Bearer ${token}`} : {}), ...(body ? {'Content-Type':'application/json'} : {}) }, body: body ? JSON.stringify(body) : undefined, cache:'no-store' });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not update the teammate view.');
  return data;
}
async function syncLoop() {
  const meaning = currentMeaning(), shared = meaning?.shared;
  if (!shared) return;
  const data = await loopRequest(`/api/loops/${shared.id}`, shared.signer_token);
  meaning.proposal = data.proposal;
  meaning.correction = data.correction;
  meaning.status = data.status;
  meaning.history = data.history;
  await saveMeaning();
}

async function saveMeaning() {
  await dbAction('readwrite', store => store.put(state.activeReceipt));
  await refreshReceipts();
  renderMeaning();
}

function appendComparison(container, label, intended, understood) {
  const row = document.createElement('div');
  const same = normalizeMeaning(intended) === normalizeMeaning(understood);
  row.className = `gap-row ${same ? 'same' : 'different'}`;
  const title = document.createElement('strong'); title.textContent = `${label} · ${same ? 'Matches text' : 'Review difference'}`;
  const signer = document.createElement('p'); signer.textContent = `Signer: ${intended}`;
  const teammate = document.createElement('p'); teammate.textContent = `Teammate: ${understood}`;
  row.append(title, signer, teammate); container.append(row);
}

function renderMeaning() {
  const receipt = state.activeReceipt, meaning = currentMeaning();
  const intent = meaning?.intent, proposal = meaning?.proposal;
  const status = $('#meaning-status'), comparison = $('#meaning-proposal');
  $('#intent-form').hidden = !!intent;
  $('#meaning-form').hidden = !intent || !!meaning.shared || meaning.status === 'confirmed' || meaning.status === 'needs_signer_review';
  $('#share-panel').hidden = !intent;
  $('#share-loop').hidden = !!meaning?.shared;
  $('#share-link-row').hidden = !meaning?.shared;
  $('#refresh-loop').hidden = !meaning?.shared;
  if (meaning?.shared) $('#share-link').value = new URL(meaning.shared.teammate_url, location.origin).href;
  $('#meaning-actions').hidden = meaning?.status !== 'needs_signer_review';
  $('#meaning-correction-form').hidden = true;
  comparison.hidden = !intent;
  comparison.replaceChildren();
  $('#source-moment').hidden = !intent || !receipt?.sourceBlob;
  const moments = $('#segment-moments'); moments.replaceChildren();
  const segments = Array.isArray(receipt?.segments) ? receipt.segments : [];
  for (const segment of segments.slice(0, 8)) {
    const second = Number(segment.start);
    if (!Number.isFinite(second)) continue;
    const button = document.createElement('button'); button.type = 'button'; button.className = 'moment-chip';
    button.textContent = `${formatMoment(second)} · ${String(segment.text || 'Signed moment').slice(0, 42)}`;
    button.addEventListener('click', () => { $('#intent-second').value = Math.floor(second); showToast('Source moment selected for the receipt.') });
    moments.append(button);
  }
  moments.hidden = !moments.childElementCount || !!intent;
  if (!receipt) { status.textContent = 'Awaiting approval'; $('#receipt-status').textContent = 'Waiting for approval'; return }
  if (!intent) { status.textContent = 'Signer defines action'; return }
  if (receipt.sourceBlob) $('#source-time').textContent = formatMoment(Number(intent.second) || 0);
  if (!proposal) { status.textContent = 'Awaiting teammate'; return }
  appendComparison(comparison, 'Action', intent.action, proposal.action);
  appendComparison(comparison, 'Owner', intent.owner, proposal.owner);
  appendComparison(comparison, 'When', intent.when, proposal.when);
  if (meaning.correction) { const note = document.createElement('p'); note.className = 'gap-note'; note.textContent = `Signer clarified: ${meaning.correction}`; comparison.append(note) }
  status.textContent = meaning.status === 'confirmed' ? '✓ Understanding confirmed' : meaning.status === 'needs_recipient_revision' ? 'Clarification sent · restate' : 'Needs signer review';
  $('#receipt-status').textContent = meaning.status === 'confirmed' ? '✓ Understanding confirmed' : 'Understanding not yet confirmed';
}

$('#intent-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!state.activeReceipt) return showToast('Approve the signed update first.');
  const intent = { action: fieldValue('#intent-action'), owner: fieldValue('#intent-owner'), when: fieldValue('#intent-when'), second: fieldValue('#intent-second') };
  if (!intent.action || !intent.owner || !intent.when) return;
  state.activeReceipt.meaning = { intent, proposal: null, correction: '', status: 'awaiting_teammate', history: [{role:'signer', action:'defined_intent', value:intent, at:Date.now()}] };
  try { await saveMeaning(); showToast('Signer intent saved. The teammate can restate it.') } catch { showToast('Could not save signer intent.') }
});

$('#meaning-form').addEventListener('submit', async event => {
  event.preventDefault(); const meaning = currentMeaning(); if (!meaning?.intent) return;
  const proposal = { action: fieldValue('#meaning-action'), owner: fieldValue('#meaning-owner'), when: fieldValue('#meaning-when') };
  if (!proposal.action || !proposal.owner || !proposal.when) return;
  meaning.proposal = proposal; meaning.status = 'needs_signer_review';
  meaning.history.push({role:'teammate', action:'restated', value:proposal, at:Date.now()});
  $('#meaning-form').reset();
  try { await saveMeaning(); showToast('Restatement saved. The signer can confirm or clarify.') } catch { showToast('Could not save the restatement.') }
});

$('#meaning-confirm').addEventListener('click', async () => {
  const meaning = currentMeaning(); if (!meaning?.proposal) return;
  if (meaning.shared) {
    try { await loopRequest(`/api/loops/${meaning.shared.id}/confirm`, meaning.shared.signer_token, {}); await syncLoop(); showToast('Understanding confirmed by the signer.'); }
    catch (error) { showToast(error.message); }
    return;
  }
  meaning.status = 'confirmed'; meaning.confirmedAt = Date.now();
  meaning.history.push({role:'signer', action:'confirmed', value:meaning.proposal, at:meaning.confirmedAt});
  try { await saveMeaning(); showToast('Understanding confirmed by the signer.') } catch { showToast('Could not save confirmation.') }
});

$('#meaning-correct').addEventListener('click', () => { $('#meaning-correction-form').hidden = false; $('#meaning-correction').focus() });
$('#meaning-correction-form').addEventListener('submit', async event => {
  event.preventDefault(); const meaning = currentMeaning(); if (!meaning) return;
  const correction = fieldValue('#meaning-correction'); if (!correction) return;
  if (meaning.shared) {
    try { await loopRequest(`/api/loops/${meaning.shared.id}/clarification`, meaning.shared.signer_token, {text: correction}); await syncLoop(); $('#meaning-correction-form').reset(); showToast('Clarification sent to teammate.'); }
    catch (error) { showToast(error.message); }
    return;
  }
  meaning.correction = correction; meaning.status = 'needs_recipient_revision';
  meaning.history.push({role:'signer', action:'clarified', text:correction, at:Date.now()});
  $('#meaning-correction-form').reset();
  try { await saveMeaning(); showToast('Clarification saved. The teammate should restate the action.') } catch { showToast('Could not save clarification.') }
});

$('#share-loop').addEventListener('click', async () => {
  const receipt = state.activeReceipt, meaning = currentMeaning();
  if (!receipt || !meaning?.intent) return;
  $('#share-loop').disabled = true;
  try {
    const data = await loopRequest('/api/loops', '', { approved_text: receipt.approvedText, source_name: receipt.sourceName || 'Signed update', intent: meaning.intent });
    meaning.shared = { id: data.id, signer_token: data.signer_token, teammate_url: data.teammate_url };
    await saveMeaning(); showToast('Teammate invitation ready.');
  } catch (error) { $('#share-error').textContent = error.message; }
  finally { $('#share-loop').disabled = false; }
});
$('#copy-loop').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#share-link').value); showToast('Invitation link copied.'); }
  catch { $('#share-link').select(); showToast('Copy the selected invitation link.'); }
});
$('#open-loop').addEventListener('click', () => window.open($('#share-link').value, '_blank', 'noopener,noreferrer'));
$('#refresh-loop').addEventListener('click', async () => {
  try { await syncLoop(); showToast('Teammate response refreshed.'); }
  catch (error) { showToast(error.message); }
});

$('#jump-source').addEventListener('click', () => {
  const receipt = state.activeReceipt; if (!receipt?.sourceBlob) return showToast('No signed source is attached to this receipt.');
  if (state.url) URL.revokeObjectURL(state.url);
  state.url = URL.createObjectURL(receipt.sourceBlob);
  const video = $('#source-video'); video.src = state.url; video.hidden = false; $('#sample-image').hidden = true;
  const second = Number(receipt.meaning?.intent?.second) || 0;
  video.addEventListener('loadedmetadata', () => { video.currentTime = Math.min(second, Math.max(0, video.duration - 0.2)); video.play().catch(() => {}) }, {once:true});
  window.scrollTo({top:0,behavior:'smooth'});
});

function openMeaningReceipt(receipt) {
  state.activeReceipt = receipt;
  $('#translation-status').hidden = true;
  state.segments = Array.isArray(receipt.segments) ? receipt.segments : [];
  $('#editor').textContent = receipt.approvedText;
  $('#draft-title').textContent = receipt.model === 'iris.5.glance' ? 'SIGNER APPROVED · IRIS 5' : receipt.sample ? 'APPROVED SAMPLE RECEIPT' : 'SIGNER APPROVED';
  $('#approve').disabled = true;
  $('#receipt-status').textContent = receipt.meaning?.status === 'confirmed' ? '✓ Understanding confirmed' : 'Approved and saved';
  if (receipt.sourceBlob instanceof Blob) {
    if (state.url) URL.revokeObjectURL(state.url);
    state.url = URL.createObjectURL(receipt.sourceBlob);
    state.file = receipt.sourceBlob;
    $('#source-video').src = state.url;
    $('#source-video').hidden = false;
    $('#sample-image').hidden = true;
    $('#video-tag').textContent = '▣ Signed source from saved receipt';
    $('#video-meta').textContent = receipt.sourceName;
  } else {
    state.file = null;
    $('#source-video').hidden = true;
    $('#sample-image').hidden = false;
    $('#video-tag').textContent = '▣ Visual sample · not an ASL source';
    $('#video-meta').textContent = 'Sample visual';
  }
  view('review');
  renderMeaning();
}
