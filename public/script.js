const chatBox = document.getElementById("chat-box");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");

window.addEventListener("DOMContentLoaded", () => {
  const welcomeDiv = document.createElement("div");
  welcomeDiv.classList.add(
    "p-3",
    "rounded-lg",
    "bg-gray-600",
    "text-sm",
    "text-gray-200",
    "text-center"
  );
  welcomeDiv.textContent =
    "👋 Hello there! I’m your AI assistant — ask me anything to get started!";
  chatBox.appendChild(welcomeDiv);
});

function addMessage(sender, text) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add(
    "p-2",
    "rounded-lg",
    "max-w-[80%]",
    sender === "user" ? "bg-blue-600" : "bg-gray-600",
    sender === "user" ? "ml-auto" : "mr-auto"
  );
  msgDiv.textContent = text;
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const prompt = userInput.value.trim();
  if (!prompt) return;

  addMessage("user", prompt);
  userInput.value = "";

  addMessage("ai", "Thinking...");

  try {
    const res = await fetch("http://localhost:3000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userPrompt: prompt }),
    });

    const data = await res.json();
    chatBox.lastChild.remove(); // remove "Thinking..."

    if (data.error) addMessage("ai", `❌ ${data.error}`);
    else if (data.message)
      addMessage("ai", `${data.message}\n\n${data.response}`);
    else addMessage("ai", data.response);
  } catch {
    addMessage("ai", "⚠️ Server error, try again.");
  }
});
