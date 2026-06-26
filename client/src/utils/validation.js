const EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/

export const MIN_PASSWORD_LENGTH = 8
export const MAX_PASSWORD_LENGTH = 20

export const validateEmail = (email) => {
  if (!email || !EMAIL_REGEX.test(String(email).trim())) {
    return '올바른 이메일 형식이 아닙니다.'
  }

  return null
}

export const validatePassword = (password) => {
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    return `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이어야 합니다.`
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    return `비밀번호는 ${MAX_PASSWORD_LENGTH}자 이하여야 합니다.`
  }

  return null
}

export const validateSignupForm = ({ email, password }) => {
  const errors = []

  const emailError = validateEmail(email)
  if (emailError) errors.push(emailError)

  const passwordError = validatePassword(password)
  if (passwordError) errors.push(passwordError)

  return errors
}
