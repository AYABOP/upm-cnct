<?php
declare(strict_types=1);

const UPM_FALLBACK_RESPONSE = "Désolé, je peux répondre uniquement aux questions liées à l’université.";
const UPM_DATASET_FILE = __DIR__ . DIRECTORY_SEPARATOR . "dataset_upm.json";
const UPM_MIN_SCORE = 42.0;

function upm_load_dataset(string $path): array
{
    if (!is_file($path)) {
        return [];
    }

    $content = file_get_contents($path);
    if ($content === false) {
        return [];
    }

    $decoded = json_decode($content, true);
    return is_array($decoded) ? $decoded : [];
}

function upm_normalize(string $value): string
{
    $value = trim(mb_strtolower($value, "UTF-8"));
    $transliterated = iconv("UTF-8", "ASCII//TRANSLIT//IGNORE", $value);
    $value = $transliterated !== false ? $transliterated : $value;
    $value = preg_replace('/[^a-z0-9\s]/', ' ', $value) ?? $value;
    $value = preg_replace('/\s+/', ' ', $value) ?? $value;
    return trim($value);
}

function upm_similarity_score(string $question, string $pattern): float
{
    $normalizedQuestion = upm_normalize($question);
    $normalizedPattern = upm_normalize($pattern);

    if ($normalizedQuestion === '' || $normalizedPattern === '') {
        return 0.0;
    }

    similar_text($normalizedQuestion, $normalizedPattern, $similarityPercent);

    $questionWords = array_values(array_filter(explode(' ', $normalizedQuestion)));
    $patternWords = array_values(array_filter(explode(' ', $normalizedPattern)));
    $commonWords = array_intersect($questionWords, $patternWords);
    $commonCount = count($commonWords);
    $maxWordCount = max(count($questionWords), count($patternWords), 1);
    $wordOverlapPercent = ($commonCount / $maxWordCount) * 100;

    if (str_contains($normalizedQuestion, $normalizedPattern) || str_contains($normalizedPattern, $normalizedQuestion)) {
        $similarityPercent += 8;
    }

    return min(100, ($similarityPercent * 0.72) + ($wordOverlapPercent * 0.28));
}

