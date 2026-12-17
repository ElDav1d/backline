import { pluralCategory } from './format'

export const texts = {
  apiStatus: {
    title: 'Estado de la API',
    waiting: 'Comprobando la conexión…',
    up: 'La API responde.',
    toPublicPage: 'Ver la página pública',
    toSessionScreen: 'Ver la pantalla con sesión',
  },
  brand: {
    name: 'bookliner',
    toGigs: 'bookliner, tus conciertos',
  },
  signIn: {
    title: 'Identifícate',
    intro:
      'Escribe tu correo y te enviamos un enlace y un código para entrar. No necesitas contraseña.',
    emailLabel: 'Tu correo',
    emailExample: 'Por ejemplo, ana@correo.es',
    emailError:
      'A ese correo le falta algo. Escríbelo entero, como nombre@correo.es.',
    send: 'Enviar',
    sending: 'Enviando…',
    slow: 'Está tardando más de lo normal. Puede llevar un minuto: no tienes que hacer nada.',
    sendFailed:
      'No hemos podido enviarte el correo. Lo escrito sigue aquí: vuelve a intentarlo.',
    code: {
      title: 'Mira tu correo',
      sentTo: 'Te hemos enviado un enlace y un código a:',
      useIt: 'Abre el enlace o escribe aquí el código. Valen 10 minutos.',
      label: 'Código de 6 cifras',
      wrong: (attemptsLeft: number) =>
        `Ese código no es. Míralo otra vez en el correo: ${
          pluralCategory(attemptsLeft, 'es') === 'one'
            ? `te queda ${String(attemptsLeft)} intento`
            : `te quedan ${String(attemptsLeft)} intentos`
        }.`,
      expired: 'Ese código ya no vale. Pide otro con «Enviar otro».',
      sendAnother: 'Enviar otro',
      enter: 'Entrar',
      entering: 'Entrando…',
      resent: 'Te hemos enviado otro código. El anterior ya no vale.',
    },
    link: {
      title: 'Entrar',
      expiredTitle: 'El enlace ya no vale',
      enter: 'Entrar',
      entering: 'Entrando…',
      expired: 'Han pasado más de 10 minutos o ya se usó. Pide otro.',
      askAnother: 'Pedir otro enlace',
    },
  },
}
