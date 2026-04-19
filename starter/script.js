/* =============================================
   E LEARNING TEST – EduBot AI
   script.js – Full client-side logic
   ============================================= */

const API_BASE = 'http://localhost:3000';

// ── DOM References ──────────────────────────────
const chatMessages   = document.getElementById('chatMessages');
const welcomeScreen  = document.getElementById('welcomeScreen');
const userInput      = document.getElementById('userInput');
const sendBtn        = document.getElementById('sendBtn');
const attachBtn      = document.getElementById('attachBtn');
const clearChatBtn   = document.getElementById('clearChatBtn');
const newChatBtn     = document.getElementById('newChatBtn');

// Sidebar
const sidebar        = document.getElementById('sidebar');
const sidebarToggle  = document.getElementById('sidebarToggle');
const mobileMenuBtn  = document.getElementById('mobileMenuBtn');
const sidebarOverlay = document.getElementById('sidebarOverlay');

// Sections
const chatSection    = document.getElementById('chatSection');
const uploadSection  = document.getElementById('uploadSection');
const quizSection    = document.getElementById('quizSection');
const inputArea      = document.getElementById('inputArea');

// Nav items
const navChat        = document.getElementById('navChat');
const navUpload      = document.getElementById('navUpload');
const navQuiz        = document.getElementById('navQuiz');

// Upload
const fileInput      = document.getElementById('fileInput');
const dropZone       = document.getElementById('dropZone');
const filePreview    = document.getElementById('filePreview');
const filePrompt     = document.getElementById('filePrompt');
const sendFileBtn    = document.getElementById('sendFileBtn');
const uploadResult   = document.getElementById('uploadResult');
const uploadResultText = document.getElementById('uploadResultText');

// Quiz
const quizSubject    = document.getElementById('quizSubject');
const quizLevel      = document.getElementById('quizLevel');
const quizDifficulty = document.getElementById('quizDifficulty');
const quizTopicInput = document.getElementById('quizTopic');
const decreaseCount  = document.getElementById('decreaseCount');
const increaseCount  = document.getElementById('increaseCount');
const quizCountEl    = document.getElementById('quizCount');
const generateQuizBtn= document.getElementById('generateQuizBtn');
const quizResult     = document.getElementById('quizResult');
const quizResultText = document.getElementById('quizResultText');

// ── State ───────────────────────────────────────
let conversation = [];   // [{role, text}, ...]
let quizCount    = 5;
let selectedFile = null;

// ── Sidebar Toggle ──────────────────────────────
function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.remove('active');
}

sidebarToggle.addEventListener('click', () => {
  sidebar.classList.toggle('open');
});

mobileMenuBtn.addEventListener('click', () => {
  sidebar.classList.toggle('open');
  sidebarOverlay.classList.toggle('active');
});

sidebarOverlay.addEventListener('click', closeSidebar);

// ── Navigation ──────────────────────────────────
function showSection(section) {
  chatSection.style.display   = 'none';
  uploadSection.style.display = 'none';
  quizSection.style.display   = 'none';

  [navChat, navUpload, navQuiz].forEach(n => n.classList.remove('active'));

  if (section === 'chat') {
    chatSection.style.display = 'flex';
    chatSection.style.flexDirection = 'column';
    inputArea.style.display = '';
    navChat.classList.add('active');
  } else if (section === 'upload') {
    uploadSection.style.display = 'block';
    inputArea.style.display = 'none';
    navUpload.classList.add('active');
  } else if (section === 'quiz') {
    quizSection.style.display = 'block';
    inputArea.style.display = 'none';
    navQuiz.classList.add('active');
  }

  if (window.innerWidth <= 768) closeSidebar();
}

navChat.addEventListener('click', (e) => { e.preventDefault(); showSection('chat'); });
navUpload.addEventListener('click', (e) => { e.preventDefault(); showSection('upload'); });
navQuiz.addEventListener('click', (e) => { e.preventDefault(); showSection('quiz'); });

// ── New Chat / Clear ────────────────────────────
function resetChat() {
  conversation = [];
  chatMessages.innerHTML = '';
  welcomeScreen.style.display = 'flex';
  showSection('chat');
}

newChatBtn.addEventListener('click', resetChat);
clearChatBtn.addEventListener('click', resetChat);

// ── Topic Chips & Suggestion Cards ─────────────
document.querySelectorAll('.topic-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const prompt = chip.dataset.prompt;
    if (prompt) {
      showSection('chat');
      sendMessage(prompt);
    }
  });
});

