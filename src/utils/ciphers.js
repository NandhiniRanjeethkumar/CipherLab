export function caesarCipher(text, shift, direction = 1) {
  const normalizedShift = ((Number(shift) * direction) % 26 + 26) % 26

  return [...text]
    .map((character) => {
      const code = character.charCodeAt(0)
      const isUpper = code >= 65 && code <= 90
      const isLower = code >= 97 && code <= 122

      if (!isUpper && !isLower) return character
      const base = isUpper ? 65 : 97
      return String.fromCharCode(((code - base + normalizedShift) % 26) + base)
    })
    .join('')
}

export function vigenereCipher(text, keyword, direction = 1) {
  const shifts = [...keyword.toUpperCase()]
    .filter((character) => character >= 'A' && character <= 'Z')
    .map((character) => character.charCodeAt(0) - 65)
  if (!shifts.length) return text
  let keyIndex = 0

  return [...text]
    .map((character) => {
      const code = character.charCodeAt(0)
      const isUpper = code >= 65 && code <= 90
      const isLower = code >= 97 && code <= 122

      if (!isUpper && !isLower) return character
      const base = isUpper ? 65 : 97
      const shift = shifts[keyIndex % shifts.length] * direction
      keyIndex += 1
      return String.fromCharCode(((code - base + shift + 26) % 26) + base)
    })
    .join('')
}
