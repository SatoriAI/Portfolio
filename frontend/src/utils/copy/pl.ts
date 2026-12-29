import { typesetDeep } from "@/lib/typography";

const pl = {
  meta: {
    workshop: {
      title: "Z warsztatu · Dawid Hanrahan",
      description:
        "Każdy prototyp zaczyna się od Mark I. Tu opisuję kolejne wersje: eksperymenty z AI, oprogramowaniem na produkcji i matematyką, z liczbami i wnioskami.",
    },
    home: {
      title: "Dawid Hanrahan · Matematyk z wykształcenia, inżynier z zawodu",
      description:
        "Projektuję jutro, wdrażam dziś: backend w Pythonie, systemy AI i własne produkty, zbudowane z precyzją matematyka. Zobacz, co działa.",
    },
    experience: {
      title: "Doświadczenie zawodowe · Dawid Hanrahan",
      description:
        "Mniej magii, więcej inżynierii. Role, osiągnięcia i technologie na jednej osi czasu: co zbudowałem, czym i z jakim efektem.",
    },
    research: {
      title: "Badania naukowe · Dawid Hanrahan",
      description:
        "Lubię, kiedy dowód się domyka. Badam, jak rozchodzi się ciepło w przestrzeniach z brzegiem i wierzchołkiem, i co matematyka mówi o uczeniu się AI.",
    },
    education: {
      title: "Wykształcenie i dydaktyka · Dawid Hanrahan",
      description:
        "Lubię, kiedy trudne staje się proste. Studia na Politechnice Wrocławskiej, nagrody, doktorat w toku i zajęcia opisane słowami studentów.",
    },
    notFound: {
      title: "Nie znaleziono strony · Dawid Hanrahan",
      description:
        "Pod tym adresem nie ma strony albo zmieniła miejsce. Ze strony głównej trafisz do doświadczenia, badań, projektów i tekstów z warsztatu Dawida Hanrahana.",
    },
  },
  common: {
    tagline: "Matematyk z wykształcenia, inżynier z zawodu",
    language: "Język",
    appearance: "Wygląd",
    switchToLight: "Przełącz na jasny",
    switchToDark: "Przełącz na ciemny",
    menu: "Menu",
    openMenu: "Otwórz menu nawigacji",
    close: "Zamknij",
    chatWithVex: "Porozmawiaj z Vex",
    loading: "Wczytywanie…",
  },
  chat: {
    prompt: "Porozmawiaj z Vex.",
    inputPlaceholder: "Zapytaj Vex o Dawida",
    inputLabel: "Wiadomość do Vex",
    toLatest: "Przewiń do najnowszej wiadomości",
    starters: ["Jakie ma doświadczenie z Kubernetesem?", "Opowiedz o jego badaniach doktorskich"],
    notice:
      "Vex to asystentka AI. Rozmowy przechowuję przez 24\u00a0miesiące, bez adresów IP, żeby poprawiać jej odpowiedzi.",
    errorFallback: "Napisz na {email} — odpowiem w ciągu kilku godzin.",
    errors: {
      rate_limited: "To sporo pytań naraz. Daj Vex minutę i spróbuj ponownie.",
      daily_limit: "Vex dużo dziś rozmawiała. Spróbuj jutro.",
      resting: "Vex dużo się dziś nagadała i odpoczywa do jutra.",
      question_too_long: "To pytanie jest za długie dla Vex. Zadaj krótsze pytanie.",
      invalid_session: "Vex nie mogła wrócić do tej rozmowy. Wyczyść czat i zapytaj ponownie.",
      timeout: "Vex za długo nie odpowiadała.",
      unavailable: "Vex jest teraz niedostępna.",
    },
    pasteCut: "Przycięto do 1000 znaków",
    typing: "Vex pisze",
    replied: "Vex odpowiedziała:",
    noAnswer: "Vex nie znalazła odpowiedzi — spróbuj zapytać inaczej.",
    conversation: "Rozmowa z Vex",
    clear: "Wyczyść",
    send: "Wyślij",
    stop: "Zatrzymaj",
    stopped: "Zatrzymano",
    retry: "Spróbuj ponownie",
    truncated: "Odpowiedź została skrócona",
    continue: "Kontynuuj",
    replyActions: "Akcje odpowiedzi",
    copy: "Kopiuj odpowiedź",
    copied: "Skopiowano",
    rateUp: "Pomocna odpowiedź",
    rateDown: "Niepomocna odpowiedź",
    rateFailed: "Nie udało się zapisać oceny.",
  },
  nav: {
    home: "Strona główna",
    about: "O mnie",
    projects: "Projekty",
    contact: "Kontakt",
    experience: "Doświadczenie",
    academic: "Badania",
    education: "Wykształcenie",
    workshop: "Z warsztatu",
    skipToContent: "Przejdź do treści",
    mainPage: "Strona główna",
    pages: "Strony",
  },
  navDescriptions: {
    home: "Przejdź na początek strony głównej.",
    about: "Dowiedz się więcej o mnie na stronie głównej.",
    projects: "Zobacz wybrane projekty na stronie głównej.",
    contact: "Skontaktuj się lub porozmawiaj z Vex na stronie głównej.",
  },
  hero: {
    theorem: "Twierdzenie.",
    statement: ["Matematyk z wykształcenia", "inżynier z zawodu"],
    and: "i",
    proof: "Dowód.",
    proofLines: [
      {
        text: "Pracuję nad doktoratem z matematyki teoretycznej.",
        to: "/education",
        label: "wykształcenie",
      },
      {
        text: "Od prawie dekady tworzę oprogramowanie komercyjne.",
        to: "/experience",
        label: "doświadczenie",
      },
      {
        text: "Buduję własne produkty, od pomysłu po wdrożenie.",
        to: "/#projects",
        label: "projekty",
      },
    ],
    askAI: "Zapytaj Vex o mnie",
  },
  about: {
    title: "O mnie",
    definition: {
      label: "Definicja.",
      sentence: "{name} to matematyk, który buduje oprogramowanie.",
      name: "Dawid Hanrahan",
      book: "Kosmos Einsteina",
      body: "Matematyka przestała być dla mnie szkolnym przedmiotem, kiedy jako nastolatek przeczytałem {book} Michio Kaku. Dziś piszę doktorat i prowadzę zajęcia ze studentami. Gdy buduję oprogramowanie, teoria procentuje: w architekturze systemów, problemach optymalizacyjnych i rozumieniu modeli AI, a od pewnego czasu również w UI/UX.",
      properties: [
        { key: "miasto", value: "Wrocław" },
        { key: "po pracy", value: "boks, siłownia, szachy, książki" },
        { key: "superbohater", value: "Iron Man z wiadomych przyczyn" },
      ],
    },
    routes: {
      experience: "Role, osiągnięcia i technologie",
      research: "Jądra ciepła, publikacje i grokking",
      education: "Studia i nauczanie",
      workshop: "Najnowszy: {title}",
    },
  },
  skills: {
    title: "Umiejętności",
    hint: "Wybierz technologię, a zobaczysz, gdzie jej używałem. Lub odwrotnie.",
    roles: "Role",
    showSkills: "{company}: pokaż umiejętności",
    usedHere: "{name} w tej roli",
    openRole: "Więcej",
    openRoleFull: "Więcej o {company}",
    more: "+{count} więcej",
    projects: "Projekty",
    outsideRoles: "Poza rolami powyżej",
    legend: { roles: "Doświadczenie komercyjne", own: "Studia i projekty" },
    since: "od {year}",
    sinceLaunch: "Od premiery",
    show: "{name}: pokaż role",
  },
  workshop: {
    title: "Z warsztatu",
    headline: "Każdy prototyp zaczyna się od Mark I",
    introduction: "Wstęp",
    lead: "Pomysły, eksperymenty i wnioski z badań i kolejnych prototypów.",
    all: "wszystkie teksty",
    figure: {
      newExamples: "nowe przykłady",
      training: "treningowe",
      delay: "opóźnienie",
      variants: {
        old: "Stary prompt, dopasowanie dosłowne",
        trim: "Przycinanie końcówek (#144)",
        new: "Nowy prompt i reguła krótkich słów (#145)",
        both: "Oba podejścia naraz",
      },
      hits: "Traf.",
      falseHits: "FA",
      searchNote: "{n} oczekiwanych trafień · FA = fałszywe alarmy",
      heatCaption: "Porównując mnożenie przed dyfuzją i po niej, odzyskujemy gradienty.",
      bandEdge: {
        slow: "wolne fale",
        limit: "granica siatki",
        caption:
          "Przy granicy rozdzielczości operator na siatce odtwarza 41% działania operatora ciągłego.",
      },
      illustration: "Przykład objaśniający",
      aliasing: {
        wave: "fala",
        averages: "średnie w komórkach",
        seen: "fala widziana przez siatkę",
        spacing: "Odstęp siatki $h$ = 1/{n}",
        spacingName: "Odstęp siatki h",
        fine: "gęstsza siatka",
        coarse: "rzadsza siatka",
        readings: {
          follows: "Siatka nadąża: {k} oscylacji, a średnie zachowują {p}% wysokości fali.",
          slower: "Siatka widzi wolniejszą falę: {f} zamiast {k} oscylacji, przy {p}% wysokości.",
          vanished: "Każda średnia w komórce jest równa zeru: siatka w ogóle nie widzi fali.",
        },
        symbol: {
          yAxis: "Działanie na oscylację jako część działania operatora ciągłego",
          xAxis: "liczba oscylacji na okres, $ℓ$",
          continuous: "operator ciągły (100%)",
          discrete: "operator najbliższych sąsiadów na siatce",
          marker: "fala z wykresu powyżej",
          beyond: "poza rozdzielczością siatki",
          edge: "{e}%, na którym kończy się krzywa każdej siatki",
          readings: {
            within:
              "Na fali z wykresu powyżej dyskretny operator działa z {r}% siły ciągłego; na granicy rozdzielczości z {e}%.",
            edge: "Fala z wykresu powyżej leży dokładnie na granicy rozdzielczości tej siatki, gdzie dyskretny operator działa z {e}% siły ciągłego.",
            beyond:
              "Fala z wykresu powyżej leży poza rozdzielczością tej siatki: siatka nie ma takiej oscylacji.",
          },
        },
      },
      covariance: {
        b: "$b$",
        u: "$u$",
        product: "$b · u$",
        mean: "średnia",
        meanOfProduct: "średnia iloczynu",
        productOfMeans: "iloczyn średnich",
        gap: "Różnica: {c}, czyli dokładnie kowariancja $b$ i $u$",
        movement: "Jak zmienia się $u$",
        opposite: "przeciwnie do $b$",
        together: "razem z $b$",
        decimal: ",",
      },
    },
    minutes: "{n} min czytania",
    /**
     * How many have read a piece to the end, all languages together, by
     * plural form (Intl.PluralRules). Counted as reads, shown as readers:
     * the count is per visit, so one reader may count twice on another day.
     */
    readers: { one: "{n} czytelnik", other: "{n} czytelników" },
    tags: "Tematy",
    onlyIn: { pl: "na razie tylko po polsku", en: "na razie tylko po angielsku" },
    onlyInLong: {
      pl: "Ten tekst jest na razie tylko po polsku.",
      en: "Ten tekst jest na razie tylko po angielsku.",
    },
    empty: "Nie ma jeszcze tekstów.",
    pager: {
      label: "Strony z tekstami",
      newer: "Nowsze",
      older: "Starsze",
      newerName: "Nowsze teksty",
      olderName: "Starsze teksty",
      position: "Strona {n} z {total}",
      page: "Strona {n}",
      title: "Z warsztatu, strona {n} · Dawid Hanrahan",
    },
    copy: "Kopiuj",
    copied: "Skopiowano",
    footnotes: "Przypisy",
    textError: "Nie udało się wczytać tekstu.",
    tryAgain: "Spróbuj ponownie",
    backToText: "Wróć do odsyłacza {n}",
    related: "Więcej w tym temacie:",
    pages: {
      "/experience": "Doświadczenie",
      "/research": "Badania",
      "/education": "Wykształcenie",
      "/#projects": "Projekty",
    } as Record<string, string>,
    closing: {
      title: "Masz pomysł na tekst?",
      body: "Napisz albo najpierw zapytaj Vex.",
      email: "Napisz do mnie",
    },
    articleClosing: {
      title: "Pytanie o ten tekst?",
      body: "Napisz albo najpierw zapytaj Vex.",
      email: "Napisz do mnie",
    },
  },
  projects: {
    error: "Nie udało się wczytać projektów.",
    tryAgain: "Spróbuj ponownie",
    title: "Projekty",
    code: "kod",
    codeOnGithub: "Kod na GitHubie",
    codePrivate: "kod prywatny",
    stack: "Technologie",
    stackNext: "Następna technologia",
    proof: {
      checking: {
        one: "Sprawdzam {n} serwis…",
        few: "Sprawdzam {n} serwisy…",
        many: "Sprawdzam {n} serwisów…",
        other: "Sprawdzam {n} serwisów…",
      },
      answered: {
        one: "{n} serwis odpowiedział przed chwilą, w {ms}",
        few: "{n} serwisy odpowiedziały przed chwilą, średnio w {ms}",
        many: "{n} serwisów odpowiedziało przed chwilą, średnio w {ms}",
        other: "{n} serwisów odpowiedziało przed chwilą, średnio w {ms}",
      },
      none: "Żaden serwis nie odpowiedział tym razem.",
    },
    youAreHere: "jesteś tutaj",
    notPublic: "jeszcze niepubliczne",
    askVex: "Zapytaj Vex o projekt {title}",
    askVexQuestion: "Opowiedz o projekcie {title}.",
    screenshotAlt: "{title}: zrzut ekranu",
    field: {
      field: "Projekty",
      hint: "Wybierz projekt, by dowiedzieć się więcej",
    },
    live: {
      check: "Sprawdź na żywo",
      again: "Sprawdź ponownie",
      checking: "sprawdzam…",
      answered: "odpowiada · {ms} ms",
      silent: "nie odpowiada",
      openAria: "Otwórz {host} w nowej karcie",
    },
    subtitles: {
      tURL: "Skracanie linków z nutką personalizacji!",
      OpenGrant: "GenAI w tworzeniu wniosków grantowych.",
      AdLume: "Marketing AI przez całą dobę.",
      Portfolio: "Ta strona, z asystentką, która ją przeczytała",
      Picko: "Losowanie mikołajkowe bez zbędnej złożoności.",
      Slip: "Koniec z trzymaniem paragonów w zamrażalce!",
      Konfio: "Koniec z dziesiątkami maili! Wszystko w jednym miejscu.",
      Athlo: "Zawody sportowe w nowej odsłonie.",
    } as Record<string, string>,
    facts: {
      tURL: { role: "Pierwszy projekt, w którym wykorzystałem AI · 2025" },
      Picko: { role: "Intensywnie uczyłem się Claude Code’a i UI/UX · 2025" },
      Slip: { role: "Rozwijałem swoje umiejętności UI/UX · od 2026" },
      AdLume: { role: "Współtworzyłem projekt jako inżynier AI · 2025–2026" },
      Athlo: { role: "Odpowiadam za stronę techniczną i UI/UX · od 2026 · przed premierą" },
      Konfio: {
        role: "Współzałożyciel projektu i jedyna osoba odpowiedzialna za technologię · od 2025",
      },
      OpenGrant: {
        role: "Współzałożyciel projektu odpowiedzialny za stronę techniczną · 2024–2026",
      },
    } as Record<string, { role: string }>,
  },
  contact: {
    title: "Porozmawiajmy",
    lead: "Każdy powód do rozmowy jest dobry.",
    list: {
      email: "E-mail",
      reply: "Odpisuję zwykle w ciągu kilku godzin.",
      copy: "Skopiuj adres e-mail",
      copied: "Skopiowano adres",
      vex: "Vex",
      vexMain: "Zapytaj moją asystentkę",
      vexLine: "Odpowie ci od razu, o każdej porze.",
      github: "GitHub",
      githubLine: "Zajrzyj do kodu moich projektów.",
    },
  },
  experience: {
    title: "Lubię, kiedy kod działa na produkcji",
    subtitle: "Mniej magii, więcej inżynierii. Choć czasem trudno odróżnić.",
    rolesTitle: "Role",
    rolesHint: "Wybierz rolę, by dowiedzieć się więcej",
    timeline: {
      figure: "Oś czasu kariery, w skali",
      now: "teraz",
    },
    closing: {
      title: "Wspólny projekt? Jasne!",
      body: "Napisz albo najpierw zapytaj Vex.",
      email: "Napisz do mnie",
      next: { lead: "Poza inżynierią:", label: "badania" },
    },
    dialog: {
      previous: "Poprzednia rola",
      next: "Następna rola",
      close: "Zamknij",
    },
    keyAchievements: "Kluczowe osiągnięcia",
    technologies: "Technologie",
    tools: "Narzędzia programistyczne",
    topics: "Tematyka zajęć",
    product: "Produkt",
    responsibilities: "Moja odpowiedzialność",
    contributions: "Wybrany wkład",
    results: "Efekty",
    askVex: "Zapytaj Vex o firmę {company}",
    askVexQuestions: [
      "Co robił w firmie {company}?",
      "Za co odpowiadał w firmie {company}?",
      "Jakie efekty przyniosła jego praca w firmie {company}?",
      "Z jakich technologii korzystał w firmie {company}?",
      "Czego się nauczył w firmie {company}?",
    ],
    error: "Nie udało się załadować danych o doświadczeniu zawodowym",
    tryAgain: "Spróbuj ponownie",
    noData: "Brak dostępnych danych o doświadczeniu zawodowym.",
  },
  academic: {
    title: "Lubię, kiedy dowód się domyka",
    educationTitle: "Lubię, kiedy trudne staje się proste",
    educationLeadLine: "Najpierw intuicja, potem dowód. Zwykle w tej kolejności.",
    subtitle:
      "Jądra ciepła od pracy licencjackiej w 2019 roku: ostre oszacowania na odcinku, stożku i podwójnym stożku. Dwa artykuły. Ostatnio algebra wewnątrz transformerów, dalej obliczenia kwantowe. Obok tego zajęcia z analizy i algebry.",
    interests: {
      title: "Zainteresowania badawcze",
      transformers: {
        title: "Co się zmienia, gdy model zaczyna uogólniać",
        stages: {
          task: "Proste zadanie",
          result: "Najpierw zapamiętywanie, potem uogólnianie",
          clue: "Matematyczny trop",
          open: "Czego jeszcze nie ustalono",
        },
        predictQuestion:
          "Model zna już wszystkie przykłady z treningu. Od którego kroku poradzi sobie także z nowymi? Przesuń znacznik na swój typ i sprawdź.",
        resultLead:
          "Po 1000 krokach model bezbłędnie rozwiązywał przykłady treningowe. Na tych samych danych, tysiąc do dwóch tysięcy kroków później, przekroczył 50% trafności także na nowych. To opóźnione uogólnienie nazywa się *grokkingiem*.",
        resultCredit: {
          before: "Układ odtwarza pracę ",
          setup: "Nandy i in. (2023)",
          between: "; nazwę wprowadzili ",
          term: "Power i in. (2022)",
          after: ".",
        },
        resultQuestion:
          "Wynik pokazuje, kiedy model zaczął radzić sobie z nowymi przykładami. Moje pytanie badawcze dotyczy tego, co zmieniło się wtedy w jego wewnętrznej strukturze.",
        paragraphs: [
          "Wyobraź sobie ucznia, który zna odpowiedzi na wszystkie ćwiczenia, ale gubi się na sprawdzianie z nowymi zadaniami. Model AI może działać podobnie. W zadaniu przypominającym dodawanie godzin na zegarze potrafi opanować przykłady, na których się uczył, a nadal mylić się przy nowych.",
          "Interesuje mnie, co zmienia się wtedy wewnątrz modelu. Czy da się opisać tę zmianę matematycznie? Jednym z tropów są wzory przypominające fale ułożone wokół okręgu. Na takim zegarze dodanie liczby oznacza przesunięcie o określoną liczbę pól. Fale pozwalają matematycznie opisać takie przesunięcia.",
          "Ilustracja pokazuje pomysł matematyczny, a nie bezpośredni obraz pracy modelu. Nanda i in. znaleźli tę strukturę w reprezentacjach sieci tego typu; w moich przebiegach widzę podobne ślady. Nie ustalono jednak, czy jej pojawienie się powoduje poprawę wyników na nowych przykładach.",
          "Prosty eksperyment nie wyjaśnia jeszcze rozumowania dużych modeli językowych, ale pozwala zadawać dokładniejsze pytania o to, jak uczą się reguł i wykorzystują je w nowych sytuacjach.",
        ],
        clock: {
          label: "Przykład objaśniający",
          figure: "Zegar 12-godzinny: 7 + 8 = 3",
          replay: "Policz jeszcze raz",
          caption:
            "Na zegarze 12-godzinnym 7\u00a0+\u00a08\u00a0=\u00a03: po dwunastej liczymy od początku. Model uczył się tego samego działania na zegarze ze 113 polami.",
        },
        chart: {
          title: "Trafność na przykładach znanych i nowych",
          predict: {
            guess: "Twój typ: krok {step}",
            marker: "Twój typ",
            check: "Sprawdź",
            drag: "Przeciągnij znacznik na wykresie",
            none: "Nie wybrano kroku",
            how: "Przeciągnij znacznik na wykresie albo przesuń go strzałkami w lewo i w prawo, potem naciśnij Enter albo Sprawdź.",
            retry: "Jeszcze raz",
            verdict: { perfect: "W punkt", almost: "Prawie", wrong: "Nie tym razem" },
            result:
              "Trafność na nowych przykładach przekroczyła 50% między krokiem {from} a {to}, we wszystkich trzech przebiegach.",
          },
          seen: "Przykłady znane z treningu",
          unseen: "Nowe przykłady",
          stepAxis: "Krok treningu",
          accuracyAxis: "Trafne odpowiedzi",
          step: "Krok",
          run: "Trening",
          caption:
            "Ten sam typ modelu trenowano trzy razy. Za każdym razem losowano jego ustawienia początkowe oraz podział par liczb: 30% służyło do nauki, a pozostałe 70% do sprawdzenia wyniku. Punkty na wykresie pokazują pomiary co 1000 kroków; odcinki jedynie je łączą.",
          stepNote: {
            same: "Krok {step}: we wszystkich trzech przebiegach trafność na przykładach treningowych i nowych wynosi {value}.",
            seenFixed:
              "Krok {step}: trafność na przykładach treningowych wynosi {seen} we wszystkich trzech przebiegach, a na nowych {unseen}.",
            bothVary:
              "Krok {step}: w trzech przebiegach trafność na przykładach treningowych wynosi {seen}, a na nowych {unseen}.",
          },
        },
        figure: {
          label: "Ilustracja zasady matematycznej",
          figure: "Liczby od 0 do 112 na okręgu i fala nad nimi",
          prompt: "Przesuń liczby i sprawdź: czy fala zmienia kształt, czy tylko położenie?",
          waves: "Liczba fal: $k = {k}$",
          add: "Dodaj do wejścia: $+{a}$",
          note: "Przesuń suwak: dodanie tej samej liczby do wejścia przesuwa falę wokół okręgu, ale nie zmienia jej kształtu. Punkty odpowiadają liczbom od 0 do 112.",
          curious: "Dla ciekawych",
          detail:
            "Fala o częstotliwości $k$ powtarza swój wzór $k$ razy wokół okręgu. Przesunięcie liczb zmienia jej fazę, czyli miejsce, od którego zaczyna się wzór. W modelu badam, czy podobne zależności pojawiają się między jego wewnętrznymi sygnałami.",
        },
      },
    },
    education: "Wykształcenie",
    story: {
      lead: "Przeczucie mówi „chyba”. Matematyka mówi „zawsze”.",
      contents: "Na tej stronie",
      kernels: {
        title: "Jądra ciepła",
        leadLine:
          "Jak opisać rozchodzenie się ciepła, gdy kształt przestrzeni komplikuje odpowiedź?",
        metaDescription:
          "Ostre oszacowania jąder ciepła na odcinku, stożku i podwójnym stożku: jak rozchodzi się ciepło, gdy brzeg i wierzchołek przestrzeni zmieniają odpowiedź.",
        stages: {
          map: "Mapa wpływu",
          geometry: "Dlaczego sama odległość nie wystarcza?",
          sharp: "Na czym polega moja praca?",
          why: "Po co",
        },
        map: "Jądro ciepła można potraktować jak mapę wpływu. Wskazujemy, gdzie pojawia się impuls ciepła, w którym miejscu obserwujemy jego wpływ i ile czasu upłynęło. Jądro opisuje, jak silny jest ten wpływ w punkcie obserwacji. Zmieniając miejsca i czas, otrzymujemy obraz całego procesu.",
        geometry:
          "W przestrzeniach, które badam, sama odległość między miejscem impulsu a punktem obserwacji nie wystarcza. Liczy się także ich położenie względem brzegu lub wierzchołka. Dlatego nawet przy tej samej odległości wpływ ciepła może być inny. Z czasem zmienia się też znaczenie tych szczególnych miejsc. To utrudnia znalezienie ograniczeń, które działają dla różnych miejsc i chwil.",
        sharp:
          "W moich pracach wyznaczam ograniczenie dolne i górne wartości jądra ciepła. Oba mają tę samą postać i różnią się jedynie stałym mnożnikiem. To właśnie oznacza, że oszacowanie jest *ostre*: pokazuje właściwą zależność od położenia i czasu, choć nie podaje dokładnej wartości jądra.",
        whyBefore:
          "Takie ograniczenia są przydatne, gdy dokładna postać jądra jest zbyt skomplikowana, by łatwo z niej korzystać. Pomagają dalej badać matematyczne modele dyfuzji i stawiać nowe pytania. Jedno z nich rozwijam w części „",
        whyLink: "Od jądra ciepła do algorytmu kwantowego",
        whyAfter: "”.",
        influence: {
          label: "Mapa wpływu na stożku",
          figure:
            "Schemat stożka z miejscem ogrzania i punktem obserwacji; ciepło rozchodzi się wraz z czasem",
          impulse: "miejsce ogrzania",
          observation: "punkt obserwacji",
          tip: "wierzchołek",
          boundary: "brzeg",
          time: "Czas od ogrzania",
          start: "tuż po ogrzaniu",
          later: "później",
          caption:
            "Przesuń suwak i zobacz, jak ciepło rozchodzi się od ogrzanego miejsca w stronę punktu obserwacji.",
        },
        bounds: {
          label: "Schemat ostrego oszacowania",
          figure:
            "Ograniczenie dolne i górne o tym samym kształcie; dokładna wartość jądra leży między nimi",
          yAxis: "siła wpływu",
          xAxis: "odległość od miejsca ogrzania",
          upper: "ograniczenie górne",
          between: "wartość jądra leży między ograniczeniami",
          lower: "ograniczenie dolne",
          time: "Czas",
          start: "wcześniej",
          later: "później",
          caption:
            "Wartość jądra leży między ograniczeniem dolnym a górnym. Oba zmieniają się według tej samej reguły i różnią się tylko stałym mnożnikiem.",
        },
      },
      transformers: {
        question:
          "Co proste zadania matematyczne mogą zdradzić o tym, jak modele uczą się radzić sobie z nowymi zadaniami?",
        metaDescription:
          "Mały model uczy się dodawania na zegarze ze 113 polami: najpierw zapamiętuje, potem uogólnia. Badam, co zmienia się w nim w tym momencie.",
      },
      jacobiQuantum: {
        title: "Od jądra ciepła do algorytmu kwantowego",
        leadLine:
          "Wyobraź sobie długi pręt. Jeden jego fragment jest gorący, a reszta chłodniejsza. Czy komputer kwantowy może obliczyć, ile ciepła znajdzie się po chwili w zaznaczonym obszarze A, bez symulowania całego pręta?",
        metaDescription:
          "Czy komputer kwantowy obliczy, ile ciepła dotrze do jednego obszaru pręta, bez symulowania całego pręta? Plan badań oparty na oszacowaniach jądra ciepła.",
        introTitle: "Jedna liczba, nowe pytanie",
        intro:
          "Nie można po prostu wyciąć obszaru A. Ciepło z innych części pręta, także odległych, może zmienić wynik. Chcę ustalić, jak duże otoczenie trzeba uwzględnić, aby błąd spowodowany pominięciem reszty mieścił się w przyjętym progu.",
        clueTitle: "Matematyczna wskazówka",
        clueBeforePaper:
          "Pręt pomaga wyobrazić sobie problem. W badaniu zaczynam od matematycznego modelu rozchodzenia się ciepła zwanego modelem Jacobiego. Jądro ciepła działa w nim jak mapa wpływów: opisuje, jak silnie jedno miejsce oddziałuje po pewnym czasie na drugie. ",
        paper: "Oszacowania Nowaka, Sjögrena i Szarka",
        clueAfterPaper:
          " podpowiadają, że gdy od rozpoczęcia procesu minęło niewiele czasu, wpływ szybko maleje wraz z odległością od A. Przesuń suwak, aby zobaczyć tę intuicję na ilustracji.",
        figure: {
          label: "Schemat rozchodzenia się ciepła",
          figure:
            "Poziomy pręt: ciepło z początkowo gorącego fragmentu rozchodzi się na boki i z czasem dociera do obszaru A",
          hot: "początkowo gorący",
          region: "A",
          time: "Czas od rozpoczęcia",
          start: "początek",
          later: "później",
          states: {
            concentrated: "Ciepło jest skupione w rozgrzanym fragmencie.",
            spreading: "Ciepło rozchodzi się na boki, a jego skupienie słabnie.",
            reached: "Ciepło dociera także do A.",
          },
          caption:
            "Przesuń suwak i zobacz, jak ciepło z rozgrzanego fragmentu dociera do obszaru A. Choć interesuje nas tylko A, na wynik wpływa także to, co dzieje się w innych częściach pręta.",
        },
        proofTitle: "Co trzeba jeszcze udowodnić",
        proof:
          "Mały wpływ odległych miejsc to dopiero pierwsza wskazówka. Trzeba jeszcze wykazać, że obliczenia prowadzone na mniejszym obszarze dają niemal ten sam wynik w A i że błąd da się ograniczyć. Dopiero potem można zbudować algorytm kwantowy i policzyć cały koszt jego działania, od przygotowania danych po odczyt odpowiedzi. Porównanie z najlepszymi metodami klasycznymi pokaże, czy takie podejście rzeczywiście pomaga.",
      },
      neuralOperators: {
        title: "Od jądra ciepła do operatorów neuronowych",
        leadLine:
          "Czy z rozchodzenia się ciepła i mnożenia funkcji da się zbudować model, który rozwiązuje równanie fizyki, a wszystkie jego parametry wynikają z dowodu, a nie z uczenia na danych?",
        metaDescription:
          "Model zbudowany z dyfuzji ciepła i mnożenia funkcji, który przybliża rozwiązanie równania Darcy’ego, a każdy jego parametr wynika z dowodu, nie z danych.",
        stages: [
          {
            id: "idea",
            title: "Pomysł",
            paragraphs: [
              "Operatory neuronowe mają uczyć się przekształceń między funkcjami — na przykład reguły, która z parametrów i wymuszenia równania różniczkowego wyznacza jego rozwiązanie. W tym projekcie pytam, jak dużą część takiej reguły można zamiast tego zbudować bezpośrednio z matematyki równania.",
              "Podstawowe składniki są celowo proste: dyfuzja generowana przez ustalony operator odniesienia i mnożenie punktowe. Pierwsza praca sprawdza, czy te operacje wystarczają do odtworzenia nieliniowego operatora rozwiązania PDE. Druga pyta, czy konstrukcja pozostaje stabilna, gdy zmienia się reguła dyfuzji albo ciągła przestrzeń zostaje zastąpiona siatką. Szerszym celem jest zrozumienie, jak dużą część architektury uczącej się operatorów można wyprowadzić z analizy jeszcze przed zobaczeniem jakichkolwiek danych.",
            ],
          },
          {
            id: "gradient",
            title: "Dwie operacje, jeden ukryty gradient",
            paragraphs: [
              "Dyfuzja rozprowadza informację w przestrzeni, tak jak rozchodzi się ciepło. Mnożenie punktowe łączy dwie informacje. Żadna z tych operacji nie liczy gradientu.",
              "Pojawia się jednak użyteczna asymetria. Możemy pomnożyć dwie funkcje i poddać iloczyn dyfuzji albo najpierw poddać dyfuzji każdą funkcję osobno, a dopiero później je pomnożyć. Dla krótkiego czasu różnica między tymi dwiema operacjami ujawnia, jak oddziałują na siebie zmiany obu funkcji.",
              "Ten defekt jest kluczowym mechanizmem. Pozwala architekturze zbudowanej wyłącznie z dyfuzji i mnożenia odzyskać informację, która zwykle pojawia się poprzez pochodne.",
            ],
          },
          {
            id: "first",
            title: "Co było na początku",
            paragraphs: [
              "Równanie Darcy’ego opisuje przepływ przez materiał, którego przepuszczalność zmienia się z miejsca na miejsce. Jego rozwiązanie zależy nie od skończonej listy liczb, lecz od całych funkcji: współczynnika opisującego materiał i wymuszenia.",
              "Pierwsza praca pokazuje, że skończona konstrukcja złożona z warstw semigrupy ciepła i mnożenia punktowego może przybliżać cały operator rozwiązania równania Darcy’ego z dowolną zadaną dokładnością — całą regułę, która z opisu materiału i źródeł tworzy pole ciśnienia, a nie tylko jedno rozwiązanie dla jednego zestawu danych.",
              "Dowód jest ilościowy. Architektura powstaje przez rozwinięcie klasycznej metody iteracyjnej rozwiązywania równań (iteracji Richardsona) z preconditionerem opartym na Laplasjanie, a oddziaływanie zmiennego współczynnika z aktualnym stanem jest rekonstruowane za pomocą opisanego wyżej krótkoczasowego defektu dyfuzji. Wynik jest udowodniony w abstrakcyjnym środowisku przestrzeni Dirichleta, a dla torusa otrzymujemy konkretną wersję, w której — przy odpowiednich założeniach regularności — parametry aproksymacji można dobrać niezależnie od wymiaru.",
              "Każdy parametr wynika z analizy; niczego nie trenujemy.",
              "W dowodzie kryje się również ostrzeżenie numeryczne. Przy bardzo krótkich czasach dyfuzji konstrukcja odejmuje dwie prawie równe wielkości. Matematycznie ujawnia to pochodną, ale obliczeniowo może wzmacniać błędy skończonej precyzji. Twierdzenie daje więc wynik aproksymacyjny, ale jeszcze nie gotowy, efektywny solver numeryczny.",
            ],
            paper: "Pierwsza praca",
          },
          {
            id: "second",
            title: "Gdy zmieniają się reguły",
            paragraphs: [
              "Kolejne pytanie dotyczy tego, czy ta sama konstrukcja przetrwa zmianę reprezentacji problemu.",
              "Załóżmy, że nieznacznie zmienimy operator odpowiedzialny za dyfuzję albo zastąpimy przestrzeń ciągłą dyskretną siatką. Jeśli pozostawimy architekturę i jej parametry bez zmian, czy nadal otrzymamy zasadniczo ten sam operator?",
              "Na tej samej przestrzeni odpowiedź jest pozytywna: dostatecznie bliskie generatory dyfuzji prowadzą do bliskich wyników całej konstrukcji, a strata w oszacowaniu rośnie tylko logarytmicznie wraz z wymaganą dokładnością.",
              "Przejście z kontinuum na siatkę ujawnia jednak subtelniejsze zjawisko. Wysokie częstotliwości, których siatka nie potrafi rozdzielić, tworzą rzeczywistą przeszkodę. Dla nieregularnych danych wejściowych transfer w dyskretnej normie energetycznej może być tylko pierwszego rzędu. Jeśli dane mają jedną pochodną regularności, odzyskujemy zbieżność drugiego rzędu. Ogólniej, szybkość zbieżności zmienia się wraz z regularnością danych.",
              "Osobnego dowodu wymagają warstwy mnożące. Średnia iloczynu nie jest iloczynem średnich, dlatego sama zbieżność operatorów liniowych nie wystarcza, by wyjaśnić transfer całej nieliniowej architektury. Trzeba dodatkowo kontrolować ten defekt multiplikatywności.",
              "Pojawia się przy tym drugi mechanizm: sama architektura generuje regularność. Po przejściu przez pierwszą warstwę działającą jak przybliżony operator odwrotny kolejne stany są gładsze od pierwotnych danych. Dzięki temu późniejsze warstwy mnożące mogą odzyskać transfer drugiego rzędu, mimo że samo wejście może być znacznie mniej regularne.",
            ],
          },
          {
            id: "next",
            title: "Co dalej",
            paragraphs: [
              "Pierwsze dwie prace sugerują, że odkryty mechanizm jest bardziej ogólny niż konkretne równanie Darcy’ego czy regularna siatka wykorzystana w drugiej analizie.",
              "Następnym krokiem teoretycznym jest zrozumienie, które elementy tego mechanizmu przetrwają dla bardziej ogólnych dyskretyzacji i zmieniających się przestrzeni, bez korzystania z analizy Fouriera i dokładnej niezmienniczości względem przesunięć. Najtrudniejszym elementem przestaje być wtedy sama liniowa warstwa dyfuzyjna, a staje się transfer nieliniowych warstw mnożących i oddziaływań typu carré du champ.",
              "Dopiero po zrozumieniu tej teorii chcę spróbować zamienić konstrukcję w praktyczną metodę numeryczną.",
              "Wtedy pytania będą już inne: czy czasy dyfuzji wynikające z dowodu można zastąpić parametrami optymalizowanymi albo uczonymi? Czy architektura może działać jako element przyspieszający klasyczny solver? Czy da się połączyć ją z metodami wielopoziomowymi, elementami skończonymi albo metodami objętości skończonych? I wreszcie: czy może konkurować z klasycznymi solverami pod względem liczby iteracji, czasu obliczeń i odporności numerycznej?",
              "Długoterminowym celem nie jest więc zastąpienie analizy numerycznej czarną skrzynką neuronową. W pewnym sensie jest odwrotnie: chcę sprawdzić, jak dużą część architektury uczącej się można narzucić z góry poprzez PDE, jego semigrupę i geometrię — a uczyć tylko to, czego analiza nie potrafi już wyznaczyć.",
            ],
          },
        ],
        gradient: {
          label: "Przykład objaśniający",
          figure:
            "Dwie funkcje na okręgu, a pod nimi różnica między mnożeniem przed dyfuzją i po niej, narysowana na tle iloczynu ich pochodnych",
          b: "b — materiał",
          u: "u — bieżący stan",
          defect: "różnica dwóch kolejności podzielona przez 2t",
          target: "b′·u′ — oddziaływanie gradientów",
          gap: "odstęp między nimi",
          readings: {
            far: "Przy długim czasie dyfuzja wygładza różnicę: odbiega ona od b′·u′ o {p}%.",
            closer: "Krótszy czas przybliża różnicę do b′·u′: dzieli je {p}%.",
            matches:
              "Przy krótkim czasie różnica pokrywa się z b′·u′ z dokładnością do {p}%: dyfuzja i mnożenie odzyskały gradienty.",
          },
          caption:
            "Pomnóż b i u, a iloczyn poddaj dyfuzji, albo najpierw poddaj dyfuzji każdą z funkcji, a potem je pomnóż: różnica między wynikami podzielona przez 2t zbliża się do b′·u′, gdy czas dyfuzji t maleje. Wartości są dokładne, wyliczone z modów Fouriera funkcji, nie z symulacji.",
        },
        gradientControls: {
          time: "Czas dyfuzji $t$ = {t}",
          timeName: "Czas dyfuzji t",
          longer: "dłużej",
          shorter: "krócej",
        },
        grid: {
          alt: "Fala o pięciu oscylacjach na okresowym odcinku i jej średnie w komórkach siatki; pod nią działanie operatora dyskretnego na oscylacje względem ciągłego; suwak zmienia odstęp siatki h",
          caption:
            "Fala o pięciu oscylacjach na okresowym odcinku i jej średnie w komórkach o szerokości h. Gdy komórki zbliżają się do skali oscylacji, średnie słabną, a potem układają się w wolniejszą falę. Przy h = 1/5 każda komórka mieści jedną pełną oscylację i wszystkie średnie są równe zeru. Dolny wykres: siatka słabiej odczuwa szybkie oscylacje; przy granicy rozdzielczości dyskretny operator działa na nie z ok. 41% siły operatora ciągłego. Wartości są dokładne, nie z symulacji.",
        },
      },
      teaching: {
        title: "Dydaktyka",
        quote:
          "Jeśli nie potrafisz wyjaśnić czegoś studentowi pierwszego roku, to znaczy, że sam tego nie rozumiesz.",
        quoteSource: "za Richardem Feynmanem",
        themesLabel: "Co zauważyli studenci",
        themes: [
          { key: "clarity", label: "Tłumaczy prosto" },
          { key: "prepared", label: "Przygotowany" },
          { key: "beyond", label: "Wychodzi poza program" },
          { key: "friendly", label: "Przyjazna atmosfera" },
        ],
        evidence: {
          "1": {
            clarity: ["Zrozumiale tłumaczy zagadnienia"],
            prepared: ["jest zawsze przygotowany do zajęć i rzetelnie do nich podchodzi"],
          },
          "2": {
            friendly: ["przyjemne były te zajęcia", "bardzo życzliwy i miły"],
            beyond: [
              "jak to co robimy przekłada się na informatykę i gdzie tych zagadnień się używa",
            ],
          },
          "3": {
            friendly: ["bardzo miły, chętny do pomocy", "w przyjaznej atmosferze"],
            prepared: ["kompetentny"],
            clarity: ["tłumaczyć zagadnienia w przystępny sposób"],
          },
          "4": {
            friendly: ["Niesamowicie uprzejmy"],
            prepared: ["z dużą wiedzą"],
            beyond: ["ciekawe zadania dodatkowe"],
          },
          "5": {
            clarity: ["w prosty sposób wyjaśnia skomplikowane zagadnienia"],
            friendly: ["przyjazna atmosfera na zajęciach"],
          },
          "6": {
            friendly: [
              "bardzo sympatycznego prowadzącego",
              "jednym z najprzyjemniejszych w tym semestrze",
            ],
          },
        } as Record<string, Record<string, string[]>>,
      },
      closing: {
        title: "Masz pytanie o studia albo zajęcia?",
        body: "Napisz albo najpierw zapytaj Vex.",
        email: "Napisz do mnie",
        next: { lead: "Teoria w działaniu:", label: "z warsztatu" },
      },
      researchClosing: {
        title: "Porozmawiamy o nauce?",
        body: "Napisz albo najpierw zapytaj Vex.",
        email: "Napisz do mnie",
        next: { lead: "Skąd to się wzięło:", label: "studia i dydaktyka" },
      },
    },
    eyebrow: "Badania · doktorat",
    /** The index of research threads, each opening a page of its own. */
    threads: {
      title: "Kierunki badań",
      statuses: {
        published: "Opublikowane",
        ongoing: "Badanie w toku",
        preprint: "Preprint · kolejna praca w przygotowaniu",
        plan: "Plan badań",
      },
      /** Before the papers a thread rests on. */
      papers: "Prace",
      noPapers: "jeszcze brak",
      /** What kind of paper a thread's link names. */
      kinds: { journal: "czasopismo", preprint: "preprint" },
      /** On a thread's page: back to the index, and on to the next thread. */
      back: "Wszystkie kierunki badań",
      next: "Dalej",
    },
    stack: "Publikacje ułożone w stos",
    established: "Co pokazuje",
    author: "Autor",
    authors: "Autorzy",
    status: { published: "Opublikowano", preprint: "Preprint" },
    publicationSummaries: {
      "https://doi.org/10.1016/j.jat.2023.105921":
        "Na stożku brzeg i wierzchołek zmieniają sposób, w jaki rozchodzi się ciepło. Jak oszacować, na ile ogrzanie jednego punktu wpływa na temperaturę w innym? W tej pracy wyznaczamy oszacowania z dołu i z góry, osobno dla stożka i dla jego powierzchni.",
      "https://arxiv.org/abs/2411.15793":
        "Wyobraź sobie dwa stożki zetknięte wierzchołkami. Jak silnie ciepło z jednego punktu wpływa na inny w takim modelu? W tej pracy wyznaczam oszacowania, które na to odpowiadają. Badam też kształty pokrewne i wskazuję przypadki, w których metoda nie daje jeszcze pełnej odpowiedzi.",
      "https://arxiv.org/abs/2610.20106":
        "Czy model zbudowany tylko z rozchodzenia się ciepła i mnożenia funkcji może rozwiązywać równania fizyki? W tej pracy pokazuję, że tak, na przykładzie równania Darcy’ego, które opisuje przepływ przez materiał o zmiennej przepuszczalności.",
    } as Record<string, string>,
    educationHighlights: {
      "2016-10-03": {
        label: "Wydział Matematyki PWr",
        text: "9. miejsce w konkursie TOP 10 na najlepszego absolwenta studiów I stopnia (2019)",
        href: "https://wmat.pwr.edu.pl/o-wydziale/aktualnosci/laureaci-konkursu-top-10-2019-10960.html",
      },
      "2022-10-03": {
        label: "Szkoła Doktorska PWr",
        text: "Średnia ocen 4,75",
      },
      "2019-10-03": {
        label: "Nagroda PTM",
        text: "II miejsce w Konkursie im. Józefa Marcinkiewicza na najlepszą pracę magisterską z matematyki w Polsce",
        href: "https://www.mat.umk.pl/nauka/konkurs-im-jozefa-marcinkiewicza/",
      },
    } as Record<string, { label: string; text: string; href?: string }>,
    degreeSteps: "Stopnie",
    degreeHint: "Wybierz etap, by poznać szczegóły",
    backToRoad: "Wróć do całej drogi",
    newTab: "(otwiera się w nowej karcie)",
    domainNames: {
      "torus-interval": "Torus i odcinek",
      cone: "Stożek",
      revolution: "Bryła obrotowa",
      "double-cone": "Stożek podwójny",
      darcy: "Warstwowa płyta",
    },
    educationHeadlines: {
      "2016-10-03": "Równanie ciepła na torusie i odcinku",
      "2019-10-03": "Równanie ciepła na stożku",
      "2022-10-03": "Ostre oszacowania jąder ciepła Jacobiego",
    } as Record<string, string>,
    advisor: "Promotor",
    researchAreas: "Obszary badawcze",
    publications: "Publikacje",
    error: "Nie udało się załadować danych akademickich",
    tryAgain: "Spróbuj ponownie",
    noData: "Brak dostępnych danych akademickich.",
    view: "Zobacz",
    noPublications: "Brak dostępnych publikacji.",
    noTestimonials: "Brak dostępnych opinii.",
  },
  notFound: {
    title: "Nie znaleziono strony",
    body: "Adres, który otworzyłeś, nie istnieje lub został przeniesiony.",
    home: "Wróć na stronę główną",
  },
};

/**
 * The site's copy in Polish, through the typographic rules once here, so no
 * component has to remember that a one-letter word may not end a line.
 */
export default typesetDeep(pl, "pl");
