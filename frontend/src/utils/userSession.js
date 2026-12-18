export const saveUserSession = (token, user) => {
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
}

export const getUserSession = () => ({
  token: localStorage.getItem('token'),
  user: (() => {
    try {
      return JSON.parse(localStorage.getItem('user'))
    } catch {
      return null
    }
  })(),
})

export const clearUserSession = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}