document.querySelectorAll('.suggestion-card').forEach(card => {
  card.addEventListener('click', () => {
    const prompt = card.dataset.prompt;
    if (prompt) sendMessage(prompt);
  });
});

// ── Auto-resize textarea ────────────────────────
userInput.addEventListener('input', () => {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 150) + 'px';
});

// ── Send on Enter (Shift+Enter = new line) ──────
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

sendBtn.addEventListener('click', handleSend);

// ── Attach button → switch to upload ───────────
attachBtn.addEventListener('click', () => showSection('upload'));

// ── Handle Send ─────────────────────────────────
function handleSend() {
  const text = userInput.value.trim();
  if (!text) return;
  sendMessage(text);
  userInput.value = '';
  userInput.style.height = 'auto';
}

// ── Core Send Message ───────────────────────────
async function sendMessage(text) {
  // Hide welcome
  welcomeScreen.style.display = 'none';

  // Append user bubble
  appendMessage('user', text);
  conversation.push({ role: 'user', text });

  // Show typing
  const typingEl = appendTyping();
  setSendDisabled(true);

  try {
    const res = await fetch(`${API_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation })
    });

    const data = await res.json();
    typingEl.remove();

    if (!res.ok) throw new Error(data.error || 'Terjadi kesalahan server');

    const reply = data.result || '';
    appendMessage('bot', reply);
    conversation.push({ role: 'model', text: reply });

  } catch (err) {
    typingEl.remove();
    appendMessage('bot', `⚠️ Maaf, terjadi kesalahan: **${err.message}**\n\nPastikan server berjalan di \`${API_BASE}\``);
  }

  setSendDisabled(false);
}

// ── Append Message ──────────────────────────────
function appendMessage(sender, text) {
  const row = document.createElement('div');
  row.classList.add('message-row', sender);

  const avatar = document.createElement('div');
  avatar.classList.add('msg-avatar');
  avatar.textContent = sender === 'bot' ? '🎓' : '👤';

  const content = document.createElement('div');
  content.classList.add('msg-content');

  const name = document.createElement('div');
  name.classList.add('msg-name');
  name.textContent = sender === 'bot' ? 'EduBot AI' : 'Kamu';

  const bubble = document.createElement('div');
  bubble.classList.add('msg-bubble');
  bubble.innerHTML = renderMarkdown(text);

  content.appendChild(name);
  content.appendChild(bubble);
  row.appendChild(avatar);
  row.appendChild(content);

  chatMessages.appendChild(row);
  scrollToBottom();
  return row;
}

// ── Typing indicator ────────────────────────────
function appendTyping() {
  const row = document.createElement('div');
  row.classList.add('message-row', 'bot');
  row.id = 'typingRow';

  const avatar = document.createElement('div');
  avatar.classList.add('msg-avatar');
  avatar.textContent = '🎓';

  const content = document.createElement('div');
  content.classList.add('msg-content');

  const name = document.createElement('div');
  name.classList.add('msg-name');
  name.textContent = 'EduBot AI';

  const typingEl = document.createElement('div');
  typingEl.classList.add('typing-indicator');
  for (let i = 0; i < 3; i++) {
    const dot = document.createElement('div');
    dot.classList.add('typing-dot');
    typingEl.appendChild(dot);
  }

  const label = document.createElement('span');
  label.style.cssText = 'font-size:13px;color:var(--text-muted);margin-left:4px;';
  label.textContent = 'EduBot sedang mengetik...';
  typingEl.appendChild(label);

  content.appendChild(name);
  content.appendChild(typingEl);
  row.appendChild(avatar);
  row.appendChild(content);

  chatMessages.appendChild(row);
  scrollToBottom();
  return row;
}

