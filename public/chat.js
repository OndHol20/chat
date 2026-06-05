import { createIcons, icons } from "https://esm.sh/lucide";
import { createApp } from "https://esm.sh/petite-vue";
import axios from "https://esm.sh/axios";

createIcons({ icons: icons });

window.history.scrollRestoration = "manual";

createApp({
  text: "",
  messages: [],
  onMount() {
    this.updateMessages();
    setInterval(() => {
      this.updateMessages();
    }, 3000);
  },
  async updateMessages() {
    const res = await axios.get("/api/messages");
    const hasChanged = this.messages.length !== res.data.length;

    this.messages = res.data;
    if (hasChanged) {
      setTimeout(() => {
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: "instant",
        });
      }, 0);
    }
  },
  async onSend(e) {
    e.preventDefault();

    const text = this.text.trim();
    if (text.length < 1) {
      alert("Message can't be empty!");
      return;
    }

    if (text.length >= 2000) {
      alert("Message is too long!");
      return;
    }

    await axios.post("/api/message", { text });

    this.text = "";
    this.updateMessages();
  },
}).mount();
