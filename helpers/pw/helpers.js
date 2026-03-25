/**
 * pw helpers — low-level Playwright utilities.
 * Import: const hlpPW = require('../../helpers/pw/helpers.js')
 */

function getRandomLetters(length) {
  const chars = 'abcdefghijklmnopqrstuvwxyz'
  let result = ''
  while (result.length < length) result += chars[Math.floor(Math.random() * chars.length)]
  return result
}

function getRandomNumber() {
  return Date.now()
}

module.exports = {
  getRandomLetters,
  getRandomNumber,
}
