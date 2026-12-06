type LocalizedText = { de: string; fr: string };
export type DrivingStep = { title: LocalizedText; text: LocalizedText; banner?: LocalizedText; links?: readonly { href: string; label: LocalizedText }[] };

// Same verified sequence for the home timeline and the Auto information page.
export const DRIVING_STEPS: readonly DrivingStep[] = [
  {
    "title": {
      "de": "Sehtest und Unterlagen vorbereiten",
      "fr": "Préparer le test de vue et les documents"
    },
    "text": {
      "de": "Lass deinen Sehtest bei einer berechtigten Fachperson machen und bereite ein Passfoto sowie die verlangten Unterlagen vor. Der Sehtest darf bei der Gesuchseinreichung höchstens 24 Monate alt sein.",
      "fr": "Fais contrôler ta vue auprès d’une personne habilitée et prépare une photo ainsi que les documents demandés. Le test de vue doit dater de moins de 24 mois au dépôt de la demande."
    },
    "links": [
      {
        "href": "https://www.svsa.sid.be.ch/de/start/lernfahrer/lernfahrausweis/",
        "label": {
          "de": "Welche Unterlagen du brauchst",
          "fr": "Les documents dont tu as besoin"
        }
      }
    ]
  },
  {
    "title": {
      "de": "Nothelferkurs besuchen",
      "fr": "Suivre le cours de premiers secours"
    },
    "text": {
      "de": "Lerne Erste Hilfe für den Strassenverkehr. Beim erstmaligen Erwerb der Kategorie B brauchst du grundsätzlich den Kursnachweis für dein Gesuch.",
      "fr": "Apprends les gestes de premiers secours. Pour un premier permis de catégorie B, l’attestation est en principe nécessaire pour ta demande."
    },
    "links": [
      {
        "href": "/nothelferkurs",
        "label": {
          "de": "Zum Nothelferkurs",
          "fr": "Vers le cours de premiers secours"
        }
      }
    ]
  },
  {
    "title": {
      "de": "Gesuch für den Lernfahrausweis einreichen",
      "fr": "Déposer la demande de permis d’élève"
    },
    "text": {
      "de": "Fülle das Gesuch des Kantons Bern aus. Beim ersten Gesuch ist die persönliche Einreichung zur Identitätsprüfung erforderlich: etwa bei der Gemeinde, Polizei oder dem SVSA.",
      "fr": "Remplis le formulaire du canton de Berne. La première demande doit être déposée personnellement pour vérifier ton identité, par exemple à la commune, à la police ou à l’OVN."
    },
    "links": [
      {
        "href": "https://www.edocinternet.apps.be.ch/edocinternet/de/edoc",
        "label": {
          "de": "Gesuch online ausfüllen",
          "fr": "Remplir la demande en ligne"
        }
      }
    ]
  },
  {
    "title": {
      "de": "Theorieprüfung vorbereiten und bestehen",
      "fr": "Préparer et réussir l’examen théorique"
    },
    "text": {
      "de": "Übe Verkehrsregeln und Gefahrenerkennung. Nach der Zulassung meldest du dich zur Theorieprüfung an. Ab 1. Januar 2027 muss der VKU grundsätzlich schon davor absolviert werden: es gelten Übergangsbestimmungen. Ab 2027 umfasst die Basistheorieprüfung 55 Fragen, inklusive VKU-Inhalten.",
      "fr": "Révise les règles et la reconnaissance des dangers, puis inscris-toi après ton admission. Dès le 1er janvier 2027, l’ECR doit en principe être suivi avant la théorie: des dispositions transitoires s’appliquent. Dès 2027, l’examen théorique de base comprend 55 questions, avec des contenus de l’ECR."
    },
    "banner": {
      "de": "Ab 2027: 55 Fragen inkl. VKU",
      "fr": "Dès 2027: 55 questions, ECR inclus"
    }
  },
  {
    "title": {
      "de": "Lernfahrausweis erhalten",
      "fr": "Recevoir le permis d’élève"
    },
    "text": {
      "de": "Nach bestandener Theorie erhältst du den Lernfahrausweis. Für Kategorie B ist das ab 17 Jahren möglich: der Ausweis gilt 24 Monate.",
      "fr": "Après la réussite de la théorie, tu reçois le permis d’élève. Pour la catégorie B, il est possible dès 17 ans et valable 24 mois."
    }
  },
  {
    "title": {
      "de": "Fahrstunden starten",
      "fr": "Commencer les leçons de conduite"
    },
    "text": {
      "de": "Jetzt geht es ans praktische Lernen: vom Kennenlernen des Fahrzeugs bis zum selbstständigen Fahren. Wir stimmen die Lektionen auf deinen Lernstand ab.",
      "fr": "Place à la pratique: découvrir le véhicule et apprendre à conduire de manière autonome. Les leçons sont adaptées à ton niveau."
    },
    "links": [
      {
        "href": "/fahrstunde",
        "label": {
          "de": "Fahrstunden kennenlernen",
          "fr": "Découvrir les leçons de conduite"
        }
      }
    ]
  },
  {
    "title": {
      "de": "VKU absolvieren",
      "fr": "Suivre l’ECR"
    },
    "text": {
      "de": "Im Verkehrskundeunterricht vertiefst du dein Verständnis für sicheres Fahren. Bis Ende 2026 gehört er zur Vorbereitung auf die praktische Prüfung: ab 2027 grundsätzlich vor die Theorieprüfung.",
      "fr": "Le cours de sensibilisation approfondit ta compréhension de la sécurité routière. Jusqu’à fin 2026, il prépare à l’examen pratique: dès 2027, il précède en principe la théorie."
    },
    "links": [
      {
        "href": "/vku",
        "label": {
          "de": "Zum VKU",
          "fr": "Vers l’ECR"
        }
      }
    ],
    "banner": {
      "de": "Ab 2027: vor der Theorie",
      "fr": "Dès 2027: avant la théorie"
    }
  },
  {
    "title": {
      "de": "Praktische Prüfung ablegen",
      "fr": "Passer l’examen pratique"
    },
    "text": {
      "de": "Wenn du sicher fährst, planen wir die Prüfung. Wer den Lernfahrausweis vor dem 20. Geburtstag erhält, muss grundsätzlich eine Lernphase von zwölf Monaten einhalten.",
      "fr": "Quand tu conduis avec assurance, nous préparons l’examen. Si tu obtiens le permis d’élève avant tes 20 ans, une phase d’apprentissage de douze mois est en principe obligatoire."
    }
  },
  {
    "title": {
      "de": "Führerausweis auf Probe und WAB",
      "fr": "Permis à l’essai et formation complémentaire"
    },
    "text": {
      "de": "Nach bestandener Prüfung beginnt die dreijährige Probezeit. Besuche den obligatorischen Weiterausbildungskurs innerhalb der ersten zwölf Monate.",
      "fr": "Après l’examen commence une période d’essai de trois ans. Suis la formation complémentaire obligatoire dans les douze premiers mois."
    },
    "links": [
      {
        "href": "https://www.svsa.sid.be.ch/de/start/fuehrerausweise/rund-um-fuehrerausweis/fuehrerausweis-auf-probe.html",
        "label": {
          "de": "Informationen zur Probezeit und WAB",
          "fr": "Informations sur la période d’essai et la formation complémentaire"
        }
      }
    ]
  }
];

