# Feature Specification: UGC Video Generator

**Feature Branch**: `001-ugc-video-generator`
**Created**: 2026-01-14
**Status**: Draft
**Input**: User description: "UGC Marketer - aplikacja do generowania materiałów marketingowych wideo z AI"

## Clarifications

### Session 2026-01-14

- Q: Jak system ma obsługiwać błędy generowania AI? → A: Komunikat błędu + przycisk "Spróbuj ponownie" (retry na tym samym kroku)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Konfiguracja API (Priority: P1)

Jako użytkownik chcę skonfigurować klucze API zewnętrznych serwisów, aby móc korzystać z funkcji generowania treści.

**Why this priority**: Bez skonfigurowanych kluczy API żadna inna funkcjonalność nie będzie działać. To jest warunek wstępny dla całej aplikacji.

**Independent Test**: Można w pełni przetestować wprowadzając klucze API i weryfikując, że są zapisane i dostępne przy kolejnych wizytach.

**Acceptance Scenarios**:

1. **Given** użytkownik otwiera aplikację po raz pierwszy, **When** przechodzi do ustawień, **Then** widzi formularz do wprowadzenia kluczy API (Google AI, FAL AI)
2. **Given** użytkownik wprowadził klucze API, **When** zamknie i ponownie otworzy aplikację, **Then** klucze są nadal zapisane
3. **Given** użytkownik nie wprowadził kluczy API, **When** próbuje przejść do następnego kroku, **Then** widzi komunikat o konieczności skonfigurowania kluczy

---

### User Story 2 - Definiowanie marki (Priority: P1)

Jako marketer chcę zdefiniować markę poprzez podanie URL strony firmowej, aby system automatycznie wyciągnął informacje o marce i zaproponował wypełnienie formularza.

**Why this priority**: Dane marki są kontekstem dla wszystkich generowanych treści. Bez marki nie można tworzyć spójnych materiałów marketingowych.

**Independent Test**: Można przetestować wklejając URL strony i weryfikując, że formularz jest częściowo wypełniony danymi z analizy strony.

**Acceptance Scenarios**:

1. **Given** użytkownik jest na kroku definiowania marki, **When** wkleja URL strony i klika "Parsuj", **Then** system analizuje stronę i wypełnia formularz dostępnymi danymi
2. **Given** system wypełnił formularz danymi, **When** użytkownik przegląda pola, **Then** widzi oznaczenie które pola zostały wypełnione automatycznie (✓), a które wymagają uzupełnienia (⚠)
3. **Given** system nie znalazł niektórych danych, **When** użytkownik próbuje przejść dalej, **Then** widzi komunikat o konieczności uzupełnienia wymaganych pól
4. **Given** formularz jest wypełniony, **When** użytkownik modyfikuje dowolne pole, **Then** zmiany są zapisywane
5. **Given** marka jest zdefiniowana, **When** użytkownik wraca do tego kroku, **Then** widzi wcześniej zapisane dane

---

### User Story 3 - Generowanie postaci (Priority: P1)

Jako twórca treści chcę wygenerować wirtualną postać na podstawie opisu tekstowego, aby mieć awatara do materiałów reklamowych.

**Why this priority**: Postać jest kluczowym elementem wideo UGC. Bez postaci nie można wygenerować materiału wideo.

**Independent Test**: Można przetestować wprowadzając opis postaci i weryfikując, że generowany jest obraz w formacie pionowym.

**Acceptance Scenarios**:

1. **Given** użytkownik jest na kroku generowania postaci, **When** wprowadza opis tekstowy i klika "Generuj", **Then** system generuje obraz postaci i wyświetla podgląd
2. **Given** wygenerowany obraz nie odpowiada użytkownikowi, **When** klika "Regeneruj", **Then** system generuje nowy obraz
3. **Given** użytkownik jest zadowolony z obrazu, **When** klika "Dalej", **Then** obraz jest zapisywany i użytkownik przechodzi do następnego kroku
4. **Given** generowanie trwa, **When** użytkownik czeka, **Then** widzi wskaźnik postępu

---

### User Story 4 - Generowanie i edycja scenariusza (Priority: P2)

Jako marketer chcę podać krótki prompt opisujący co postać ma reklamować, a system wygeneruje scenariusz który mogę edytować.

**Why this priority**: Scenariusz określa treść przekazu reklamowego. Możliwość edycji daje kontrolę nad finalnym przekazem.

**Independent Test**: Można przetestować wprowadzając prompt i weryfikując, że generowany jest edytowalny scenariusz uwzględniający kontekst marki.

**Acceptance Scenarios**:

