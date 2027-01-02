# Synchronizacja Fluento

Wersja bez konfiguracji otwiera ostatni kurs i działa lokalnie. Podczas publikacji GitHub Actions dodaje klienta Supabase wyłącznie do artefaktu Pages. Adres usługi i klucz publikowalny są widoczne w przeglądarce. Prawa do wierszy egzekwuje baza.

## Konfiguracja od zera

1. Użyj osobnego projektu Supabase. Uruchom migracje z katalogu `supabase/migrations` w kolejności nazw. Druga migracja ogranicza rejestracje w całym projekcie do listy testowej. W prywatnym edytorze SQL dodaj zatwierdzony adres małymi literami do kolumny `email` tabeli `fluento_private.testers`. Bez wpisu rejestracja zostanie odrzucona. Usunięcie wpisu nie unieważnia istniejącego konta.
2. W Supabase ustaw Site URL na katalog strony i dodaj dokładny Redirect URL wskazujący na `auth.html` w tym katalogu. W Google wybierz klienta internetowego. Dodaj origin strony i adres zwrotny skopiowany z konfiguracji Google w Supabase. W trybie testowym dodaj te same konta w Google. Włącz Google w Supabase, wyłącz logowanie hasłem. Identyfikator i sekret klienta Google wpisz wyłącznie u dostawcy Google w Supabase.
3. W repozytorium dodaj dwa sekrety Actions o nazwach `SUPABASE_URL` (HTTPS bez końcowego ukośnika) oraz `SUPABASE_PUBLISHABLE_KEY` (klucz publikowalny). Nie używaj kluczy serwerowych, haseł bazy ani prywatnych tokenów. Nie umieszczaj wartości w plikach, opisach zmian i logach.
4. W Pages wybierz GitHub Actions. Ustaw zmienną Actions `FLUENTO_PAGES` na `true`, aby publikować po zmianach w main. Pierwszą publikację można uruchomić ręcznie z workflow Fluento Pages. Po zmianie konfiguracji uruchom go ponownie. Zamknij wszystkie karty i okna PWA po aktualizacji.

## Sprawdzenie

Uruchom `node tests/sync.cjs`. Na telefonie zaloguj się przez ikonę chmury. Jeśli chcesz przenieść dotychczasowe dane, zaznacz opcję dołączenia zapisów gościa. Oceń fiszkę, sprawdź status, otwórz drugą przeglądarkę i zaloguj się na to samo konto. Porównaj terminy. Powtórz próbę po przejściu offline i przywróceniu sieci. Logowanie PKCE musi zakończyć się w tej samej przeglądarce, w której je rozpoczęto.

## Zakres i konflikty

Każdy kurs ma osobny numer wersji. Równoległy zapis wymusza ponowne pobranie danych i scalenie. Dni nauki i ukończone lekcje są sumowane bez duplikatów. Dla tej samej karty, notatki lub pozycji w lekcji 0 wygrywa nowsza zmiana według czasu urządzenia. Przy rozbieżnych zegarach wynik może być niedokładny. Starsze zapisy bez czasu zachowują wyższy poziom, następnie późniejszą datę. Synchronizujemy stan postępów, bez nagrań, tymczasowej kolejki i pełnej historii edycji. Nie zapisujemy sekretów w repozytorium.