export const DRIVING_RULE_NOTE = {
  "title": {
    "de": "Ab 2027: VKU vor der Theorie",
    "fr": "Dès 2027: ECR avant la théorie"
  },
  "text": {
    "de": "Sehtest und Nothelferkurs kannst du in beliebiger Reihenfolge vorbereiten: beides muss für das erste Gesuch vorliegen. Der dargestellte Ablauf gilt für den Einstieg bis Ende 2026. Ab 1. Januar 2027 muss der VKU grundsätzlich vor der Basistheorieprüfung absolviert werden. Für bereits erteilte Zulassungen gelten Übergangsbestimmungen.",
    "fr": "Tu peux préparer le test de vue et les premiers secours dans l’ordre de ton choix: les deux sont nécessaires pour la première demande. Cet ordre correspond à un début jusqu’à fin 2026. Dès le 1er janvier 2027, l’ECR doit en principe être suivi avant l’examen théorique de base. Des dispositions transitoires s’appliquent aux admissions déjà accordées."
  },
  "sourceLabel": {
    "de": "Stand: Oktober 2026 · Quelle: SVSA Kanton Bern",
    "fr": "État: octobre 2026 · Source: OVN du canton de Berne"
  }
};
export const DRIVING_SOURCE_URL = "https://www.svsa.sid.be.ch/de/start/lernfahrer/lernfahrausweis/";

