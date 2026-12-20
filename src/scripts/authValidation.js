import { t } from "./i18n.js";

export function validateAuthFields({ email, password, username, isEmailValid, isRegisterMode }) {
    if (!email || !password) {
        return t("auth.fillEmailPassword");
    }

    if (!isEmailValid) {
        return t("auth.invalidEmail");
    }

    if (isRegisterMode && !username) {
        return t("auth.enterUsername");
    }

    return null;
}