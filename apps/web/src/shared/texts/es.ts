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
    // The name of what the person was doing, for the link back.
    backTo: { createSheet: 'Crear la hoja' },
    code: {
      title: 'Mira tu correo',
      lockedTitle: 'Demasiados intentos',
      locked: 'Todo el mundo tiene su mal día. Prueba mañana, ¡nos vemos!',
      sentTo: 'Te hemos enviado un enlace y un código a:',
      useIt: 'Abre el enlace o escribe aquí el código. Valen 10 minutos.',
      label: 'Código de 6 cifras',
      wrong: (attemptsLeft: number) =>
        `Ese código no es. Míralo otra vez en el correo: ${
          pluralCategory(attemptsLeft, 'es') === 'one'
            ? `te queda ${String(attemptsLeft)} intento`
            : `te quedan ${String(attemptsLeft)} intentos`
        }.`,
      incomplete: 'Faltan cifras: el código tiene 6.',
      expired: 'Ese código ya no vale. Pide otro con «Enviar otro».',
      sendAnother: 'Enviar otro',
      sendingAnother: 'Enviando…',
      enterFailed:
        'No se ha podido entrar. Comprueba la conexión y vuelve a intentarlo.',
      sendAnotherFailed:
        'No hemos podido enviarte otro código. Vuelve a intentarlo más tarde.',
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
  gigSheet: {
    create: {
      title: 'Crear la hoja',
      gigSection: 'El concierto',
      date: 'Día del concierto',
      venue: 'Sala',
      venueExample: 'Por ejemplo, la sala de siempre',
      address: 'Dirección',
      addressExample: 'Por ejemplo, Calle Mayor, 12',
      contactSection: 'A quién llamar',
      contactName: 'Nombre',
      contactNameExample: 'Por ejemplo, Ana',
      contactPhone: 'Teléfono',
      contactPhoneExample: 'Por ejemplo, 600 000 000',
      timesSection: 'Horarios',
      timesHelp: 'Si todavía no se saben, déjalos vacíos.',
      soundcheck: 'Prueba de sonido',
      gigTime: 'Concierto',
      end: 'Final',
      bandsSection: 'Las bandas del cartel',
      band: (position: number) => `Banda ${String(position)}`,
      bandExamples: ['Por ejemplo, tu banda', 'Por ejemplo, la banda de fuera'],
      addBand: 'Añadir otra banda',
      create: 'Crear la hoja',
      creating: 'Creando…',
      dateError: 'Elige el día del concierto.',
      venueError: 'Escribe el nombre de la sala.',
      bandError: 'Escribe al menos una banda.',
      failed:
        'No se ha podido crear la hoja. Lo escrito sigue aquí: vuelve a intentarlo.',
    },
    open: {
      // The title while the venue is not known: the one of the photo.
      title: 'La hoja del concierto',
      loading: 'Abriendo la hoja. La primera vez puede tardar un minuto.',
      failed:
        'No se ha podido cargar la hoja. Comprueba la conexión y vuelve a intentarlo.',
      tryAgain: 'Volver a intentarlo',
      labelled: (label: string, value: string) => `${label}: ${value}`,
    },
  },
}