// Theory update source: https://www.sg.ch/verkehr/strassenverkehr/lernfahrausweise/theoriepruefung/neuerungen-fahrausbildung-2027.html

// ---------- Ablauf ab 1. Januar 2027 ----------
// Neu: Der VKU muss vor der Anmeldung zur Theorieprüfung abgeschlossen sein, ein Lernfahrausweis ist dafür nicht nötig,
// frühestens sechs Monate vor Erreichen des Mindestalters. Die Basistheorieprüfung umfasst 55 Fragen inklusive VKU-Inhalten.
// Quellen: ASTRA (Änderungen vom 19. Dezember 2025), Kanton St. Gallen "Neuerungen Fahrausbildung 2027".
export const RULES_2027_START = "2027-01-01";

const step = (i: number) => DRIVING_STEPS[i];
export const DRIVING_STEPS_2027: readonly DrivingStep[] = [
  step(0),
  step(1),
  step(2),
  {
    title: { de: "VKU absolvieren", fr: "Suivre l’ECR" },
    text: {
      de: "Der obligatorische Verkehrskundeunterricht dauert 8 Stunden. Ab 2027 musst du ihn abschliessen, bevor du dich zur Theorieprüfung anmeldest. Einen Lernfahrausweis brauchst du dafür nicht: Du kannst den VKU frühestens sechs Monate vor Erreichen des Mindestalters besuchen.",
      fr: "Le cours obligatoire de théorie de la circulation dure 8 heures. Dès 2027, tu dois le terminer avant de t’inscrire à l’examen théorique. Tu n’as pas besoin de permis d’élève pour cela: tu peux suivre l’ECR au plus tôt six mois avant d’atteindre l’âge minimum.",
    },
    banner: { de: "Neu ab 2027: vor der Theorie", fr: "Nouveau dès 2027: avant la théorie" },
    links: [{ href: "/vku", label: { de: "Zum VKU", fr: "Vers l’ECR" } }],
  },
  {
    title: { de: "Theorieprüfung bestehen", fr: "Réussir l’examen théorique" },
    text: {
      de: "Nach der Zulassung und dem VKU meldest du dich zur Basistheorieprüfung an. Ab 2027 umfasst sie 55 Fragen, inklusive der Inhalte aus dem VKU.",
      fr: "Après l’admission et l’ECR, tu t’inscris à l’examen théorique de base. Dès 2027, il comprend 55 questions, y compris les contenus de l’ECR.",
    },
    banner: { de: "55 Fragen inkl. VKU", fr: "55 questions, ECR inclus" },
  },
  step(4),
  step(5),
  step(7),
  step(8),
];

export const DRIVING_RULE_NOTE_2027 = {
  title: { de: "Ablauf ab 1. Januar 2027", fr: "Déroulement dès le 1er janvier 2027" },
  text: {
    de: "Sehtest und Nothelferkurs kannst du in beliebiger Reihenfolge vorbereiten: beides muss für das erste Gesuch vorliegen. Neu musst du den VKU abschliessen, bevor du dich zur Theorieprüfung anmeldest. Wer die Theorieprüfung schon vor 2027 bestanden hat, weist den VKU spätestens bei der Anmeldung zur praktischen Prüfung nach.",
    fr: "Tu peux préparer le test de vue et les premiers secours dans l’ordre de ton choix: les deux sont nécessaires pour la première demande. Nouveau: tu dois terminer l’ECR avant de t’inscrire à l’examen théorique. Si tu as réussi la théorie avant 2027, tu présentes l’ECR au plus tard lors de l’inscription à l’examen pratique.",
  },
  sourceLabel: { de: "Stand: Dezember 2026 · Quelle: ASTRA und Kanton St. Gallen", fr: "État: décembre 2026 · Source: OFROU et canton de Saint-Gall" },
};
export const DRIVING_SOURCE_URL_2027 = "https://www.sg.ch/verkehr/strassenverkehr/lernfahrausweise/theoriepruefung/neuerungen-fahrausbildung-2027.html";
