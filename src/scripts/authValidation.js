export function validateAuthFields({ email, password, username, isEmailValid, isRegisterMode }) {
    if (!email || !password) {
        return "Заполни электронную почту и пароль.";
    }

    if (!isEmailValid) {
        return "Введи корректный адрес электронной почты.";
    }

    if (isRegisterMode && !username) {
        return "Введи имя пользователя.";
    }

    return null;
}
