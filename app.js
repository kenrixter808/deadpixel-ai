const form = document.querySelector('#chat-form');
const input = document.querySelector('#prompt');
const send = document.querySelector('#send');
const messages = document.querySelector('#messages');
const errorBox = document.querySelector('#error');
const conversation = [];

function addMessage(role, text) {
  const article = document.createElement('article');
  article.className = `message ${role === 'user' ? 'user-message' : 'assistant-message'}`;
  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.setAttribute('aria-hidden', 'true');
  avatar.textContent = role === 'user' ? 'YOU' : 'DP';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  article.append(avatar, bubble);
  messages.append(article);
  messages.scrollTop = messages.scrollHeight;
  return bubble;
}

input.addEventListener('input', () => {
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
});
input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text || send.disabled) return;

  errorBox.hidden = true;
  input.value = '';
  input.style.height = 'auto';
  addMessage('user', text);
  conversation.push({ role: 'user', content: text });
  const replyBubble = addMessage('assistant', 'Thinking…');
  send.disabled = true;

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: conversation })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'The assistant could not respond. Please try again.');
    if (typeof result.reply !== 'string' || !result.reply.trim()) throw new Error('The assistant returned an empty reply. Please try again.');
    replyBubble.textContent = result.reply;
    conversation.push({ role: 'assistant', content: result.reply });
    if (conversation.length > 20) conversation.splice(0, conversation.length - 20);
  } catch (error) {
    replyBubble.textContent = 'I could not answer that just now.';
    errorBox.textContent = error.message;
    errorBox.hidden = false;
  } finally {
    send.disabled = false;
    input.focus();
    messages.scrollTop = messages.scrollHeight;
  }
});
