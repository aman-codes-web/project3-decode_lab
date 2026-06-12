const argon2 = require('argon2');

async function hashPassword(password) {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1
  });
}

async function checkPassword(hash, password) {
  return argon2.verify(hash, password);
}

module.exports = { hashPassword, checkPassword };
