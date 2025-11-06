const functions = require("firebase-functions");
const admin = require("firebase-admin");
const axios = require("axios");

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 *  verifyManagerPassword
 *
 * Essa Cloud Function recebe "email" e "password" enviados pelo Flutter
 * e verifica se as credenciais estão corretas usando a REST API do Firebase Auth.
 *
 * Caso a senha esteja correta:
 *    ✅ Retorna success: true e o UID do usuário
 *
 * Caso esteja incorreta:
 *     success: false + mensagem amigável
 */

exports.verifyManagerPassword = functions.https.onCall(async (data, context) => {
 try {

    // ✅ Aceita dados de diferentes formatos (prevenção de erro no Flutter Web)
    const email = data?.email || data?.data?.email;
    const password = data?.password || data?.data?.password;

    console.log("📦 Data object keys recebidas:", Object.keys(data || {}));
    console.log("📧 Email recebido:", email);
    console.log("🔐 Password recebido:", password ? "***" : "VAZIO");

    // ✅ Validação básica
    if (!email || !password) {
      console.log("❌ Email ou senha não enviados");
      return { success: false, message: "Email e senha são obrigatórios." };
    }

    // ✅ Sua API Key do Firebase usada na API REST
    const apiKey = "AIzaSyAPquPVm-9dVpQ2blj9VghgfaPqts3QjzU";

    console.log("🌐 Tentando autenticar o gerente no Firebase Auth...");

    // ✅ Autentica usando a REST API do Firebase Auth
    const response = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
      {
        email,
        password,
        returnSecureToken: true,
      }
    );

    // ✅ Sucesso — senha correta
    console.log("✅ Login bem-sucedido! UID:", response.data.localId);

    return {
      success: true,
      uid: response.data.localId,
    };

  } catch (error) {

    // ✅ Pega mensagem detalhada enviada pela API
    const errMsg = error.response?.data?.error?.message || error.message;

    console.error("❌ Erro detectado:", errMsg);

    // ✅ Mensagem padrão
    let message = "Erro ao validar credenciais.";

    // ✅ Traduções amigáveis
    if (errMsg.includes("INVALID_PASSWORD")) message = "Senha incorreta.";
    if (errMsg.includes("EMAIL_NOT_FOUND")) message = "Conta não encontrada.";
    if (errMsg.includes("INVALID_LOGIN_CREDENTIALS")) message = "Credenciais inválidas.";

    return {
      success: false,
      message,
    };
  }
});