// ── Markdown Renderer (simple) ──────────────────
function renderMarkdown(text) {
  if (!text) return '';
  let html = escapeHtml(text);

  // Code blocks
  html = html.replace(/```[\w]*\n?([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Italic
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  // Unordered list
  html = html.replace(/^\s*[-•]\s+(.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  // Numbered list
  html = html.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');
  // Horizontal rule
  html = html.replace(/^---$/gm, '<hr>');
  // Paragraphs (double newline)
  html = html.replace(/\n\n/g, '</p><p>');
  // Single newline
  html = html.replace(/\n/g, '<br>');
  // Wrap in paragraphs if not block-level
  if (!html.startsWith('<h') && !html.startsWith('<ul') && !html.startsWith('<pre')) {
    html = `<p>${html}</p>`;
  }

  return html;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Helpers ─────────────────────────────────────
function scrollToBottom() {
  requestAnimationFrame(() => {
    chatMessages.scrollTop = chatMessages.scrollHeight;
    chatSection.scrollTop = chatSection.scrollHeight;
  });
}

function setSendDisabled(disabled) {
  sendBtn.disabled = disabled;
  userInput.disabled = disabled;
}

// ── FILE UPLOAD LOGIC ───────────────────────────
fileInput.addEventListener('change', handleFileSelect);

function handleFileSelect() {
  const file = fileInput.files[0];
  if (!file) return;
  selectedFile = file;
  filePreview.style.display = 'block';
  filePreview.textContent = `📎 ${file.name} (${formatFileSize(file.size)})`;
}

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.style.borderColor = 'var(--primary)';
  dropZone.style.background = 'rgba(108,99,255,0.08)';
});

dropZone.addEventListener('dragleave', () => {
  dropZone.style.borderColor = '';
  dropZone.style.background = '';
});

dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.style.borderColor = '';
  dropZone.style.background = '';
  const file = e.dataTransfer.files[0];
  if (file) {
    selectedFile = file;
    filePreview.style.display = 'block';
    filePreview.textContent = `📎 ${file.name} (${formatFileSize(file.size)})`;
  }
});

sendFileBtn.addEventListener('click', async () => {
  if (!selectedFile) {
    alert('Pilih file terlebih dahulu!');
    return;
  }

  sendFileBtn.disabled = true;
  sendFileBtn.textContent = 'Menganalisis...';

  const formData = new FormData();
  const prompt = filePrompt.value.trim() || 'Analisis dan jelaskan isi dari file atau gambar ini secara detail. Jika ada soal, bantu jawab dan jelaskan.';
  formData.append('prompt', prompt);
  formData.append('file', selectedFile);

  try {
    const res = await fetch(`${API_BASE}/generate-text`, {
      method: 'POST',
      body: formData
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error server');

    uploadResult.style.display = 'block';
    uploadResultText.innerHTML = renderMarkdown(data.response || '');
    uploadResult.scrollIntoView({ behavior: 'smooth' });

  } catch (err) {
    uploadResult.style.display = 'block';
    uploadResultText.innerHTML = `<span style="color:var(--accent-secondary)">⚠️ Error: ${err.message}</span>`;
  }

  sendFileBtn.disabled = false;
  sendFileBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Analisis Sekarang`;
});

// ── QUIZ GENERATOR LOGIC ────────────────────────
decreaseCount.addEventListener('click', () => {
  if (quizCount > 1) { quizCount--; quizCountEl.textContent = quizCount; }
});
increaseCount.addEventListener('click', () => {
  if (quizCount < 20) { quizCount++; quizCountEl.textContent = quizCount; }
});

generateQuizBtn.addEventListener('click', async () => {
  const subject    = quizSubject.value;
  const level      = quizLevel.value;
  const difficulty = quizDifficulty.value;
  const topic      = quizTopicInput.value.trim();

  const topicClause = topic ? `, topik: ${topic}` : '';
  const prompt = `Buatkan ${quizCount} soal latihan pilihan ganda mata pelajaran ${subject} untuk jenjang ${level}${topicClause}, tingkat kesulitan ${difficulty}. 
Format setiap soal:
1. [Pertanyaan]
   A. [Opsi]
   B. [Opsi]
   C. [Opsi]
   D. [Opsi]
   ✅ Jawaban: [huruf jawaban benar] – [penjelasan singkat mengapa]

Pastikan soal berkualitas baik dan sesuai kurikulum Indonesia.`;

  generateQuizBtn.disabled = true;
  generateQuizBtn.innerHTML = `<span>⏳ Membuat soal...</span>`;
  quizResult.style.display = 'none';

  try {
    const res = await fetch(`${API_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: [{ role: 'user', text: prompt }] })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error server');

    quizResult.style.display = 'block';
    quizResultText.innerHTML = renderMarkdown(data.result || '');
    quizResult.scrollIntoView({ behavior: 'smooth' });

  } catch (err) {
    quizResult.style.display = 'block';
    quizResultText.innerHTML = `<span style="color:var(--accent-secondary)">⚠️ Error: ${err.message}</span>`;
  }

  generateQuizBtn.disabled = false;
  generateQuizBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> Buat Soal Sekarang`;
});

// ── Helpers ─────────────────────────────────────
function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

// ── Init ─────────────────────────────────────────
showSection('chat');
console.log('🎓 E Learning TEST – EduBot AI ready!');
