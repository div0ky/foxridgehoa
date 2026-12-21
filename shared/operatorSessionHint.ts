// Non-HttpOnly presence hint so public ISR pages stay cookie-free while
// signed-in operators still restore their session on hydration. Never grants access.
export const OPERATOR_SESSION_HINT_COOKIE = 'foxridge_operator_session'
