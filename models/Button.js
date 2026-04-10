const mongoose = require('mongoose')

const ButtonSchema = new mongoose.Schema({
  isPressed: { type: Boolean, default: false },
  pressedBy: { type: String, default: "" },
  disabledUsers: { type: Object, default: {} }
})

module.exports = mongoose.model('Button', ButtonSchema)