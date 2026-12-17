export const passwordRules = [
  { label: 'Поне 8 символа', test: (p) => p.length >= 8 },
  { label: 'Главна буква', test: (p) => /[A-ZА-Я]/.test(p) },
  { label: 'Малка буква', test: (p) => /[a-zа-я]/.test(p) },
  { label: 'Цифра', test: (p) => /\d/.test(p) },
  { label: 'Специален символ', test: (p) => /[^A-Za-zА-Яа-я0-9]/.test(p) },
]
export const isStrong = (p) => passwordRules.every((r) => r.test(p))
