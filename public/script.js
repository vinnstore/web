function getTime() {
    const now = new Date();
    return now.getHours() + ":" + now.getMinutes().toString().padStart(2,'0');
}

function addMessage(text, sender) {
    const chatBox = document.getElementById("chatBox");

    const msg = document.createElement("div");
    msg.classList.add("message", sender);

    msg.innerHTML = text + `<div class="timestamp">${getTime()}</div>`;
    chatBox.appendChild(msg);

    chatBox.scrollTop = chatBox.scrollHeight;
}

async function botReply(userText) {
    const typing = document.getElementById("typing");
    typing.innerText = "Dokter AI sedang mengetik...";

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: userText })
        });

        const data = await response.json();

        typing.innerText = "";
        addMessage(data.reply, "bot");

    } catch (error) {
        typing.innerText = "";
        addMessage("Gagal terhubung ke server.", "bot");
    }
}

function sendMessage() {
    const input = document.getElementById("messageInput");
    const text = input.value.trim();

    if (text === "") return;

    addMessage(text, "user");
    input.value = "";

    botReply(text);
}

function quickMessage(text) {
    document.getElementById("messageInput").value = text;
    sendMessage();
}

document.getElementById("messageInput").addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
        sendMessage();
    }
});