import { pluralCategory } from './format'

export const texts = {
  apiStatus: {
    title: 'Estado de la API',
    waiting: 'Comprobando la conexión…',
    up: 'La API responde.',
    toPublicPage: 'Ver la página pública',
    toSessionScreen: 'Ver la pantalla con sesión',
  },
  pageBar: {
    actions: 'Acciones',
  },
  brand: {
    name: 'noroadie',
    toGigs: 'noroadie, tus conciertos',
  },
  // What is done with a person's data, approved by David: copied from the two
  // comments of 25 December 2026 in #418. The photo of the contract does not say
  // it yet.
  privacy: {
    link: 'Qué hacemos con tus datos',
    // Next to the button, on each screen where a person's data is written.
    notice: {
      signIn:
        'David Vivó, responsable de noroadie, guarda tu correo para que puedas entrar. Puedes pedir verlo, corregirlo o borrarlo.',
      reply:
        'David Vivó, responsable de noroadie, guarda tu correo para avisarte si te eligen. Puedes pedir verlo, corregirlo o borrarlo.',
      createSheet:
        'David Vivó, responsable de noroadie, guarda estos datos para organizar el concierto. Puedes pedir verlos, corregirlos o borrarlos. Si son de otra persona, avísala antes.',
      who: 'David Vivó, responsable de noroadie, guarda tu nombre y tu papel para que se sepa quién dijo qué. Puedes pedir verlos, corregirlos o borrarlos.',
      acceptDeal:
        'David Vivó, responsable de noroadie, guarda tu nombre, tu correo y tu teléfono para este trato. Puedes pedir verlos, corregirlos o borrarlos.',
    },
    page: {
      title: 'Qué hacemos con tus datos',
      intro:
        'noroadie sirve para repartir el equipo de un concierto entre las bandas que tocan. Guardamos solo lo que hace falta para eso. No vendemos tus datos ni ponemos publicidad.',
      who: {
        title: 'Quién responde de ellos',
        text: 'David Vivó. Escríbele a',
        email: 'dvivoes@yahoo.es',
      },
      what: {
        title: 'Qué guardamos y para qué',
        points: [
          {
            lead: 'Tu correo,',
            rest: ' si te identificas o respondes a un «se busca»: para que entres y para avisarte. No se lo enseñamos a otros usuarios.',
          },
          {
            lead: 'El nombre y el teléfono de «A quién llamar»:',
            rest: ' para el día del concierto. Los ve quien tenga el enlace de la hoja y quien cierre un trato para ese concierto.',
          },
          {
            lead: 'Los nombres que se escriben en la hoja:',
            rest: ' para saber quién dijo qué. Los ve quien tenga el enlace.',
          },
          {
            lead: 'Lo acordado en un trato,',
            rest: ' con el nombre, el correo y el teléfono de quien alquila: para que las dos partes sepan a qué se comprometieron. El correo no se lo enseñamos a la otra parte. Lo demás solo lo ven ellas.',
          },
          {
            lead: 'La dirección de internet (IP) desde la que pides un código:',
            rest: ' para frenar abusos.',
          },
        ],
        basis:
          'Usamos tus datos para darte el servicio que pides. Los de otras personas que se escriben en la hoja, y la IP, por interés legítimo: organizar el concierto y frenar abusos.',
        required:
          'Sin correo no puedes entrar ni responder. Sin teléfono no puedes aceptar un trato.',
      },
      others: {
        title: 'Si otra persona escribió tus datos',
        text: 'Nos los dio quien rellenó la hoja del concierto. Tienes los mismos derechos que si los hubieras escrito tú. Si vas a escribir los de otra persona, avísala antes.',
      },
      howLong: {
        title: 'Cuánto tiempo',
        points: [
          {
            lead: 'La hoja, sus respuestas y sus tratos:',
            rest: ' un año después del concierto, por si hay que aclarar algo de un trato.',
          },
          {
            lead: 'El correo de una respuesta no elegida:',
            rest: ' hasta que se cierra el «se busca». Si nadie lo cierra, lo mismo que la hoja.',
          },
          { lead: 'La IP:', rest: ' dos días como mucho.' },
          {
            lead: 'El correo con el que entras:',
            rest: ' hasta que nos pidas borrarlo. Tu sesión se cierra sola a los 30 días sin usarla.',
          },
        ],
      },
      providers: {
        title: 'Quién más los toca',
        text: 'Las empresas que nos dan el servicio: Vercel (la web), Render y Neon (donde se procesan y se guardan los datos), Sentry (que nos avisa de los errores) y la que envía los correos. Algunas son de Estados Unidos y pueden tratar datos allí.',
      },
      rights: {
        title: 'Tus derechos',
        text: 'Escríbenos para ver tus datos, corregirlos, llevártelos, limitar su uso, oponerte a que los usemos o pedir que los borremos. Contestamos en un mes como máximo. Si crees que no lo hemos hecho bien, puedes reclamar ante la Agencia Española de Protección de Datos.',
      },
      browser: {
        title: 'Lo que se queda en tu navegador',
        text: 'Una cookie, solo para mantener tu sesión. También una copia de lo que has abierto, para leerlo sin cobertura. Si compartes el navegador, borra los datos de esta web al terminar. No hay cookies de publicidad ni de seguimiento.',
      },
      updated: 'Última actualización: 27 de diciembre de 2026',
    },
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
    backTo: { createSheet: 'Añadir un concierto' },
    code: {
      title: 'Mira tu correo',
      lockedTitle: 'Demasiados intentos',
      locked: 'Todo el mundo tiene su mal día. Prueba mañana, ¡nos vemos!',
      sentTo: 'Te hemos enviado un enlace y un código a:',
      useIt: 'Abre el enlace o escribe aquí el código. Valen 10 minutos.',
      label: 'Código de 6 cifras',
      wrong: (attemptsLeft: number) => {
        const left = () => {
          if (pluralCategory(attemptsLeft, 'es') === 'one')
            return `te queda ${String(attemptsLeft)} intento`
          return `te quedan ${String(attemptsLeft)} intentos`
        }
        return `Ese código no es. Míralo otra vez en el correo: ${left()}.`
      },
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
  gigs: {
    title: 'Tus conciertos',
    upcoming: 'Próximos',
    past: 'Pasados',
    // «4 de 5 resueltas»: how many of the pieces of the gig are solved.
    resolved: (resolved: number, total: number) => {
      if (pluralCategory(total, 'es') === 'one')
        return `${String(resolved)} de ${String(total)} resuelta`
      return `${String(resolved)} de ${String(total)} resueltas`
    },
    noPieces: 'Todavía sin piezas',
    // The label of the gig that has nothing missing, and the one of a gig that
    // misses some pieces.
    allSolved: 'Todo resuelto',
    missing: (missing: number) => {
      if (pluralCategory(missing, 'es') === 'one')
        return `Falta ${String(missing)}`
      return `Faltan ${String(missing)}`
    },
    // What is left to mark of a gig that is over: whether whoever rented the
    // piece did their part, and the label that says it is yet to be answered.
    didFulfil: (name: string) => `¿Cumplió ${name}?`,
    unmarked: 'Sin marcar',
    empty:
      'Todavía no tienes ninguno. Añade el primero y apunta qué se comparte esa noche y quién lo pone. Comencemos ya.',
    add: 'Añadir un concierto',
    // Provisional: it is not yet in contract-photo/gigs/gigs.md.
    loading: 'Cargando tu lista. La primera vez puede tardar un minuto.',
    failed:
      'No se han podido cargar tus conciertos. Comprueba la conexión y vuelve a intentarlo.',
    tryAgain: 'Volver a intentarlo',
  },
  gigSheet: {
    create: {
      title: 'Añadir un concierto',
      gigSection: 'El concierto',
      date: 'Día del concierto',
      venue: 'Sala',
      venueExample: 'Por ejemplo, la sala de siempre',
      city: 'Ciudad',
      cityExample: 'Por ejemplo, Vitoria-Gasteiz',
      address: 'Dirección',
      addressExample: 'Por ejemplo, Calle Mayor, 12',
      contactSection: 'A quién llamar',
      contactName: 'Nombre',
      contactNameExample: 'Por ejemplo, Ana',
      contactPhone: 'Teléfono',
      contactPhoneExample: 'Por ejemplo, 600 000 000',
      contactPhoneError:
        'A ese teléfono le falta o le sobra algo. Escríbelo con sus 9 cifras, como 611 111 111.',
      timesSection: 'Horarios',
      timesHelp: 'Si todavía no se saben, déjalos vacíos.',
      soundcheck: 'Prueba de sonido',
      gigTime: 'Concierto',
      end: 'Final',
      bandsSection: 'Las bandas del cartel',
      band: (position: number) => `Banda ${String(position)}`,
      bandExamples: ['Por ejemplo, tu banda', 'Por ejemplo, la banda de fuera'],
      addBand: 'Añadir otra banda',
      create: 'Añadir un concierto',
      creating: 'Añadiendo…',
      dateError: 'Elige el día del concierto.',
      venueError: 'Escribe el nombre de la sala.',
      cityError: 'Escribe la ciudad.',
      bandError: 'Escribe al menos una banda.',
      failed:
        'No se ha podido añadir el concierto. Lo escrito sigue aquí: vuelve a intentarlo.',
    },
    open: {
      // The title while the venue is not known: the one of the photo.
      title: 'La hoja del concierto',
      loading: 'Abriendo la hoja. La primera vez puede tardar un minuto.',
      failed:
        'No se ha podido cargar la hoja. Comprueba la conexión y vuelve a intentarlo.',
      tryAgain: 'Volver a intentarlo',
      labelled: (label: string, value: string) => `${label}: ${value}`,
      toDay: 'Lo que te toca',
      toLoadList: 'Ver la lista de carga',
    },
    pieces: {
      // The sentence that counts what is missing, read before the lists.
      missing: (missing: number, total: number) => {
        if (pluralCategory(missing, 'es') === 'one')
          return `Falta ${String(missing)} pieza de ${String(total)}. Queda faena.`
        return `Faltan ${String(missing)} piezas de ${String(total)}. Queda faena.`
      },
      allSolved: 'Todo resuelto. Mucha mierda.',
      noneTitle: 'Las piezas',
      none: 'Todavía no hay ninguna. Añade la primera: una pantalla de bajo, la batería, lo que vaya a compartirse. Comencemos ya.',
      uncoveredSection: 'Sin cubrir',
      solvedSection: 'Resueltas',
      add: 'Añadir una pieza',
      nobodyYet: 'Nadie la pone todavía',
      // Provisional: the photo does not say who brings a piece whose deal is
      // closed (#383).
      rented: 'La trae quien la alquila',
      providedBy: (band: string) => `La pone ${band}`,
      providedByVenue: 'La pone la sala',
      bringsOwn: (band: string) => `${band} trae el suyo`,
      status: {
        uncovered: 'Sin cubrir',
        covered: 'Cubierta',
        travels: 'Viaja',
        wanted: 'Se busca',
        unanswered: 'Nadie respondió',
      },
      // «Hasta el martes 15 de diciembre»: how long a wanted admits replies.
      until: (day: string) => `Hasta el ${day}`,
      // «Entra el plan B: Band A pone la pieza.»
      planBEnters: (what: string) => `Entra el plan B: ${what}.`,
      planB: {
        providedBy: (band: string) => `${band} pone la pieza`,
        providedByVenue: 'la sala pone la pieza',
        playedWith: (what: string) => `se toca con ${what}`,
        // A wanted from before the plan B was asked.
        none: 'sin plan B',
      },
    },
    loadList: {
      title: 'Lista de carga',
      band: 'De qué banda',
      carry: 'Cargáis',
      dontCarry: 'No cargáis',
      bringOwn: 'Traéis el vuestro',
      provideForAll: 'Lo ponéis para todo el cartel',
      providedBy: (band: string) => `La pone ${band}`,
      providedByVenue: 'Lo pone la sala',
      nothing: 'Nada. Todo lo que usáis lo pone otra banda o la sala.',
      noPieces:
        'La hoja todavía no tiene piezas. Cuando las tenga, aquí verás lo que os toca cargar.',
      failed:
        'No se ha podido cargar la lista. Comprueba la conexión y vuelve a intentarlo.',
      tryAgain: 'Volver a intentarlo',
    },
    // The notice of the gig sheet, the day and the load list: from when the data
    // are, with or without signal. «Leer sin cobertura», in
    // contract-photo/README.md.
    lastUpdated: {
      // «Actualizado hoy a las 12:40.» and «Actualizado ayer a las 19:10.»
      updated: (when: string, time: string) =>
        `Actualizado ${when} a las ${time}.`,
      // «Sin conexión. Esto es lo que había ayer a las 19:10; puede haber
      // cambiado.»
      offline: (when: string, time: string) =>
        `Sin conexión. Esto es lo que había ${when} a las ${time}; puede haber cambiado.`,
      yesterday: 'ayer',
      today: 'hoy',
      on: (day: string) => `el ${day}`,
    },
    day: {
      title: (day: string) => `Lo que toca el ${day}`,
      whatToCarry: 'Qué cargo',
      soundcheckAt: 'Pruebo a las',
      gigAt: 'Toco a las',
      whereToGo: 'Adónde voy',
      whoToCall: 'A quién llamo',
      toLoadList: 'Ver la lista de carga',
      toMap: 'Abrir en el mapa',
      toCall: 'Llamar',
      noTime: 'Sin hora todavía',
      failed:
        'No se ha podido cargar el día. Comprueba la conexión y vuelve a intentarlo.',
      tryAgain: 'Volver a intentarlo',
    },
    who: {
      title: '¿Quién eres?',
      text: 'Para que el resto del cartel sepa quién dice cada cosa. No necesitas correo ni contraseña.',
      name: 'Tu nombre',
      nameExample: 'Por ejemplo, Ana',
      band: 'Tu banda',
      chooseBand: 'Elige una banda',
      role: 'Tu papel en la banda',
      roleExample: 'Por ejemplo, batería',
      nameError: 'Escribe tu nombre.',
      bandError: 'Elige tu banda.',
      roleError: 'Escribe qué haces en la banda.',
      action: 'Ver la hoja',
    },
    choices: {
      title: 'Qué nos vale',
      action: 'Decir qué nos vale',
      answeringFor: (band: string) =>
        `Respondes por ${band}. Dilo pieza a pieza.`,
      providedBy: (band: string) => `La pone ${band}`,
      providedByVenue: 'Lo pone la sala',
      withSpecs: (who: string, specs: string) => `${who}. ${specs}`,
      nobodyYet: 'Nadie la pone todavía',
      accepts: 'Nos vale',
      bringsOwn: 'Traemos lo nuestro',
      // «Lo dijo Ana, batería, el 12 de diciembre.», or «hoy».
      saidBy: (who: string, when: string | null) =>
        when === null ? `Lo dijo ${who}.` : `Lo dijo ${who}, ${when}.`,
      today: 'hoy',
      on: (day: string) => `el ${day}`,
      noPieces: 'Todavía no hay piezas que decidir.',
      save: 'Guardar',
      saving: 'Guardando…',
      failed:
        'No se ha podido guardar. Lo marcado sigue aquí: vuelve a intentarlo.',
    },
    piece: {
      newTitle: 'Añadir una pieza',
      name: 'Qué pieza es',
      nameExample: 'Por ejemplo, pantalla de bajo',
      specs: 'Especificaciones',
      // A figure and its unit stay together when the line breaks.
      specsExample: 'Por ejemplo, 4×10, a 8\u00A0Ω',
      who: 'Quién la pone',
      nobody: 'Nadie todavía',
      // Provisional: the photo does not draw the piece with a closed deal (#383).
      rented: 'La trae quien la alquila',
      venue: 'La sala',
      nameError: 'Escribe qué pieza es.',
      save: 'Guardar',
      saving: 'Guardando…',
      failed:
        'No se ha podido guardar la pieza. Lo escrito sigue aquí: vuelve a intentarlo.',
      searchOutside: 'Si nadie del cartel la tiene, búscala fuera.',
      saveFirst: 'Guarda los cambios y podrás publicar el «se busca».',
      publishWanted: 'Publicar un «se busca»',
    },
    publish: {
      title: 'Publicar un «se busca»',
      whatSection: 'Lo que se busca',
      // «sábado 19 de diciembre, La sala, Vitoria-Gasteiz»
      where: (day: string, place: string) =>
        place === '' ? day : `${day}, ${place}`,
      whoSees:
        'Es lo que verá cualquiera que tenga el enlace. Nunca nombres ni teléfonos.',
      untilSection: 'Hasta cuándo',
      deadline: 'Fecha límite',
      deadlineHelp: 'Si ese día no hay trato, entra el plan B.',
      planBSection: 'Plan B',
      planBQuestion: '¿Qué pasa con la pieza si no hay trato?',
      planBProvides: 'La pone alguien del cartel o la sala',
      planBOther: 'Se toca con otra cosa',
      who: 'Quién la pone',
      chooseWho: 'Elige quién la pone',
      playedWith: 'Con qué se toca',
      deadlineMissing: 'Elige hasta cuándo se puede responder.',
      deadlineOutOfRange: 'Elige un día entre hoy y el del concierto.',
      planBMissing: 'Elige el plan B.',
      whoMissing: 'Elige quién pone la pieza.',
      playedWithMissing: 'Escribe con qué se toca.',
      publish: 'Publicar',
      publishing: 'Publicando…',
      failed:
        'No se ha podido publicar. Lo escrito sigue aquí: vuelve a intentarlo.',
    },
    wantedEdit: {
      title: 'Cambiar la fecha límite o el plan B',
      save: 'Guardar',
      saving: 'Guardando…',
      failed:
        'No se ha podido guardar. Lo escrito sigue aquí: vuelve a intentarlo.',
    },
    wanted: {
      // «Hasta el sábado 12 de diciembre.»
      until: (day: string) => `Hasta el ${day}.`,
      // «Plan B: Band A pone la pieza.»
      planB: (what: string) => `Plan B: ${what}.`,
      // «El plazo acabó el sábado 12 de diciembre.»
      over: (day: string) => `El plazo acabó el ${day}.`,
      margin: 'Si todavía hay margen, puedes volver a buscarla.',
      publishAnother: 'Publicar otro «se busca»',
      shareTitle: 'Que lo vea quien pueda tenerla',
      shareText:
        'Envía el enlace a gente de la ciudad. Verán la pieza, el día y la sala, y nada más.',
      share: 'Compartir el enlace',
      copied: 'Enlace copiado.',
      repliesTitle: 'Respuestas',
      chosenLabel: 'Elegida',
      repliesOne: '1 respuesta',
      repliesMany: (count: number) => `${String(count)} respuestas`,
      nobodyReplied: 'Todavía no ha respondido nadie.',
      // «40 €. Le conoce alguien del cartel»
      datum: (price: string, vouched: boolean) =>
        vouched ? `${price}. Le conoce alguien del cartel` : price,
      expired: 'Se acabó el plazo sin trato.',
      noMoreChoosing: 'Ya no se puede elegir ninguna.',
      close: 'Cerrar el «se busca» sin elegir',
      closeFailed:
        'No se ha podido cerrar. Sigue abierto: vuelve a intentarlo.',
      failed:
        'No se ha podido cargar el «se busca». Comprueba la conexión y vuelve a intentarlo.',
      tryAgain: 'Volver a intentarlo',
      // The link of the piece to its wanted.
      see: 'Ver el «se busca»',
      edit: 'Cambiar la fecha límite o el plan B',
    },
    replyDetail: {
      asks: 'Pide',
      theirPiece: 'Su pieza',
      vouched: 'Le conoce alguien del cartel.',
      expired: 'Se acabó el plazo sin trato. Ya no se puede elegir ninguna.',
      // «Le enviaremos el trato a su correo. Cuando lo acepte, verá a quién
      // llamar de tu hoja: Ana, 611 111 111.»
      whatHappens: (whoToCall: string) =>
        `Le enviaremos el trato a su correo. Cuando lo acepte, verá a quién llamar de tu hoja: ${whoToCall}.`,
      youAccept: (price: string, email: string) =>
        `Al elegirla, aceptas el trato por el cartel: le pagas tú los ${price} y respondes si algo se rompe. Queda registrado a tu nombre, con tu correo ${email} y la fecha de hoy.`,
      choose: 'Elegir esta respuesta',
      choosing: 'Eligiendo…',
      chosen:
        'La has elegido. Le hemos enviado el trato a su correo, y se cierra cuando lo acepte. Hasta entonces puedes retirar la elección o elegir otra; si lo haces, le avisaremos.',
      withdraw: 'Retirar la elección',
      declined: 'Quien respondió ya no puede llevarla. Elige otra respuesta.',
      failed:
        'No se ha podido elegir. Lo escrito sigue aquí: vuelve a intentarlo.',
      withdrawn: 'Has retirado la elección. Le hemos avisado por correo.',
      otherChosen:
        'Al elegirla, retiramos tu elección de la otra respuesta y se lo decimos por correo.',
    },
    replyWithdraw: {
      title: '¿Retirar la elección?',
      // «…de que ya no hace falta su pantalla de bajo, …»: «su», without an
      // article (question 219 of the plan).
      consequence: (piece: string) =>
        `Le avisaremos por correo de que ya no hace falta su ${piece}, y el enlace que le llegó dejará de valer. Después podrás elegir otra respuesta.`,
      withdraw: 'Retirar la elección',
      withdrawing: 'Retirando…',
      failed: 'No se ha podido retirar la elección. Vuelve a intentarlo.',
    },
    cover: {
      // «¿Cerrar el «se busca» sin elegir a nadie?»
      titleWithoutChoosing: '¿Cerrar el «se busca» sin elegir a nadie?',
      uncovered: 'La pieza se queda sin cubrir.',
      // «¿Dar la pieza por cubierta y cerrar el «se busca»?»
      title: '¿Dar la pieza por cubierta y cerrar el «se busca»?',
      providedBy: (band: string) => `La pone ${band}.`,
      providedByVenue: 'La pone la sala.',
      repliedOne:
        'La persona que respondió recibirá un correo que dice que ya no se busca.',
      repliedMany: (count: number) =>
        `Las ${String(count)} personas que respondieron recibirán un correo que dice que ya no se busca.`,
      irreversible: 'No se puede deshacer.',
      close: 'Cerrar el «se busca»',
      closing: 'Cerrando…',
      failed:
        'No se ha podido cerrar el «se busca». Sigue abierto: vuelve a intentarlo.',
    },
  },
  deal: {
    accept: {
      title: 'Te han elegido',
      // «Llevas tu pantalla de bajo a La sala, en Vitoria-Gasteiz, el sábado
      // 19 de diciembre. Cobras 40 € en mano.»
      deal: (
        piece: string,
        where: string | null,
        day: string,
        price: string,
      ) =>
        where === null
          ? `Llevas tu ${piece} el ${day}. Cobras ${price} en mano.`
          : `Llevas tu ${piece} a ${where}, el ${day}. Cobras ${price} en mano.`,
      piece: 'La pieza',
      handOver: 'Entrega y recogida',
      // «En La sala, Calle Mayor, 12, Vitoria-Gasteiz. Se entrega antes de la
      // prueba de sonido y se recoge al acabar. Las horas se fijan unos días
      // antes.»
      handOverWhere: (where: string) =>
        `En ${where}. Se entrega antes de la prueba de sonido y se recoge al acabar. Las horas se fijan unos días antes.`,
      money: 'El dinero',
      // «40 €, en mano al entregar.»
      inHand: (price: string) => `${price}, en mano al entregar.`,
      // «Te los paga Ana, que organiza.» A deal whose sheet names nobody is
      // not drawn.
      paidBy: (organizer: string | null) =>
        organizer === null
          ? 'Te los paga quien organiza.'
          : `Te los paga ${organizer}, que organiza.`,
      // «Si algo se rompe, responde Ana.»
      broken: (organizer: string | null) =>
        `Si algo se rompe, responde ${organizer ?? 'quien organiza'}.`,
      forTheDay: 'Para el día',
      name: 'Tu nombre',
      nameExample: 'Cómo quieres que te llamen',
      phone: 'Tu teléfono',
      phoneExample: '600 000 000',
      // «Solo lo verá Ana, que organiza, para el día del concierto.»
      onlyOrganizer: (name: string) =>
        `Solo lo verá ${name}, que organiza, para el día del concierto.`,
      signs: (email: string) =>
        `Al aceptar, el trato queda registrado a tu nombre, con tu correo ${email} y la fecha de hoy.`,
      accept: 'Aceptar el trato',
      accepting: 'Aceptando…',
      decline: 'No puedo llevarla',
      nameMissing:
        'Escribe tu nombre: así sabrá quien organiza a quién llamar.',
      phoneMissing:
        'Escribe tu teléfono: quien organiza lo necesita para el día.',
      phoneNotValid:
        'A ese teléfono le falta o le sobra algo. Escríbelo con sus 9 cifras, como 611 111 111.',
      withdrawn:
        'Este trato ya no está disponible: quien organiza ha elegido otra respuesta o ha retirado su elección. Gracias por echar un cable.',
      expired:
        'Se acabó el plazo para aceptar este trato. Ya no hace falta que hagas nada.',
      // «Le hemos dicho a Ana que no puedes llevarla. …»
      declined: (name: string) =>
        `Le hemos dicho a ${name} que no puedes llevarla. Ya no hace falta que hagas nada. Gracias por avisar.`,
      // «Sábado 19 de diciembre, en La sala, Vitoria-Gasteiz.»
      dayAndPlace: (day: string, where: string | null) =>
        where === null ? `${day}.` : `${day}, en ${where}.`,
      failed:
        'No se ha podido aceptar el trato. Lo escrito sigue aquí: vuelve a intentarlo.',
      // The one of contract-photo/deal/deal.md, «Aviso si no carga».
      loadFailed:
        'No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.',
      tryAgain: 'Volver a intentarlo',
    },
    // The page of the deal, contract-photo/deal/deal.md. Its failure notice and
    // its «Volver a intentarlo» are the ones of `accept`.
    page: {
      // Until the deal is read, and when it cannot be.
      title: 'El trato',
      closed: 'Cerrado',
      toReconfirm: 'Sin reconfirmar',
      reconfirmed: 'Reconfirmado',
      cancelled: 'Cancelado',
      // «Ana fijará las horas unos días antes, y te llegará un correo para
      // reconfirmarlas.» Without a name on the sheet, «Quien organiza».
      closedSupplier: (organizer: string) =>
        `${organizer} fijará las horas unos días antes, y te llegará un correo para reconfirmarlas.`,
      organizerUnnamed: 'Quien organiza',
      // «Fija los horarios para que Juan pueda reconfirmar.»
      closedOrganizer: (supplier: string) =>
        `Fija los horarios para que ${supplier} pueda reconfirmar.`,
      // «Reconfirma hasta el jueves 17 de diciembre. Si no, el trato se
      // cancela.»
      toReconfirmSupplier: (day: string) =>
        `Reconfirma hasta el ${day}. Si no, el trato se cancela.`,
      // «Juan puede reconfirmar hasta el jueves 17 de diciembre. Si no, el
      // trato se cancela y entra el plan B.»
      toReconfirmOrganizer: (supplier: string, day: string) =>
        `${supplier} puede reconfirmar hasta el ${day}. Si no, el trato se cancela y entra el plan B.`,
      // «Juan reconfirmó el miércoles 16 de diciembre.»
      reconfirmedOrganizer: (supplier: string, day: string) =>
        `${supplier} reconfirmó el ${day}.`,
      // «Ana ha cambiado la hora de recogida de tu pantalla de bajo.
      // Reconfirma la nueva, o cancela el trato si no puedes a esa hora.»
      deliveryChangedSupplier: (organizer: string, piece: string) =>
        `${organizer} ha cambiado la hora de entrega de tu ${piece}. Reconfirma la nueva, o cancela el trato si no puedes a esa hora.`,
      pickUpChangedSupplier: (organizer: string, piece: string) =>
        `${organizer} ha cambiado la hora de recogida de tu ${piece}. Reconfirma la nueva, o cancela el trato si no puedes a esa hora.`,
      bothChangedSupplier: (organizer: string, piece: string) =>
        `${organizer} ha cambiado las horas de entrega y de recogida de tu ${piece}. Reconfirma las nuevas, o cancela el trato si no puedes a esas horas.`,
      // «Has cambiado la hora a la que Juan recoge su pantalla de bajo, y
      // todavía no ha reconfirmado la nueva. Si no contesta, pégale un toque
      // por si acaso.»
      deliveryChangedOrganizer: (supplier: string, piece: string) =>
        `Has cambiado la hora a la que ${supplier} entrega su ${piece}, y todavía no ha reconfirmado la nueva. Si no contesta, pégale un toque por si acaso.`,
      pickUpChangedOrganizer: (supplier: string, piece: string) =>
        `Has cambiado la hora a la que ${supplier} recoge su ${piece}, y todavía no ha reconfirmado la nueva. Si no contesta, pégale un toque por si acaso.`,
      bothChangedOrganizer: (supplier: string, piece: string) =>
        `Has cambiado las horas a las que ${supplier} entrega y recoge su ${piece}, y todavía no ha reconfirmado las nuevas. Si no contesta, pégale un toque por si acaso.`,
      // The labels of the two times: whoever rents the piece brings it and
      // picks it up; whoever organizes reads when it comes and goes. One
      // o'clock, from 1:00 to 1:59, is said «a la» (question 261 of the plan).
      at: (oneOClock: boolean) => (oneOClock ? 'a la' : 'a las'),
      deliverSupplier: (at: string) => `Entregas ${at}`,
      pickUpSupplier: (at: string) => `Recoges ${at}`,
      deliverOrganizer: (at: string) => `Entrega ${at}`,
      pickUpOrganizer: (at: string) => `Recoge ${at}`,
      // The second paragraph while the deal opens, under «El trato».
      loading: 'Abriendo el trato. La primera vez puede tardar un minuto.',
      reconfirm: 'Reconfirmar',
      reconfirming: 'Reconfirmando…',
      reconfirmFailed: 'No se ha podido reconfirmar. Vuelve a intentarlo.',
      reconfirmOffline:
        'Sin conexión. Todavía no has reconfirmado: vuelve a intentarlo cuando la recuperes.',
      setTimes: 'Fijar los horarios',
      changeTimes: 'Cambiar los horarios',
      // «Juan trae su pantalla de bajo el sábado 19 de diciembre. Le pagas 40 €
      // en mano.»
      dealOrganizer: (supplier: string, piece: string, day: string) =>
        `${supplier} trae su ${piece} el ${day}.`,
      paidInHand: (price: string) => `Le pagas ${price} en mano.`,
      // «No reconfirmaste hasta el jueves 17 de diciembre y el trato se
      // canceló: ya no hace falta que lleves tu pantalla de bajo.»
      notReconfirmedSupplier: (day: string, piece: string) =>
        `No reconfirmaste hasta el ${day} y el trato se canceló: ya no hace falta que lleves tu ${piece}.`,
      // «Juan no reconfirmó hasta el jueves 17 de diciembre y el trato se
      // canceló: ya no trae su pantalla de bajo a La sala el sábado 19. Entra
      // el plan B: La primera banda pone la pieza.» Without a venue on the
      // sheet, «ya no trae su pantalla de bajo el sábado 19»; a wanted from
      // before the plan B was asked, «Entra el plan B.»
      notReconfirmedOrganizer: (
        supplier: string,
        day: string,
        piece: string,
        venue: string | null,
        gigDay: string,
        planB: string | null,
      ) => {
        const where = () => {
          if (venue === null) return ''
          return ` a ${venue}`
        }
        const enters = () => {
          if (planB === null) return 'Entra el plan B.'
          return planB
        }
        return `${supplier} no reconfirmó hasta el ${day} y el trato se canceló: ya no trae su ${piece}${where()} el ${gigDay}. ${enters()}`
      },
      organizerNextSteps:
        'La hoja y las listas de carga ya lo dicen. Avisa a las bandas del cartel. Si te da tiempo, puedes publicar otro «se busca».',
      publishAnother: 'Publicar otro «se busca»',
      forTheDay: 'Para el día',
      address: 'Dirección',
      toMap: 'Abrir en el mapa',
      // «Ana, que organiza» and «Juan, que alquila».
      organizerWho: (name: string) => `${name}, que organiza`,
      supplierWho: (name: string) => `${name}, que alquila`,
      toCall: 'Llamar',
      // «Todo lo acordado», the third level of the page.
      agreed: {
        title: 'Todo lo acordado',
        hint: 'La pieza, el dinero, la recogida y quién aceptó',
        piece: 'La pieza',
        handOver: 'Entrega y recogida',
        // «En La sala, Calle Mayor, 12, Vitoria-Gasteiz. Se entrega antes de
        // la prueba de sonido, a las 17:00, y se recoge al acabar, sobre las
        // 0:30.»
        where: (where: string) => `En ${where}. `,
        handOverAt: (delivery: string, pickup: string) =>
          `Se entrega antes de la prueba de sonido, ${delivery}, y se recoge al acabar, sobre ${pickup}.`,
        // Provisional: the photo does not quote it without times nor a place.
        handOverUntimed:
          'Se entrega antes de la prueba de sonido y se recoge al acabar. Las horas se fijan unos días antes.',
        // «a las 17:00», «la 1:00».
        at: (oneOClock: boolean, time: string) =>
          oneOClock ? `a la ${time}` : `a las ${time}`,
        about: (oneOClock: boolean, time: string) =>
          oneOClock ? `la ${time}` : `las ${time}`,
        money: 'El dinero',
        parties: 'Las dos partes',
        // «Alquila Juan. Por el cartel, Ana, que organiza.»
        rents: (supplier: string) => `Alquila ${supplier}.`,
        forTheLineup: (organizer: string) =>
          `Por el cartel, ${organizer}, que organiza.`,
        // «Se los pagas tú a Juan.», what whoever organizes reads.
        paidByYou: (supplier: string) => `Se los pagas tú a ${supplier}.`,
        youAnswer: 'Si algo se rompe, respondes tú.',
        // Provisional: the photo does not quote it without the name.
        forTheLineupUnnamed: 'Por el cartel, quien organiza.',
        vouched: (supplier: string) =>
          `Alguien del cartel conoce a ${supplier}.`,
        // «Ana lo aceptó el lunes 14 de diciembre a las 21:05, y Juan el
        // martes 15 a las 18:20.»
        accepted: (
          organizer: string,
          organizerDay: string,
          organizerAt: string,
          supplier: string,
          supplierDay: string,
          supplierAt: string,
        ) =>
          `${organizer} lo aceptó el ${organizerDay} ${organizerAt}, y ${supplier} el ${supplierDay} ${supplierAt}.`,
      },
    },
    // The page of the deal from the day after the gig, where each party says
    // whether the other one fulfilled it: contract-photo/deal-outcome/
    // deal-outcome.md. What the photo does not quote is provisional, and is
    // told in the ticket of its design (#384).
    outcome: {
      // «El concierto fue el sábado 19 de diciembre, en La sala. El trato:
      // llevar tu pantalla de bajo y cobrar 40 € en mano.»
      gigSupplier: (
        day: string,
        venue: string | null,
        piece: string,
        price: string,
      ) => {
        const where = () => {
          if (venue === null) return ''
          return `, en ${venue}`
        }
        return `El concierto fue el ${day}${where()}. El trato: llevar tu ${piece} y cobrar ${price} en mano.`
      },
      // «El concierto fue el sábado 19 de diciembre.»
      gigOrganizer: (day: string) => `El concierto fue el ${day}.`,
      // «El trato: Juan traía su pantalla de bajo y cobraba 40 € en mano.»
      dealOrganizer: (supplier: string, piece: string, price: string) =>
        `El trato: ${supplier} traía su ${piece} y cobraba ${price} en mano.`,
      questionSupplier: '¿Cumplió el cartel con lo acordado?',
      questionOrganizer: (supplier: string) =>
        `¿Cumplió ${supplier} con lo acordado?`,
      // What fulfilling is, for each party.
      whatIsSupplier: (price: string, piece: string) =>
        `Te pagaron los ${price} en mano y recogiste tu ${piece} tal como estaba.`,
      whatIsOrganizer: (piece: string) =>
        `Trajo su ${piece} a su hora y tal como dijo.`,
      fulfilled: 'Sí, cumplió',
      failed: 'No, falló',
      // «Se guarda con el trato. Ana no lo ve, ni nadie de fuera. No se puede
      // cambiar después.»
      promise: (other: string) =>
        `Se guarda con el trato. ${other} no lo ve, ni nadie de fuera. No se puede cambiar después.`,
      reasonsQuestion: '¿Qué falló? Marca todo lo que pasó.',
      note: 'Si quieres, cuenta qué pasó',
      choiceMissing: 'Elige una de las dos.',
      reasonsMissing: 'Marca al menos un motivo.',
      mark: 'Marcar el resultado',
      marking: 'Guardando…',
      markFailed: 'No se ha podido guardar el resultado. Vuelve a intentarlo.',
      // The reasons of whoever rents the piece, about the lineup, as they tick
      // them: question 193 of the plan.
      supplierReasons: {
        not_paid: 'No me pagaron lo acordado',
        piece_returned_damaged: 'Me devolvieron la pieza dañada',
        not_on_time: 'No estaban a la hora acordada',
        other: 'Otro motivo',
      },
      // And of whoever organizes, about whoever rents the piece.
      organizerReasons: {
        piece_not_brought: 'No trajo la pieza',
        arrived_late: 'Llegó tarde',
        piece_not_as_described: 'La pieza no era como la describió',
        piece_not_working: 'La pieza no funcionaba bien',
        other: 'Otro motivo',
      },
      // «Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente
      // seria.»
      markedFulfilledSupplier: (who: string, day: string) =>
        `Marcaste que ${who} cumplió${day}. Gente seria.`,
      markedFulfilledOrganizer: (who: string, day: string) =>
        `Marcaste que ${who} cumplió${day}. Así da gusto.`,
      // «Marcaste que el cartel falló, el domingo 20 de diciembre: no te
      // pagaron lo acordado, no estaban a la hora acordada y algo más.»
      markedFailed: (who: string, day: string, reasons: string) =>
        `Marcaste que ${who} falló${day}: ${reasons}.`,
      // With «Otro motivo» alone there is no reason to say.
      markedFailedOnly: (who: string, day: string) =>
        `Marcaste que ${who} falló${day}.`,
      // «Otro motivo», next to others, at the end of the sentence.
      somethingElse: 'algo más',
      wrote: (note: string) => `Escribiste: «${note}»`,
      onDay: (day: string) => `, el ${day}`,
      theLineup: 'el cartel',
      supplierReasonsInSentence: {
        not_paid: 'no te pagaron lo acordado',
        piece_returned_damaged: 'te devolvieron la pieza dañada',
        not_on_time: 'no estaban a la hora acordada',
      },
      organizerReasonsInSentence: {
        piece_not_brought: 'no trajo la pieza',
        arrived_late: 'llegó tarde',
        piece_not_as_described: 'la pieza no era como la describió',
        piece_not_working: 'la pieza no funcionaba bien',
      },
      and: ' y ',
    },
    // The form of the final times, contract-photo/deal-times/deal-times.md.
    times: {
      set: 'Fijar los horarios',
      // When the deal could not be loaded: its notice and its «Volver a
      // intentarlo» are the ones of `accept`.
      notLoaded: 'Los horarios',
      change: 'Cambiar los horarios',
      setting: 'Fijando…',
      // «Juan trae su pantalla de bajo a La sala el sábado 19 de diciembre.»
      sentence: (
        supplier: string,
        piece: string,
        venue: string | null,
        day: string,
      ) => {
        const where = () => {
          if (venue === null) return ''
          return ` a ${venue}`
        }
        return `${supplier} trae su ${piece}${where()} el ${day}.`
      },
      delivery: 'Entrega a las',
      pickup: 'Recogida a las',
      reconfirmUntil: 'Reconfirmar hasta el',
      // What the last day is for: «El último día en que el plan B todavía puede
      // entrar. Si ese día Juan no ha reconfirmado, el trato se cancela y entra
      // el plan B: se toca con la pantalla que hay en la sala.» A wanted from
      // before the plan B was asked ends at «el plan B».
      reconfirmUntilHelp: (supplier: string, planB: string | null) => {
        const what = () => {
          if (planB === null) return ''
          return `: ${planB}`
        }
        return `El último día en que el plan B todavía puede entrar. Si ese día ${supplier} no ha reconfirmado, el trato se cancela y entra el plan B${what()}.`
      },
      setConsequence: (supplier: string) =>
        `Al fijarlos, a ${supplier} le llega un correo para que reconfirme.`,
      changeConsequence: (supplier: string) =>
        `Al cambiarlos, a ${supplier} le llega otra vez el correo para que reconfirme, con las horas y el plazo nuevos.`,
      reconfirmedAlready: (supplier: string) =>
        `${supplier} ya reconfirmó estas horas. Si cambias alguna, le llega un correo y tiene que reconfirmar la nueva.`,
      notCancelled:
        'Si no contesta, el trato no se cancela: lo verás «Sin reconfirmar» y tendrás que pegarle un toque.',
      deliveryMissing: 'Pon la hora de entrega.',
      pickupMissing: 'Pon la hora de recogida.',
      // «Elige un día entre hoy y el sábado 19, el del concierto.»
      reconfirmUntilOutOfRange: (gigDay: string) =>
        `Elige un día entre hoy y el ${gigDay}, el del concierto.`,
      failed:
        'No se han podido fijar los horarios. Lo escrito sigue aquí: vuelve a intentarlo.',
    },
    decline: {
      // «¿No puedes llevar tu pantalla de bajo?»: «tu», without an article
      // (question 219 of the plan).
      title: (piece: string) => `¿No puedes llevar tu ${piece}?`,
      back: 'Te han elegido',
      consequence: (name: string) =>
        `Le avisaremos a ${name}, que organiza, para que elija otra respuesta. Este trato dejará de valer para ti.`,
      irreversible: 'No se puede deshacer.',
      decline: 'No puedo llevarla',
      declining: 'Avisando…',
      failed: (name: string) =>
        `No se ha podido avisar a ${name}. Vuelve a intentarlo.`,
    },
  },
  reply: {
    title: 'Responder',
    // «Para el sábado 19 de diciembre, en La sala, Vitoria-Gasteiz. Piden: 4×10, a 8 Ω.»
    whatFor: (day: string, where: string | null, specs: string | null) => {
      const place = () => {
        if (where === null) return ''
        return `, en ${where}`
      }
      const asks = () => {
        if (specs === null) return ''
        const end = specs.endsWith('.') ? '' : '.'
        return ` Piden: ${specs}${end}`
      }
      return `Para el ${day}${place()}.${asks()}`
    },
    piece: 'Qué pieza tienes',
    pieceExample: 'Por ejemplo, pantalla de bajo 4×10',
    specs: 'Especificaciones',
    specsExample: 'Modelo, medidas y estado',
    price: 'Cuánto pides',
    priceExample: '40',
    currency: '€',
    email: 'Tu correo',
    emailExample: 'Por ejemplo, ana@correo.es',
    emailWhy: 'No se lo enseñamos a otros usuarios.',
    vouchQuestion: '¿Te conocen?',
    vouch: 'Sí, alguien del cartel me conoce',
    pieceMissing: 'Escribe qué pieza tienes.',
    specsMissing: 'Escribe cómo es: modelo, medidas y estado.',
    priceMissing: 'Escribe cuánto pides, en euros.',
    emailMissing:
      'A ese correo le falta algo. Escríbelo entero, como nombre@correo.es.',
    send: 'Enviar la respuesta',
    sending: 'Enviando…',
    failed:
      'No se ha podido enviar la respuesta. Lo escrito sigue aquí: vuelve a intentarlo.',
    sent: {
      title: 'Respuesta enviada',
      thanks: 'Gracias por echar un cable.',
      whatNext:
        'Quien organiza el concierto la verá junto a las demás. Si te eligen, te avisamos en',
      meanwhile: 'Hasta entonces no tienes que hacer nada.',
      back: 'Volver al «se busca»',
    },
  },
  wantedPublic: {
    // Written in capitals by the style, so that a screen reader does not spell
    // it.
    wanted: 'Se busca',
    // «Sábado 19 de diciembre, en La sala.»
    dayAndVenue: (day: string, venue: string) => `${day}, en ${venue}.`,
    specs: 'Especificaciones',
    deadline: 'Se puede responder hasta',
    // «El sábado 12 de diciembre»
    deadlineDay: (day: string) => `El ${day}`,
    whatToDo:
      'Si tienes una y puedes llevarla a la sala, di cuál es y cuánto pides. No hace falta darse de alta.',
    reply: 'Responder',
    closedDeal: 'Ya hay trato. Este «se busca» está cerrado.',
    closedExpired: 'Se acabó el plazo para responder.',
    closedWithdrawn: 'Ya no se busca esta pieza.',
    // The title of the page, and what the card says to whoever cannot see it:
    // «Se busca Pantalla de bajo».
    title: (piece: string) => `Se busca ${piece}`,
    // «Se busca Pantalla de bajo, en Vitoria-Gasteiz, el sábado 19 de diciembre»
    cardAlt: (piece: string, city: string | null, day: string) => {
      if (city === null) return `Se busca ${piece}, el ${day}`
      return `Se busca ${piece}, en ${city}, el ${day}`
    },
  },
  // PROTOTYPE (#563), not to be merged: the cover, the accounts, the panels,
  // the reputation and the list of wanted. None of these texts is in the photo
  // of the contract: the prototype wrote them.
  prototype: {
    mark: 'Prototipo. Nada de esta pantalla está decidido todavía.',
    cover: {
      tabTitle: 'El equipo del concierto, repartido',
      title: 'El equipo del concierto, repartido antes de cargar la furgoneta',
      intro:
        'noroadie reparte entre las bandas de una noche quién pone la batería, los amplis y las pantallas. Y lo que falta, lo busca cerca de la sala.',
      how: {
        title: 'Cómo funciona',
        steps: [
          {
            lead: 'Se apunta el concierto.',
            rest: ' Quien organiza dice qué piezas hacen falta y qué banda pone cada una.',
          },
          {
            lead: 'Lo que falta sale como «se busca».',
            rest: ' Quien tenga esa pieza cerca responde con la suya y con su precio.',
          },
          {
            lead: 'Se cierra un trato.',
            rest: ' Y después del concierto cada parte dice si la otra cumplió.',
          },
        ],
      },
      account: {
        title: 'Organizas conciertos o alquilas tu equipo',
        text: 'Con tu cuenta llevas tus conciertos o tus respuestas desde un panel, y lo que cumples cuenta para tu reputación.',
        go: 'Entrar o registrarse',
      },
      board: {
        title: '¿Tienes equipo parado?',
        text: 'Mira qué piezas se buscan cerca de ti. Para mirar no hace falta cuenta.',
        go: 'Ver los «se busca»',
      },
      lineup: {
        title: 'Tocas esa noche',
        text: 'Si tu banda está en el cartel no necesitas cuenta: entra con el enlace de la hoja que te han pasado, o con el código que te llega al correo.',
        go: 'Entrar con un código',
      },
      reputation: {
        title: 'La reputación, sin estrellas',
        text: 'Quien organiza y quien alquila tienen cada uno la suya. Sale de lo que dice la otra parte al terminar cada trato, y solo tiene tres estados:',
      },
    },
    search: {
      title: 'Buscar un «se busca»',
      city: 'Ciudad',
      cityExample: 'Por ejemplo, Valencia',
      piece: 'Pieza',
      pieceExample: 'Por ejemplo, pantalla de bajo',
      go: 'Buscar',
      going: 'Buscando…',
    },
    board: {
      title: 'Se busca',
      intro:
        'Piezas que alguien necesita para un concierto. Si tienes una y puedes llevarla a la sala, entra y responde.',
      back: 'Portada',
      list: 'Los «se busca» abiertos',
      loading: 'Buscando lo que se busca.',
      failed:
        'No se ha podido cargar la lista. Comprueba la conexión y vuelve a intentarlo.',
      tryAgain: 'Volver a intentarlo',
      empty: 'Ahora mismo no hay ningún «se busca» abierto.',
      emptySearch:
        'No hay ningún «se busca» abierto con esa búsqueda. Prueba con otra ciudad o con menos letras.',
      seeAll: 'Ver todos',
      noCity: 'Sin ciudad',
      // «Valencia · viernes 22 de enero»
      where: (city: string, day: string) => `${city} · ${day}`,
      // «Hasta el 17 de enero»
      until: (day: string) => `Hasta el ${day}`,
      found: (count: number) => {
        if (pluralCategory(count, 'es') === 'one')
          return `${String(count)} «se busca» abierto`
        return `${String(count)} «se busca» abiertos`
      },
    },
    enter: {
      title: 'Entrar',
      back: 'Portada',
      intro:
        'Para quien organiza conciertos o alquila su equipo. Entra con tu correo y tu contraseña, o con tu cuenta de Google.',
      email: 'Tu correo',
      emailExample: 'Por ejemplo, ana@correo.es',
      emailError:
        'A ese correo le falta algo. Escríbelo entero, como nombre@correo.es.',
      password: 'Tu contraseña',
      passwordMissing: 'Escribe tu contraseña.',
      go: 'Entrar',
      going: 'Entrando…',
      google: 'Entrar con Google',
      wrong:
        'Ese correo o esa contraseña no son. Míralos otra vez. Si te registraste con Google, entra con Google.',
      failed:
        'No se ha podido entrar. Comprueba la conexión y vuelve a intentarlo.',
      noAccount: '¿Todavía no tienes cuenta?',
      register: 'Registrarte',
      withCode:
        'Si tocas en una banda del cartel, o solo quieres responder a un «se busca», no necesitas cuenta.',
      toCode: 'Entrar con un código',
    },
    register: {
      title: 'Registrarte',
      back: 'Entrar',
      role: '¿Para qué quieres la cuenta?',
      organizer: 'Organizo conciertos',
      supplier: 'Alquilo mi equipo',
      roleMissing: 'Di para qué la quieres.',
      organizerHelp:
        'Con tu cuenta apuntas tus conciertos, publicas los «se busca» y cierras los tratos.',
      supplierHelp:
        'Con tu cuenta dejas de ser un correo suelto: ves lo que se busca en tu zona y tus tratos cumplidos cuentan para tu reputación. Sin cuenta puedes seguir respondiendo con un código, como hasta ahora.',
      name: 'Tu nombre',
      nameHelp: 'El que verá la otra parte de un trato.',
      nameMissing: 'Escribe tu nombre.',
      email: 'Tu correo',
      emailExample: 'Por ejemplo, ana@correo.es',
      emailError:
        'A ese correo le falta algo. Escríbelo entero, como nombre@correo.es.',
      password: 'Una contraseña',
      passwordHelp: 'De 8 caracteres o más.',
      passwordShort: 'Es corta: necesita 8 caracteres o más.',
      zone: 'Tu zona',
      zoneHelp: 'La ciudad o la comarca a la que llevarías tus piezas.',
      zoneExample: 'Por ejemplo, Valencia',
      zoneMissing: 'Di a qué zona llevarías tus piezas.',
      go: 'Crear la cuenta',
      going: 'Creando la cuenta…',
      google: 'Registrarte con Google',
      exists:
        'Ese correo ya tiene cuenta. Entra con él, o usa otro para registrarte.',
      failed:
        'No se ha podido crear la cuenta. Lo escrito sigue aquí: vuelve a intentarlo.',
      hasAccount: '¿Ya tienes cuenta?',
      enter: 'Entrar',
    },
    google: {
      title: 'Entrar con Google',
      back: 'Entrar',
      simulated:
        'Esto es una simulación. Aquí se abriría la ventana de Google para elegir tu cuenta. No hay conexión con Google: escribe el correo con el que entrarías y se da por bueno.',
      email: 'Tu correo de Google',
      emailExample: 'Por ejemplo, ana@gmail.com',
      emailError:
        'A ese correo le falta algo. Escríbelo entero, como nombre@gmail.com.',
      name: 'Tu nombre',
      nameMissing: 'Escribe tu nombre.',
      firstTime:
        'Si es la primera vez que entras, se crea tu cuenta con lo que digas aquí. Si ya la tenías, entras en ella y no cambia nada.',
      go: 'Continuar',
      going: 'Entrando…',
      failed:
        'No se ha podido entrar. Comprueba la conexión y vuelve a intentarlo.',
    },
    panel: {
      title: 'Tu panel',
      // «Hola, Nela»
      hello: (name: string) => `Hola, ${name}`,
      loading: 'Abriendo tu panel.',
      failed:
        'No se ha podido abrir tu panel. Comprueba la conexión y vuelve a intentarlo.',
      tryAgain: 'Volver a intentarlo',
      noAccount: {
        title: 'Todavía no tienes cuenta',
        text: 'Has entrado con un código, y eso sigue valiendo para tocar esa noche o para responder a un «se busca». El panel es para quien organiza o alquila con cuenta.',
        register: 'Registrarte',
        toGigs: 'Ir a tus conciertos',
      },
      account: {
        title: 'Tu cuenta',
        asOrganizer: 'Organizas conciertos',
        asSupplier: 'Alquilas tu equipo',
        role: 'Para qué la usas',
        email: 'Correo',
        zone: 'Tu zona',
        entry: 'Cómo entras',
        withPassword: 'Con correo y contraseña',
        withGoogle: 'Con Google (simulado)',
        signOut: 'Salir',
        signingOut: 'Saliendo…',
      },
      reputation: {
        title: 'Tu reputación',
        how: 'Cómo se decide',
        rules: [
          'Cuenta lo que dice la otra parte al terminar cada trato: que cumpliste o que fallaste.',
          'Sube con cada trato cumplido. Con dos ya eres «De fiar».',
          'Baja con cada fallo, que pesa el doble: uno solo te deja «En entredicho».',
          'Solo cuentan tus cinco últimos tratos. Un fallo antiguo deja de pesar.',
          'Nadie pone estrellas ni escribe opiniones a la vista de todos.',
        ],
        none: 'Todavía no tienes ningún trato con resultado.',
        // «De tus últimos 3 tratos, 2 cumplidos y 1 fallado.»
        counts: (fulfilled: number, failed: number) => {
          const total = fulfilled + failed
          const deals = () => {
            if (pluralCategory(total, 'es') === 'one') return 'tu último trato'
            return `tus últimos ${String(total)} tratos`
          }
          const kept = () => {
            if (pluralCategory(fulfilled, 'es') === 'one')
              return `${String(fulfilled)} cumplido`
            return `${String(fulfilled)} cumplidos`
          }
          const broken = () => {
            if (pluralCategory(failed, 'es') === 'one')
              return `${String(failed)} fallado`
            return `${String(failed)} fallados`
          }
          return `De ${deals()}: ${kept()} y ${broken()}.`
        },
      },
      organizer: {
        title: 'Tus conciertos',
        loading: 'Cargando tus conciertos.',
        failed: 'No se han podido cargar tus conciertos.',
        empty:
          'Todavía no tienes ninguno. Añade el primero y apunta qué se comparte esa noche y quién lo pone.',
        upcoming: 'Próximos',
        add: 'Añadir un concierto',
        all: 'Ver todos tus conciertos',
        noCity: 'Concierto sin ciudad',
        resolved: (resolved: number, total: number) => {
          if (total === 0) return 'Todavía sin piezas'
          if (pluralCategory(total, 'es') === 'one')
            return `${String(resolved)} de ${String(total)} resuelta`
          return `${String(resolved)} de ${String(total)} resueltas`
        },
        allSolved: 'Todo resuelto',
        missing: 'Falta algo',
        // «2 conciertos ya pasados, 1 con el resultado por marcar.»
        past: (past: number, toMark: number) => {
          const gigs = () => {
            if (pluralCategory(past, 'es') === 'one')
              return `${String(past)} concierto ya pasado`
            return `${String(past)} conciertos ya pasados`
          }
          if (toMark === 0) return `${gigs()}.`
          return `${gigs()}, ${String(toMark)} con el resultado por marcar.`
        },
      },
      supplier: {
        zone: {
          // «Se busca en Valencia»
          title: (zone: string) => `Se busca en ${zone}`,
          loading: 'Buscando lo que se busca en tu zona.',
          failed: 'No se ha podido cargar lo que se busca en tu zona.',
          empty: 'Ahora mismo no se busca nada en tu zona.',
          all: 'Ver todos los «se busca»',
        },
        replies: {
          title: 'Tus respuestas',
          empty:
            'Todavía no has respondido a ningún «se busca». Cuando respondas con el correo de tu cuenta, saldrá aquí.',
          waiting: 'Sin elegir',
          deal: 'Hay trato',
        },
      },
    },
    reputation: {
      trusted: {
        word: 'De fiar',
        text: 'Quien ha cerrado tratos contigo dice que cumples.',
        brief: 'Sus últimos tratos se cumplieron.',
      },
      unknown: {
        word: 'Por conocer',
        text: 'Todavía no hay tratos terminados suficientes para decir nada de ti. No es malo: es que eres nuevo, o vas a la par.',
        brief:
          'Sin tratos suficientes todavía, o con tantos cumplidos como fallos pesan.',
      },
      questioned: {
        word: 'En entredicho',
        text: 'En alguno de tus últimos tratos la otra parte dijo que fallaste. Se arregla cumpliendo los siguientes.',
        brief: 'En sus últimos tratos pesa más lo que falló.',
      },
    },
    tour: {
      title: 'Qué recorrer',
      intro:
        'El prototipo de la carta de iteración, punto por punto. Es para reaccionar: nada de aquí está decidido.',
      loading: {
        title: 'La espera',
        text: 'El isotipo es el indicador de carga. La aguja va del 1 al 10 de un mando de verdad y vuelve. Está puesto en todas las esperas de página.',
        sample: 'Esto es lo que se ve mientras algo carga.',
      },
      points: {
        title: 'Los puntos de la petición',
        cover: 'La portada sin sesión',
        board: 'La lista de «se busca», con su buscador',
        enter: 'Entrar con correo y contraseña, o con Google',
        register: 'Registrarte, como quien organiza o como quien alquila',
        panel: 'El panel, con la reputación',
        code: 'Entrar con un código, como hasta ahora',
      },
      accounts: {
        title: 'Las cuentas de ejemplo',
        text: 'Hay una por papel y por estado de la reputación. Todas terminan en @ejemplo.test y tienen la misma contraseña: prototipo-563.',
        list: [
          'organiza-bien, «De fiar»',
          'organiza-nueva, «Por conocer»',
          'organiza-mal, «En entredicho»',
          'alquila-bien, «De fiar», en Valencia',
          'alquila-nuevo, «Por conocer», en Murcia',
          'alquila-mal, «En entredicho», en Alicante',
        ],
      },
    },
  },
}