1. **Given** użytkownik jest na kroku promptu, **When** widzi kontekst marki i wprowadza prompt, **Then** dane marki są widoczne jako kontekst (read-only)
2. **Given** użytkownik wprowadził prompt, **When** klika "Generuj scenariusz", **Then** system generuje krótki scenariusz (max 50 słów) dopasowany do marki
3. **Given** scenariusz jest wygenerowany, **When** użytkownik przechodzi do edycji, **Then** może modyfikować tekst w edytorze
4. **Given** użytkownik edytuje scenariusz, **When** wpisuje tekst, **Then** widzi licznik znaków informujący o długości
5. **Given** scenariusz jest gotowy, **When** użytkownik klika "Dalej", **Then** edytowany scenariusz jest zapisywany

---

### User Story 5 - Konfiguracja brandingu (Priority: P2)

Jako właściciel marki chcę skonfigurować jak elementy brandingowe (logo, kolory) mają pojawiać się w wideo.

**Why this priority**: Branding zapewnia spójność wizualną z marką. Konfigurowalne opcje pozwalają dostosować wideo do różnych platform.

**Independent Test**: Można przetestować zmieniając ustawienia brandingu i weryfikując podgląd z nałożonymi elementami.

**Acceptance Scenarios**:

1. **Given** użytkownik jest na kroku brandingu, **When** włącza opcję logo, **Then** widzi wybór pozycji logo (4 opcje: rogi)
2. **Given** logo jest włączone, **When** użytkownik wybiera pozycję, **Then** podgląd pokazuje logo w wybranym miejscu
3. **Given** użytkownik włącza ramkę, **When** wybiera kolor, **Then** podgląd pokazuje ramkę w kolorach marki
4. **Given** konfiguracja jest gotowa, **When** użytkownik klika "Generuj wideo", **Then** rozpoczyna się proces generowania

---

### User Story 6 - Generowanie i pobieranie wideo (Priority: P1)

Jako użytkownik chcę wygenerować finalne wideo z lip-sync i pobrać je na dysk.

**Why this priority**: To jest główny cel aplikacji - dostarczenie gotowego materiału wideo do wykorzystania w kampaniach.

**Independent Test**: Można przetestować uruchamiając generowanie i weryfikując, że powstaje plik MP4 z zsynchronizowanym ruchem ust.

**Acceptance Scenarios**:

1. **Given** użytkownik uruchomił generowanie wideo, **When** proces trwa, **Then** widzi postęp (generowanie audio → generowanie wideo)
2. **Given** wideo zostało wygenerowane, **When** użytkownik widzi wynik, **Then** może odtworzyć wideo w odtwarzaczu
3. **Given** wideo jest gotowe, **When** użytkownik klika "Pobierz", **Then** plik MP4 jest pobierany na dysk
4. **Given** wideo jest gotowe, **When** użytkownik klika "Nowy projekt", **Then** wraca do kroku definiowania marki z możliwością ponownego użycia zapisanej marki

---

### Edge Cases

