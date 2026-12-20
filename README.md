# BalconyPig

[Świnki na balkonie](https://tomaszjader.github.io/balcony-pig/) to fikcyjna historia Chrumki i Łatki z piątego piętra. Strona należy do serii z [BalconyCow](https://tomaszjader.github.io/balcony-cow/) i [BalconyFarm](https://tomaszjader.github.io/balcony-farm/).

## Jak działa strona

- Film z Higgsfielda reaguje na przewijanie strony w obie strony. Przycisk „Posłuchaj” odtwarza całą scenę z dźwiękiem. Przy włączonym ograniczeniu ruchu film jest pobierany dopiero na życzenie.
- Wirtualna skarbonka liczy kwotę po wybranej liczbie dni, brakującą sumę oraz liczbę dni potrzebnych do osiągnięcia celu. Obliczenia w groszach zakładają stałą wpłatę od pierwszego dnia, bez odsetek. Strona nie przyjmuje pieniędzy.
- Formularz lokalnie przygotowuje treść wiadomości. Użytkownik może ją skopiować lub otworzyć w programie pocztowym i samodzielnie wysłać. Adres odbiorcy jest w index.html i app.js.
- Zdjęcia i film z Higgsfielda są w katalogu assets. Kroje DM Sans i Fraunces wraz z licencjami SIL Open Font License są w katalogu fonts.

## Uruchomienie

Z katalogu głównego projektu wykonaj `python3 -m http.server 8000` i otwórz http://localhost:8000/. Strona nie wymaga kompilacji, kluczy API ani dodatkowych pakietów.

GitHub Pages publikuje zawartość katalogu głównego gałęzi `main`. Ścieżki do zasobów są względne. Przy zmianie adresu strony zaktualizuj canonical i metadane Open Graph w index.html.
