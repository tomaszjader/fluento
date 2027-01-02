# Fluento

**[Otwórz aplikację Fluento](https://tomaszjader.github.io/fluento/)**

Fluento pomaga osobom polskojęzycznym ćwiczyć angielski i mandaryński. Słuchasz krótkich zdań, powtarzasz je za lektorem i próbujesz odtworzyć je z pamięci. Możesz zacząć bez zakładania konta.

| Kurs | Bank słów | Lekcje w banku | Dodatkowe ćwiczenia |
| --- | ---: | ---: | --- |
| [Angielski](https://tomaszjader.github.io/fluento/#angielski) | 4000 haseł | 400 | Rozróżnianie podobnych dźwięków |
| [Chiński mandaryński](https://tomaszjader.github.io/fluento/chinski/index.html) | 4000 haseł | 400 | Cztery tony, znaki uproszczone i opcjonalny pinyin |

## Pierwsza lekcja

1. Wybierz język. W kursie mandaryńskiego wybierz **Lekcja 0 · Podstawy**. Cztery części prowadzą od „ja” i „ty” przez przedstawianie się do zamówienia herbaty. Najpierw poznasz 茶 (herbata), potem 绿茶 (zielona herbata), a dopiero później 一杯绿茶 (szklanka zielonej herbaty). W **Postępach** możesz wrócić do każdej części. Krótkie nagrania są dołączone do aplikacji i po zakończeniu pobierania działają offline. Nie musisz instalować głosu mandaryńskiego.
2. Otwórz **Bank 4000 słów** i wybierz paczkę. Każda zawiera 100 lekcji po 10 haseł.
3. Posłuchaj zdania i powtórz je razem z lektorem. Jeśli potrzebujesz więcej czasu, wybierz prędkość **0,75×**.
4. Uzupełnij lukę, a potem spróbuj powiedzieć całe zdanie na podstawie polskiego tłumaczenia.
5. Odsłoń odpowiedź i oceń się przyciskiem **Powtórz**, **Trudne** lub **Umiem**. Aplikacja wykorzysta tę ocenę do zaplanowania powtórek.

W zakładce **Metody** znajdziesz 12 zasad nauki z przykładami. W **Odkrywaj** możesz zapisać własną historię z poznanymi zwrotami. Aby zmienić kurs, wybierz ikonę języków w prawym górnym rogu.

## Trening tonów

W kursie mandaryńskiego wybierz **Trening tonów** na ekranie **Dzisiaj**, w menu **Lekcji 0** lub w zakładce **Mówienie**. Wybierz mā (mama), má (konopie), mǎ (koń) albo mà (besztać). Posłuchaj wzoru, naciśnij **Nagraj** i po komunikacie „Mów teraz” wypowiedz jedną sylabę. Możesz zakończyć próbę wcześniej lub poczekać 3 sekundy.

Porównaj linię przerywaną (schemat tonu) z ciągłą (Twój głos). Możesz odsłuchać siebie. Ocena jest orientacyjna i dotyczy zmian wysokości głosu w pojedynczej sylabie. Nie rozpoznaje słów, samogłosek ani bezwzględnej wysokości tonu 1. Pełny ton 3 ćwiczymy tu w izolacji.

Mikrofon wymaga zgody użytkownika oraz obsługiwanej przeglądarki na HTTPS lub localhost. Nagranie jest przetwarzane lokalnie, bez wysyłania i bez zapisywania w historii. W dziennym celu zapisujemy wyłącznie zaliczenie danego tonu. Analiza wysokości głosu metodą YIN wykorzystuje kod z projektu [Tony](https://github.com/tomaszjader/tony).

## Powtórki

Na ekranie **Dzisiaj** sprawdzisz liczbę kart na dziś lub najbliższy termin. Kropka przy zakładce **Powtórki** oznacza, że czekają tam karty. Otwórz tę zakładkę, żeby zacząć od najstarszych zaległości, wybrać konkretną lekcję albo rozwinąć datę i sprawdzić, jaki materiał wróci. Sesja obejmuje do 20 różnych kart. Nowych słów uczysz się osobno w banku lub w zestawach fiszek.

- **Powtórz** przywraca kartę na koniec sesji. Jeśli przerwiesz naukę, karta pozostanie do powtórzenia.
- **Trudne** ustawia termin na jutro i rozpoczyna cykl od początku.
- **Umiem** korzysta z FSRS w wersji publikowanej przez Pages. Bez modułu stosowane są odstępy 1, 3, 7, 14 i 30 dni. Wcześniejsza udana próba zachowuje ustalony termin.

W banku i na fiszkach termin ustalasz przez ocenę. Sam odsłuch nie planuje powtórki. W mandaryńskim ukończenie części lekcji 0 zapisuje nowy materiał na jutro. Części ukończone przed wprowadzeniem harmonogramu wrócą przy pierwszym otwarciu kursu po aktualizacji.

Przypomnienia działają w aplikacji, osobno dla każdego języka. Po zalogowaniu możesz włączyć Web Push dla wszystkich kursów w ustawieniach danego urządzenia. Harmonogram korzysta z ostatnich zsynchronizowanych danych.

## Postępy i prywatność

Fluento otwiera ostatni kurs na tym urządzeniu. Ikona języków nadal otwiera listę. Odznacz **Otwieraj ostatnio używany język przy starcie**, jeśli wolisz zawsze zaczynać od wyboru języka.

Gość uczy się lokalnie bez zakładania konta. W wersji z włączoną synchronizacją wybierz ikonę chmury i **Kontynuuj z Google**. Przy logowaniu możesz dołączyć postępy i notatki gościa z urządzenia. Na drugim urządzeniu użyj tego samego konta. Zmiany zapisują się lokalnie, a po połączeniu z internetem trafiają do Supabase. Przed zmianą urządzenia możesz wybrać **Synchronizuj teraz** i sprawdzić status.

Konta i gość mają osobne zapisy. Po wylogowaniu kopia konta zostaje w pamięci tej przeglądarki do następnego logowania. Nie używaj tej funkcji na współdzielonym urządzeniu bez zaufanego profilu przeglądarki. Wyczyszczenie danych witryny usuwa lokalne zapisy, również te jeszcze niewysłane. Nagrania z mikrofonu, motyw i ustawienie języka startowego pozostają na urządzeniu.

[Konfiguracja synchronizacji dla administratora](SYNC.md)

## Uruchomienie lokalne

[Pobierz repozytorium jako ZIP](https://github.com/tomaszjader/fluento/archive/refs/heads/main.zip), rozpakuj cały folder i otwórz główny plik `index.html` w przeglądarce. Pliki z nagraniami są częścią projektu, więc po pobraniu możesz ćwiczyć offline.

Jeśli korzystasz z Git i Pythona, możesz też uruchomić lokalny serwer.

```sh
git clone https://github.com/tomaszjader/fluento.git
cd fluento
python -m http.server 8000 --bind 127.0.0.1
```

Otwórz [lokalną stronę Fluento](http://127.0.0.1:8000/). Projekt korzysta z HTML, CSS i JavaScriptu bez etapu kompilacji. Synchronizacja wymaga osobnego wdrożenia opisanego w SYNC.md.

## Materiały i źródła

- Pełne banki można pobrać w formacie CSV dla [angielskiego](./caly-bank.csv) i [mandaryńskiego](./chinski/caly-bank.csv). W aplikacji można też pobrać pojedynczą paczkę.
- Dobór haseł uwzględnia częstość użycia według [wordfreq](https://github.com/rspeer/wordfreq) i dostępność przykładów. Banki obejmują różne formy wyrazów i nie stanowią ścisłego rankingu częstości.
- Większość przykładów pochodzi z [Tatoeba](https://tatoeba.org/) na licencji [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/). Autorów i odnośniki do zdań znajdziesz na kartach oraz w plikach CSV.
- Nagrania są syntetyczne. Znaczenia haseł w paczkach 2–4 i zapis pinyin wygenerowano automatycznie. Część par chińsko-polskich połączono przez wspólne zdanie angielskie, więc tłumaczenia mogą różnić się znaczeniem.
- Zakładka **Metody** odwołuje się do poradnika *Językowy Paszport* (Planeta Abstrakcja, 2024). Ikony pochodzą z [Lucide](https://lucide.dev/).

## Telefon, motyw i tryb offline

Na stronie wyboru języka wybierz **Zainstaluj aplikację**. Jeśli przeglądarka nie wyświetli systemowego instalatora, zobaczysz instrukcje dla Androida i iPhone’a. Instalacja wymaga otwarcia strony przez HTTPS lub lokalny serwer na localhost.

Fluento domyślnie używa motywu systemowego. Przycisk z księżycem lub słońcem zmienia motyw dla obu kursów i zapamiętuje wybór.

Po pierwszym wczytaniu online i zakończeniu zapisu aplikacji możesz otwierać lekcje bez sieci. Nagrania zapisują się podczas odsłuchu. Aby przygotować się do nauki w podróży, wybierz lekcję w banku słów, dotknij **Zapisz nagrania offline** i poczekaj na wynik **10/10**. Przeglądarka może usunąć dane podręczne przy braku miejsca. Pobieranie CSV i otwieranie zewnętrznych źródeł wymaga internetu.

## Narzędzia nauki

Na ekranie Dzisiaj wybierz Rozpocznij naukę. Plan najpierw proponuje maksymalnie 20 zaległych kart, a przy tak dużej kolejce pomija nowe słowa. Lekcja zero po mandaryńsku pozostaje spójną częścią i może przekroczyć limit o kilka haseł. Dobór przykładów liczy nieznane formy wyrazów, więc odmiana i segmentacja tekstu mogą zmienić wynik. A0–B1 to sugestie ćwiczeń, bez certyfikacji poziomu.

Ustawienia w Narzędziach nauki pozwalają pobrać i scalić kopię czterech kursów. Eksport zawiera notatki oraz oceny. Nie zawiera danych logowania ani subskrypcji. Zgłoszenie treści przechodzi do GitHub dopiero po otwarciu linku do publicznego szkicu. Rozmowa z lokalnym modelem zależy od obsługi języka w przeglądarce. Scenki działają niezależnie od modelu.

Przypomnienia wymagają migracji SQL, adresu API w Vault i funkcji reminders z weryfikacją użytkownika w kodzie lub osobnym uwierzytelnieniem zadania cyklicznego. Wymagają publikacji funkcji z verify_jwt=false. Nie umieszczaj sekretów w plikach. Subskrypcje są odrębne dla urządzeń. Po zmianie strefy czasowej ponownie zapisz harmonogram.

Testy mobilne w Pages korzystają z Chromium i symulowanego mikrofonu. Raport kontroli słownictwa jest dostępny w artefaktach GitHub Actions. Ocena tonów sprawdza kontur wysokości głosu, a podział na sylaby jest przybliżony.
