const USUARIO = "panaderia";
const CLAVE = "12345";
let captchaGenerado = "";

// Generar CAPTCHA aleatorio
function generarCaptcha() {
    let caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    captchaGenerado = "";

    for (let i = 0; i < 5; i++) {
        captchaGenerado += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }

    document.getElementById("captcha").textContent = captchaGenerado;
}

generarCaptcha(); // Genera el primer captcha

// Validar Login
function iniciarSesion(event) {
    event.preventDefault();

    const usuario = document.getElementById("usuario").value;
    const clave = document.getElementById("clave").value;
    const captchaIngresado = document.getElementById("captchaIngresado").value;
    const mensaje = document.getElementById("mensaje");

    if (captchaIngresado !== captchaGenerado) {
        mensaje.textContent = "❌ Captcha incorrecto.";
        generarCaptcha();
        return false;
    }

    if (usuario === USUARIO && clave === CLAVE) {
        mensaje.style.color = "green";
        mensaje.textContent = "✔ Acceso permitido. Redirigiendo...";

        setTimeout(() => {
            window.location.href = "index.html";
        }, 1500);

        return true;
    } else {
        mensaje.textContent = "❌ Usuario o contraseña incorrectos.";
        return false;
    }
}