import express from "express";
import bodyParser from "body-parser";
import session from "express-session";
import connectSqlite3 from "connect-sqlite3";

const messages = [];
const colors = [
  "#6200B3",
  "#3B0086",
  "#B43E8F",
  "#EA7AF4",
  "#DE4D86",
  "#783F8E",
  "#53599A",
];

const app = express();

app.set("view engine", "ejs");

app.use(bodyParser.urlencoded());
app.use(bodyParser.json());

app.use(express.static("public"));

const SqliteStore = connectSqlite3(session);

app.use(
  session({
    secret: "123",
    resave: false,
    saveUninitialized: false,
    store: new SqliteStore({ db: "/data/sessions.db" }),
  }),
);

// GET
// POST
// PUT
// DELETE

app.get("/", (req, res) => {
  if (req.session.name !== undefined) {
    res.redirect("/chat");
    return;
  }

  res.render("login");
});

app.post("/login", (req, res) => {
  req.session.name = req.body.username;
  req.session.color = colors[Math.floor(Math.random() * colors.length)];
  res.redirect("/chat");
});

app.get("/chat", (req, res) => {
  if (req.session.name === undefined) {
    res.redirect("/");
    return;
  }

  res.render("chat", {
    name: req.session.name,
  });
});

app.get("/api/messages", (req, res) => {
  const out = [];
  for (const message of messages) {
    out.push({
      name: message.name,
      color: message.color,
      text: message.text,
      owned: message.uid === req.session.id,
    });
  }

  res.json(out);
});

app.post("/api/message", (req, res) => {
  const text = req.body.text.trim();
  if (text.length > 0 && text.length < 2000) {
    messages.push({
      uid: req.session.id,
      name: req.session.name,
      color: req.session.color,
      text,
    });
  }

  res.send("");
});

app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