- **URL niedostępny lub nieprawidłowy**: System wyświetla komunikat błędu z przyciskiem "Spróbuj ponownie", użytkownik może poprawić URL lub spróbować ponownie
- **Błąd generowania obrazu postaci**: System wyświetla komunikat błędu z przyciskiem "Spróbuj ponownie", użytkownik pozostaje na kroku generowania postaci
- **Usługi AI niedostępne lub błąd API**: System wyświetla komunikat błędu z przyciskiem "Spróbuj ponownie", użytkownik może ponowić operację na tym samym kroku
- **Scenariusz zbyt długi dla TTS**: System wyświetla komunikat o przekroczeniu limitu z przyciskiem powrotu do edycji scenariusza
- **Odświeżenie strony w trakcie procesu**: Dane zapisane w localStorage są zachowane, użytkownik może kontynuować od ostatniego zapisanego stanu
- **Nieprawidłowe lub wygasłe klucze API**: System wyświetla komunikat o błędzie autoryzacji z przyciskiem "Spróbuj ponownie" i sugestią sprawdzenia kluczy w ustawieniach

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST pozwalać użytkownikowi skonfigurować klucze API (Google AI, FAL AI) i przechowywać je lokalnie
- **FR-002**: System MUST parsować stronę internetową na podstawie URL i wyciągać informacje o marce (logo, kolory, nazwa, produkty, ton komunikacji, wartości, grupa docelowa)
- **FR-003**: System MUST wyświetlać formularz marki z oznaczeniem pól wypełnionych automatycznie i pól wymagających uzupełnienia
- **FR-004**: System MUST pozwalać użytkownikowi edytować wszystkie pola formularza marki przed przejściem dalej
- **FR-005**: System MUST generować obraz postaci na podstawie promptu tekstowego w formacie pionowym (9:16)
- **FR-006**: System MUST pozwalać użytkownikowi regenerować obraz postaci jeśli nie jest zadowalający
- **FR-007**: System MUST generować scenariusz reklamowy na podstawie promptu użytkownika i kontekstu marki
- **FR-008**: System MUST ograniczać scenariusz do maksymalnie 50 słów odpowiednich na 3-5 sekund mówienia
- **FR-009**: System MUST pozwalać użytkownikowi edytować wygenerowany scenariusz przed generowaniem wideo
- **FR-010**: System MUST wyświetlać licznik znaków podczas edycji scenariusza
- **FR-011**: System MUST pozwalać konfigurować pozycję logo (4 pozycje: top-left, top-right, bottom-left, bottom-right)
- **FR-012**: System MUST pozwalać włączać/wyłączać wyświetlanie logo w wideo
- **FR-013**: System MUST pozwalać włączać/wyłączać ramkę w kolorach marki
- **FR-014**: System MUST generować audio (synteza mowy) na podstawie scenariusza
- **FR-015**: System MUST generować wideo z lip-sync łączące obraz postaci z wygenerowanym audio
- **FR-016**: System MUST nakładać elementy brandingowe (logo, ramka) na wygenerowane wideo zgodnie z konfiguracją
- **FR-017**: System MUST zapisywać wygenerowane pliki (obrazy, audio, wideo) na dysku lokalnym
- **FR-018**: System MUST pozwalać użytkownikowi pobrać wygenerowane wideo w formacie MP4
- **FR-019**: System MUST wyświetlać postęp podczas operacji generowania (obrazu, audio, wideo)
- **FR-020**: System MUST wyświetlać odtwarzacz wideo do podglądu wygenerowanego materiału
- **FR-021**: System MUST prowadzić użytkownika przez 7-krokowy proces w formie wizarda
- **FR-022**: System MUST walidować wymagane pola przed przejściem do następnego kroku wizarda
- **FR-023**: System MUST wyświetlać czytelny komunikat błędu z przyciskiem "Spróbuj ponownie" gdy operacja AI nie powiedzie się, pozwalając użytkownikowi pozostać na bieżącym kroku i ponowić operację

### Key Entities

- **Brand**: Reprezentuje markę/firmę - zawiera nazwę, logo, kolory (primary, secondary, accent), fonty, ton komunikacji, tagline, listę produktów/usług, grupę docelową, wartości marki
- **Character**: Reprezentuje wygenerowaną postać AI - zawiera prompt użyty do generacji, ścieżkę do pliku obrazu, powiązanie z marką
- **Project**: Reprezentuje pojedynczy projekt wideo - zawiera powiązanie z marką i postacią, prompt użytkownika, wygenerowany i edytowany scenariusz, konfigurację brandingu, ścieżki do plików audio i wideo, status projektu
- **Settings**: Konfiguracja aplikacji - zawiera klucze API do zewnętrznych serwisów

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Użytkownik może przejść przez cały proces od wklejenia URL do pobrania wideo w mniej niż 10 minut (nie licząc czasu generowania przez AI)
- **SC-002**: Parsowanie strony internetowej poprawnie wyciąga co najmniej 60% dostępnych informacji o marce
- **SC-003**: Wygenerowany scenariusz jest spójny z tonem i wartościami zdefiniowanej marki
- **SC-004**: Wideo wyjściowe ma format 9:16 (1080x1920) i długość 3-5 sekund
- **SC-005**: Lip-sync w wideo jest zsynchronizowany z audio (usta poruszają się zgodnie z mową)
- **SC-006**: Elementy brandingowe (logo, ramka) są widoczne i poprawnie pozycjonowane w wideo
- **SC-007**: Wszystkie wygenerowane pliki są zapisywane na dysku i dostępne do pobrania
- **SC-008**: Użytkownik może edytować każde pole formularza marki niezależnie od tego czy zostało wypełnione automatycznie

## Assumptions

- Użytkownik posiada własne klucze API do Google AI i FAL AI
- Strony internetowe marek mają standardową strukturę HTML z meta tagami, OG tagami i CSS
- Użytkownik ma stabilne połączenie internetowe do komunikacji z zewnętrznymi serwisami AI
- Przeglądarka użytkownika obsługuje localStorage i odtwarzanie wideo HTML5
- Wygenerowane pliki są przechowywane lokalnie i nie wymagają zewnętrznego hostingu