function upm_find_answer(string $question, array $dataset): array
{
    $bestScore = 0.0;
    $bestEntry = null;
    $bestPattern = '';

    foreach ($dataset as $entry) {
        if (!isset($entry['patterns'], $entry['reponse']) || !is_array($entry['patterns'])) {
            continue;
        }

        foreach ($entry['patterns'] as $pattern) {
            if (!is_string($pattern)) {
                continue;
            }

            $score = upm_similarity_score($question, $pattern);
            if ($score > $bestScore) {
                $bestScore = $score;
                $bestEntry = $entry;
                $bestPattern = $pattern;
            }
        }
    }

    if ($bestEntry !== null && $bestScore >= UPM_MIN_SCORE) {
        return [
            'matched' => true,
            'score' => round($bestScore, 2),
            'pattern' => $bestPattern,
            'categorie' => $bestEntry['categorie'] ?? '',
            'response' => $bestEntry['reponse'],
        ];
    }

    return [
        'matched' => false,
        'score' => round($bestScore, 2),
        'pattern' => '',
        'categorie' => '',
        'response' => UPM_FALLBACK_RESPONSE,
    ];
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'ask_upm_chatbot') {
    header('Content-Type: application/json; charset=utf-8');

    $question = trim((string) ($_POST['question'] ?? ''));
    if ($question === '') {
        echo json_encode([
            'ok' => false,
            'response' => 'Veuillez écrire une question.',
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $dataset = upm_load_dataset(UPM_DATASET_FILE);
    $result = upm_find_answer($question, $dataset);

    echo json_encode([
        'ok' => true,
        'response' => $result['response'],
        'matched' => $result['matched'],
        'score' => $result['score'],
        'categorie' => $result['categorie'],
        'matched_pattern' => $result['pattern'],
        'engine' => 'similar_text_v1',
        'upgrade_ready' => true,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Chatbot UPM</title>
  <style>
    :root {
      --upm-bg: #f4f7fb;
      --upm-surface: #ffffff;
      --upm-surface-soft: #f7fafc;
      --upm-border: rgba(15, 23, 42, 0.08);
      --upm-text: #16324a;
      --upm-muted: #6d8198;
      --upm-primary: #2457d6;
      --upm-primary-strong: #123fbe;
      --upm-accent: #19b7b5;
      --upm-shadow: 0 20px 45px rgba(15, 23, 42, 0.16);
      --upm-shadow-soft: 0 12px 28px rgba(15, 23, 42, 0.08);
      --upm-radius-xl: 24px;
      --upm-radius-lg: 18px;
      --upm-radius-md: 14px;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: "Segoe UI", "Inter", sans-serif;
      background:
        radial-gradient(circle at top right, rgba(36, 87, 214, 0.12), transparent 24%),
        linear-gradient(180deg, #f8fbff 0%, var(--upm-bg) 100%);
      color: var(--upm-text);
    }

    .upm-demo-shell {
      width: min(1080px, calc(100% - 32px));
      margin: 48px auto 120px;
      padding: 36px;
      border-radius: 30px;
      background: rgba(255, 255, 255, 0.82);
      border: 1px solid rgba(255, 255, 255, 0.68);
      box-shadow: var(--upm-shadow-soft);
      backdrop-filter: blur(18px);
    }

    .upm-demo-shell h1 {
      margin: 0 0 12px;
      font-size: clamp(30px, 4vw, 48px);
      line-height: 1;
    }

    .upm-demo-shell p {
      margin: 0;
      color: var(--upm-muted);
      max-width: 700px;
      line-height: 1.7;
    }

    .upm-chatbot-toggle {
      position: fixed;
      right: 24px;
      bottom: 24px;
      width: 68px;
      height: 68px;
      border: none;
      border-radius: 999px;
      background: linear-gradient(135deg, var(--upm-primary), var(--upm-accent));
      color: #ffffff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 20px 38px rgba(36, 87, 214, 0.34);
      transition: transform 180ms ease, box-shadow 180ms ease, filter 180ms ease;
      z-index: 1100;
    }

    .upm-chatbot-toggle:hover {
      transform: translateY(-3px) scale(1.03);
      box-shadow: 0 24px 42px rgba(25, 183, 181, 0.32);
      filter: saturate(1.08);
    }

    .upm-chatbot-toggle svg {
      width: 28px;
      height: 28px;
    }

    .upm-chatbot-panel {
      position: fixed;
      right: 24px;
      bottom: 104px;
      width: min(420px, calc(100vw - 24px));
      height: min(680px, calc(100vh - 140px));
      display: none;
      flex-direction: column;
      overflow: hidden;
      border-radius: 28px;
      background: rgba(255, 255, 255, 0.96);
      border: 1px solid rgba(255, 255, 255, 0.8);
      box-shadow: var(--upm-shadow);
      backdrop-filter: blur(22px);
      z-index: 1099;
    }

    .upm-chatbot-panel.open {
      display: flex;
    }

    .upm-chatbot-header {
      padding: 18px 20px;
      background:
        radial-gradient(circle at top right, rgba(255, 255, 255, 0.12), transparent 28%),
        linear-gradient(120deg, #122d65 0%, #2457d6 55%, #19b7b5 100%);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .upm-chatbot-header-title {
      display: grid;
      gap: 4px;
    }

    .upm-chatbot-header-title strong {
      font-size: 18px;
      font-weight: 700;
    }

    .upm-chatbot-header-title span {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.82);
    }

    .upm-chatbot-close {
      width: 40px;
      height: 40px;
      border: 1px solid rgba(255, 255, 255, 0.24);
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .upm-chatbot-body {
      flex: 1;
      padding: 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
      background:
        linear-gradient(180deg, rgba(245, 249, 255, 0.92), rgba(249, 251, 255, 0.98));
    }

    .upm-chatbot-message {
      max-width: 86%;
      padding: 14px 16px;
      border-radius: 18px;
      line-height: 1.6;
      font-size: 14px;
      box-shadow: 0 8px 18px rgba(15, 23, 42, 0.05);
      white-space: pre-wrap;
    }

    .upm-chatbot-message.bot {
      align-self: flex-start;
      border-top-left-radius: 8px;
      background: var(--upm-surface);
      color: var(--upm-text);
      border: 1px solid var(--upm-border);
    }

    .upm-chatbot-message.user {
      align-self: flex-end;
      border-top-right-radius: 8px;
      background: linear-gradient(135deg, var(--upm-primary), var(--upm-accent));
      color: #ffffff;
    }

    .upm-chatbot-suggestions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 4px;
    }

    .upm-chatbot-chip {
      padding: 9px 12px;
      border: 1px solid rgba(36, 87, 214, 0.12);
      border-radius: 999px;
      background: #ffffff;
      color: var(--upm-primary);
      font-size: 12px;
      cursor: pointer;
      transition: background 160ms ease, transform 160ms ease;
    }

    .upm-chatbot-chip:hover {
      background: #eef4ff;
      transform: translateY(-1px);
    }

    .upm-chatbot-footer {
      padding: 16px;
      border-top: 1px solid var(--upm-border);
      background: rgba(255, 255, 255, 0.96);
    }

    .upm-chatbot-form {
      display: flex;
      align-items: flex-end;
      gap: 10px;
    }

    .upm-chatbot-input {
      flex: 1;
      min-height: 56px;
      max-height: 140px;
      resize: none;
      padding: 16px 18px;
      border: 1px solid rgba(36, 87, 214, 0.12);
      border-radius: 18px;
      background: var(--upm-surface-soft);
      color: var(--upm-text);
      font: inherit;
      outline: none;
      transition: border-color 160ms ease, box-shadow 160ms ease;
    }

    .upm-chatbot-input:focus {
      border-color: rgba(36, 87, 214, 0.34);
      box-shadow: 0 0 0 4px rgba(36, 87, 214, 0.08);
    }

    .upm-chatbot-send {
      width: 56px;
      height: 56px;
      flex: 0 0 auto;
      border: none;
      border-radius: 18px;
      background: linear-gradient(135deg, var(--upm-primary), var(--upm-accent));
      color: #ffffff;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 14px 28px rgba(36, 87, 214, 0.24);
      transition: transform 160ms ease, filter 160ms ease;
    }

    .upm-chatbot-send:hover {
      transform: translateY(-2px);
      filter: saturate(1.06);
    }

    .upm-chatbot-send:disabled {
      cursor: not-allowed;
      opacity: 0.75;
      transform: none;
      filter: none;
    }

    .upm-chatbot-meta {
      margin-top: 10px;
      font-size: 12px;
      color: var(--upm-muted);
    }

    @media (max-width: 768px) {
      .upm-demo-shell {
        width: calc(100% - 20px);
        margin: 20px auto 110px;
        padding: 24px;
      }

      .upm-chatbot-panel {
        right: 10px;
        bottom: 90px;
        width: calc(100vw - 20px);
        height: calc(100vh - 112px);
        border-radius: 22px;
      }

      .upm-chatbot-toggle {
        right: 14px;
        bottom: 14px;
        width: 62px;
        height: 62px;
      }
    }
  </style>
</head>
<body>
  <main class="upm-demo-shell">
    <h1>Chatbot universitaire UPM</h1>
    <p>
      Cette version utilise un dataset JSON et une recherche simple avec <code>similar_text</code> en PHP.
      L’architecture est prête pour évoluer plus tard vers OpenAI API, embeddings ou une recherche sémantique plus avancée.
    </p>
  </main>

  <button class="upm-chatbot-toggle" id="upmChatbotToggle" aria-label="Ouvrir le chatbot UPM" type="button">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  </button>

  <section class="upm-chatbot-panel" id="upmChatbotPanel" aria-hidden="true">
    <header class="upm-chatbot-header">
      <div class="upm-chatbot-header-title">
        <strong>Assistant UPM</strong>
        <span>Réponses limitées aux questions de l’Université Privée de Marrakech</span>
      </div>
      <button class="upm-chatbot-close" id="upmChatbotClose" type="button" aria-label="Fermer le chatbot">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M6 6l12 12"></path>
          <path d="M18 6L6 18"></path>
        </svg>
      </button>
    </header>

    <div class="upm-chatbot-body" id="upmChatMessages">
      <div class="upm-chatbot-message bot">
        Bonjour, je suis le chatbot universitaire UPM. Posez-moi une question sur les filières, les frais, l’admission, les documents ou la vie étudiante.
        <div class="upm-chatbot-suggestions">
          <button class="upm-chatbot-chip" type="button" data-question="Quels sont les frais de médecine ?">Frais de médecine</button>
          <button class="upm-chatbot-chip" type="button" data-question="Quelles filières ingénierie existe ?">Filières ingénierie</button>
          <button class="upm-chatbot-chip" type="button" data-question="Quels documents faut-il pour l’inscription ?">Documents d’inscription</button>
        </div>
      </div>
    </div>

    <footer class="upm-chatbot-footer">
      <form class="upm-chatbot-form" id="upmChatbotForm">
        <textarea
          id="upmChatbotInput"
          class="upm-chatbot-input"
          placeholder="Écrivez votre question ici..."
          rows="1"
          maxlength="500"
          required
        ></textarea>
        <button class="upm-chatbot-send" id="upmChatbotSend" type="submit" aria-label="Envoyer">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </form>
      <div class="upm-chatbot-meta">Moteur actuel : <code>similar_text</code> PHP. Prêt pour une amélioration future par API ou embeddings.</div>
    </footer>
  </section>

  <script>
    const chatbotToggle = document.getElementById("upmChatbotToggle");
    const chatbotPanel = document.getElementById("upmChatbotPanel");
    const chatbotClose = document.getElementById("upmChatbotClose");
    const chatbotForm = document.getElementById("upmChatbotForm");
    const chatbotInput = document.getElementById("upmChatbotInput");
    const chatbotSend = document.getElementById("upmChatbotSend");
    const chatMessages = document.getElementById("upmChatMessages");

    function toggleChatbot(forceOpen = null) {
      const shouldOpen = forceOpen === null
        ? !chatbotPanel.classList.contains("open")
        : forceOpen;

      chatbotPanel.classList.toggle("open", shouldOpen);
      chatbotPanel.setAttribute("aria-hidden", shouldOpen ? "false" : "true");

      if (shouldOpen) {
        setTimeout(() => chatbotInput.focus(), 120);
      }
    }

    function appendMessage(content, type) {
      const message = document.createElement("div");
      message.className = `upm-chatbot-message ${type}`;
      message.textContent = content;
      chatMessages.appendChild(message);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function autoResizeTextarea() {
      chatbotInput.style.height = "auto";
      chatbotInput.style.height = Math.min(chatbotInput.scrollHeight, 140) + "px";
    }

    async function askChatbot(question) {
      appendMessage(question, "user");

      chatbotSend.disabled = true;
      const thinking = document.createElement("div");
      thinking.className = "upm-chatbot-message bot";
      thinking.textContent = "Je réfléchis...";
      chatMessages.appendChild(thinking);
      chatMessages.scrollTop = chatMessages.scrollHeight;

      try {
        const formData = new FormData();
        formData.append("action", "ask_upm_chatbot");
        formData.append("question", question);

        const response = await fetch("chatbot.php", {
          method: "POST",
          body: formData
        });

        const data = await response.json();
        thinking.remove();
        appendMessage(data.response || "Une erreur est survenue.", "bot");
      } catch (error) {
        thinking.remove();
        appendMessage("Impossible de contacter le chatbot pour le moment.", "bot");
      } finally {
        chatbotSend.disabled = false;
      }
    }

    chatbotToggle.addEventListener("click", () => toggleChatbot());
    chatbotClose.addEventListener("click", () => toggleChatbot(false));

    chatbotInput.addEventListener("input", autoResizeTextarea);

    chatbotForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const question = chatbotInput.value.trim();
      if (!question) {
        return;
      }

      chatbotInput.value = "";
      autoResizeTextarea();
      await askChatbot(question);
    });

    document.addEventListener("click", (event) => {
      const chip = event.target.closest(".upm-chatbot-chip");
      if (!chip) {
        return;
      }

      const question = chip.getAttribute("data-question");
      if (!question) {
        return;
      }

      toggleChatbot(true);
      askChatbot(question);
    });
  </script>
</body>
</html>
