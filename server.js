const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const http = require('http')
const { Server } = require('socket.io')

const app = express()
const server = http.createServer(app)
const io = new Server(server)

app.use(express.json())
app.use(cors())
app.use(express.static('public'))

mongoose.connect("mongodb+srv://zemos2040_db_user:6G70LzeiUDtFIXIm@cluster0.q8dtvx0.mongodb.net/buttonDB")

const Button = require('./models/Button')

// 🔥 init
async function init() {
  let btn = await Button.findOne()
  if (!btn) {
    await Button.create({
      isPressed: false,
      pressedBy: "",
      disabledUsers: {}
    })
  }
}
init()

io.on("connection", () => {
  console.log("user connected")
})

/* =========================
   PRESS BUTTON
========================= */
app.post('/press', async (req, res) => {
  const { name } = req.body
  const btn = await Button.findOne()

  if (!btn.disabledUsers) btn.disabledUsers = {}

  const now = Date.now()

  if (btn.disabledUsers[name] && btn.disabledUsers[name] > now) {
    return res.json({ success: false, message: "انت محظور 10 ثواني" })
  }

  if (btn.isPressed) {
    return res.json({ success: false, message: "الزر مضغوط بالفعل" })
  }

  btn.isPressed = true
  btn.pressedBy = name

  await btn.save()
  io.emit("update", btn)

  res.json({ success: true })
})

/* =========================
   RESET MANUAL
========================= */
app.post('/reset', async (req, res) => {
  const btn = await Button.findOne()

  btn.isPressed = false
  btn.pressedBy = ""

  await btn.save()
  io.emit("update", btn)

  res.json({ success: true })
})

/* =========================
   BAN 10 SECONDS
========================= */
app.post('/ban', async (req, res) => {
  const { name } = req.body
  const btn = await Button.findOne()

  if (!btn.disabledUsers) btn.disabledUsers = {}

  btn.disabledUsers[name] = Date.now() + 10000

  btn.markModified('disabledUsers')
  await btn.save()

  res.json({ success: true })
})

/* =========================
   AUTO RESET EVERY 5 SEC
========================= */
setInterval(async () => {
  const btn = await Button.findOne()
  if (!btn) return

  btn.isPressed = false
  btn.pressedBy = ""

  await btn.save()

  io.emit("update", btn)
  io.emit("resetSound")
}, 5000)

const PORT = process.env.PORT || 3000
server.listen(PORT, () => console.log("Server running")), () => console.log("Server running"))
