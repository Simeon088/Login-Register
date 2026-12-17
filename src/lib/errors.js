const messages = {
  'auth/email-already-in-use': 'Има акаунт с този имейл. Влез или възстанови паролата си.',
  'auth/invalid-email': 'Въведи валиден имейл адрес.',
  'auth/weak-password': 'Паролата е твърде слаба.',
  'auth/password-does-not-meet-requirements': 'Паролата не отговаря на изискванията.',
  'auth/invalid-credential': 'Грешен имейл или парола.',
  'auth/wrong-password': 'Грешен имейл или парола.',
  'auth/user-not-found': 'Грешен имейл или парола.',
  'auth/too-many-requests': 'Твърде много опити. Изчакай малко и опитай пак.',
  'auth/network-request-failed': 'Няма връзка със сървъра. Провери интернета.',
  'auth/expired-action-code': 'Линкът е изтекъл. Поискай нов.',
  'auth/invalid-action-code': 'Линкът е невалиден или вече е използван.',
  'captcha-failed': 'Проверката за роботи не мина. Опитай пак.',
  'password-pwned': 'Тази парола е изтичала в интернет. Избери друга.',
  'permission-denied': 'Нямаш права за това действие.',
}
export const authError = (code) => messages[code] ?? `Нещо се обърка (${code}). Опитай пак.`
