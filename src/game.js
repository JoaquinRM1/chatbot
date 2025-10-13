// Generador
export function newSecret(len = 6, alphabet = "0123456789") {
  let s = "";
  for (let i = 0; i < len; i++) {
    s += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return s;
}

export function score(guess, secret) {
  const n = secret.length;
  let blacks = 0;
  const secretCount = {};
  const guessCount = {};

  for (let i = 0; i < n; i++) {
    if (guess[i] === secret[i]) {
      blacks++;
    } else {
      secretCount[secret[i]] = (secretCount[secret[i]] || 0) + 1;
      guessCount[guess[i]] = (guessCount[guess[i]] || 0) + 1;
    }
  }

  let whites = 0;
  for (const d in guessCount) {
    whites += Math.min(guessCount[d] || 0, secretCount[d] || 0);
  }
  return { blacks, whites };
}
