<div align="center">

# 🍐 PearGardenAPI

**Agenci Claude jako gruszki z taczkami, w pikselowym ogrodzie na Twoim komputerze.**

Piszesz do drzewa, czego potrzebujesz. Drzewo wybiera gruszkę, a gruszka bierze się do pracy. Od razu widać, kto pracuje, a kto czeka na Twoją zgodę.

<img src="docs/gify/ogrod.gif" width="100%" alt="Jesion przyjmuje zadanie, Marian buduje koszyk i prosi o zgodę na uruchomienie testów">

[Instalacja](#instalacja) · [Pierwsze kroki](#pierwsze-kroki) · [Możliwości](#możliwości) · [Bezpieczeństwo](#zgody-i-bezpieczeństwo) · [Koszty](#koszty) · [Pliki](#pliki-projektu) · [Co nowego](ZMIANY.md)

</div>

## Drużyna

<table>
<tr>
<td align="center" width="25%"><img src="docs/gify/postacie/jesion.gif" width="190" alt="Jesion"><br><b>Jesion</b><br>Rozdaje zadania</td>
<td align="center" width="25%"><img src="docs/gify/postacie/gruszkobog.gif" width="190" alt="Gruszko BÓG"><br><b>Gruszko BÓG</b><br>Czuwa nad wszystkimi ogrodami</td>
<td align="center" width="25%"><img src="docs/gify/postacie/bozek.gif" width="190" alt="Bożek"><br><b>Bożek</b><br>Mieszka na pulpicie i prowadzi biuro</td>
<td align="center" width="25%"><img src="docs/gify/postacie/klapsa.gif" width="190" alt="Marian"><br><b>Marian Złota Rączka</b><br>Kowal. Buduje i wozi kod</td>
</tr>
<tr>
<td align="center" width="25%"><img src="docs/gify/postacie/lukasowka.gif" width="190" alt="Gruszlock"><br><b>Gruszlock Holmes</b><br>Tropiciel. Szuka błędów</td>
<td align="center" width="25%"><img src="docs/gify/postacie/faworytka.gif" width="190" alt="Gruszkasso"><br><b>Pablo Gruszkasso</b><br>Bard. Dba o wygląd i modele 3D</td>
<td align="center" width="25%"><img src="docs/gify/postacie/konferencja.gif" width="190" alt="Gruszkiewicz"><br><b>Adam Gruszkiewicz</b><br>Mag. Pisze teksty i dokumentację</td>
<td align="center" width="25%"><img src="docs/gify/postacie/pestka.gif" width="190" alt="Egon"><br><b>Egon Pestka</b><br>Strateg. Pomaga planować</td>
</tr>
</table>

Naraz pracują najwyżej dwie postacie, żeby łatwiej pilnować kosztów. Egon dołącza, gdy w menu klikniesz **Zasadź agenta**.

## Ekrany

Kliknij nagranie, żeby je powiększyć. Projekty, maile i konta są na nich zmyślone.

<table>
<tr>
<td align="center" width="50%" valign="top"><img src="docs/gify/uklad.gif" width="100%" alt="Układ projektów"><br><b>Układ projektów</b><br>Trzy planety: zwykłe projekty, gry na Roblox i modele z Blockbencha. Każde drzewo to jeden projekt.</td>
<td align="center" width="50%" valign="top"><img src="docs/gify/zalaczniki.gif" width="100%" alt="Pliki w rozmowie"><br><b>Pliki w rozmowie</b><br>Wklejasz zdjęcie albo upuszczasz plik, a gruszka go ogląda.</td>
</tr>
<tr>
<td align="center" width="50%" valign="top"><img src="docs/gify/niebo.gif" width="100%" alt="Gruszko BÓG"><br><b>Gruszko BÓG</b><br>Ocenia ogrody, pilnuje commitów i GitHuba.</td>
<td align="center" width="50%" valign="top"><img src="docs/gify/galaktyka.gif" width="100%" alt="Galaktyka skilli"><br><b>Galaktyka skilli</b><br>Planety to repozytoria, z których dodajesz gruszkom skille.</td>
</tr>
<tr>
<td align="center" width="50%" valign="top"><img src="docs/gify/spojrzenie.gif" width="100%" alt="Spojrzenie na ekran"><br><b>Spojrzenie na ekran</b><br>Zaznaczasz fragment ekranu, a bożek go wyjaśnia.</td>
<td width="50%"></td>
</tr>
<tr>
<td align="center" width="50%" valign="top"><img src="docs/gify/menu.gif" width="100%" alt="Menu i ustawienia"><br><b>Menu i ustawienia</b><br>Wszystkie miejsca, koszty i konta pod jednym przyciskiem.</td>
<td align="center" width="50%" valign="top"><img src="docs/gify/wigilia.gif" width="100%" alt="Wigilia"><br><b>Wigilia</b><br>Co roku 24 grudnia gruszki siadają do stołu.</td>
</tr>
<tr>
<td align="center" width="50%" valign="top"><img src="docs/gify/bozek.gif" width="62%" alt="Bożek na pulpicie"><br><b>Bożek na pulpicie</b><br>Tańczy do muzyki, przynosi wiadomości i odpowiada bez otwierania aplikacji.</td>
<td width="50%"></td>
</tr>
</table>

## Instalacja

Potrzebujesz:

- Windows 10 lub 11
- własnego klucza API z [Claude Console](https://platform.claude.com/settings/keys). Płacisz za zużycie bezpośrednio Anthropic. Plan Pro ani Max tu nie działa
- [Node.js](https://nodejs.org) w wersji LTS
- [Git](https://git-scm.com/download/win)

Otwórz PowerShell (zwykły, nie jako administrator) i wklejaj po jednej linii:

```powershell
git clone https://github.com/TaczekTaczkowski/PearGardenAPI.git
cd PearGardenAPI
npm.cmd install
npm.cmd run skrot
```

Na pulpicie pojawi się skrót **PearGardenAPI**. Nie przenoś potem pobranego folderu, bo skrót z niego korzysta. Po przeniesieniu uruchom `npm.cmd run skrot` jeszcze raz.

**Aktualizacja:** zamknij aplikację i w jej folderze uruchom kolejno `git pull`, `npm.cmd install` i `npm.cmd run build`.

## Pierwsze kroki

1. Ustaw limit wydatków w Claude Console. Potem wklej w aplikacji swój klucz API. Pole zobaczysz od razu, a później znajdziesz je w **Menu > Ustawienia > Konta**.
2. W menu wybierz **Układ projektów** i kliknij **+ Nowy ogród**. Projekty leżą w `C:\PearGarden`, a każdy folder to jedno drzewo.
3. Jeśli chcesz, odpowiedz na trzy krótkie pytania. Gruszko BÓG ułoży z nich plan, a praca zacznie się po Twoim **Zezwól**.
4. W ogrodzie kliknij **Co robimy?** i napisz do Jesiona. Możesz też kliknąć gruszkę i napisać prosto do niej.
5. Gdy gruszka chce zmienić plik albo uruchomić komendę, zobaczysz pełną treść i przyciski **Zezwól** oraz **Odrzuć**.

| Skrót | Co robi |
|---|---|
| Ctrl+1 do Ctrl+9 | Przechodzi do ogrodu o tym numerze |
| Ctrl+0 | Otwiera Gruszko BOGA |
| Alt+← i Alt+→ | Poprzedni i następny ekran, tak jak strzałki w lewym dolnym rogu |
| Escape | Chowa rozmowę albo wraca do ogrodu |
| Ctrl+V w polu wiadomości | Dołącza zdjęcie ze schowka |
| Ctrl+Alt+B | Spojrzenie na ekran |

### Pozostałe konta

Wszystkie są opcjonalne. Zielona kropka oznacza połączone konto.

- **GitHub**: do wysyłania kodu. Jeśli brakuje narzędzia GitHub CLI, najpierw się zainstaluje. Kod z okna wpisz na stronie, która się otworzy.
- **Vercel**: do publikowania stron. Za pierwszym razem pobierze się program Vercela, około 140 MB.
- **Roblox**: pokazuje tylko nazwę konta. W Roblox Studio można budować też bez niego.

## Możliwości

### Język polski i angielski

Na dole menu wybierz **Polski** albo **English**. Zmienią się teksty we wszystkich oknach, a agenci dostaną zasadę, by odpowiadać w tym języku. Imiona postaci i dawne wiadomości zostają bez zmian.

### Pliki i zdjęcia w rozmowie

Kliknij spinacz, upuść pliki na rozmowę albo wklej zdjęcie przez Ctrl+V. Jedna wiadomość mieści 8 plików, do 20 MB każdy i 50 MB razem.

Gruszka czyta dołączone pliki bez pytania. Bożek nie ma dostępu do plików na dysku, więc przyjmuje tylko zdjęcia, PDF-y i krótkie pliki tekstowe. Kopie leżą w `%APPDATA%\PearGardenAPI\zalaczniki`, a te starsze niż 30 dni znikają przy starcie aplikacji.

### Kolejka wiadomości

Gdy postać pracuje, możesz pisać dalej. Wiadomości czekają nad polem tekstowym i ruszają po kolei, a krzyżyk usuwa tę, której już nie chcesz. **Zatrzymaj** kończy pracę i czyści kolejkę, ale treść usuniętych wiadomości zostaje w czacie.

### Rozmowa głosowa

Kliknij mikrofon obok pola wiadomości i mów. Po chwili ciszy wiadomość wyśle się sama, a postać odpowie na głos i znów zacznie słuchać. **Wyślij** kończy wypowiedź od razu, a **Pomiń** przerywa czytanie. Drugie kliknięcie mikrofonu kończy rozmowę. Gdy przez 20 sekund nikt się nie odzywa, mikrofon wyłącza się sam.

Za pierwszym razem pobierze się program do rozpoznawania mowy, około 200 MB. Działa na Twoim komputerze: nagranie jest od razu kasowane, a do Claude trafia tylko tekst. Postacie mówią głosami wbudowanymi w Windows. O zgodach decydujesz tylko w okienku, nie głosem.

### Karmienie i podlewanie

Po udanym zadaniu nad gruszką pojawia się przycisk **Nakarm**, a nad Jesionem **Podlej**. Jesion czeka, aż skończą wszystkie gruszki. Jedno zadanie to jedna nagroda. To tylko zabawa: nic nie kosztuje.

### Gruszko BÓG

Sprawdza ogrody i zleca poprawki. Po jednej Twojej wiadomości wraca do ogrodu najwyżej 3 razy, żeby koszt nie rósł bez końca.

| Tryb | Co robi |
|---|---|
| **Narada** | Pyta, co zmienić, i każda zmiana czeka na Twoją zgodę. Ten tryb jest włączony na początku. |
| **Równowaga** | Drobiazgi rozstrzyga sam, o ważne sprawy pyta. |
| **Rozkaz** | Sam ocenia, zleca poprawki i odpowiada na prośby gruszek o zgodę. |

W zakładce **Commity i GitHub** zrobisz commit, wyślesz go na GitHuba albo opublikujesz stronę na Vercelu. Nowe repozytoria są zawsze prywatne, a opublikowana strona jest widoczna dla wszystkich.

### Galaktyka skilli

Skill to instrukcja, która uczy gruszkę konkretnej pracy. Na początku w szopie jest 15 skilli. W galaktyce znajdziesz kolejne na GitHubie i dodasz je jednym kliknięciem.

### Bożek i jego biuro

Mała złota gruszka stoi na pulpicie. Kliknij ją, żeby porozmawiać, albo przeciągnij w inne miejsce. Prawy przycisk myszy otwiera menu. Gdy używasz aplikacji, bożek przechodzi na jej ekran.

W biurze ukryto 13 sekretów. Poczta, Dysk i Kalendarz Google nie działają na kluczu API, więc ekran w biurze jest pusty.

**Spojrzenie na ekran** (Ctrl+Alt+B) robi zdjęcie ekranu. Możesz zaznaczyć fragment i wybrać polecenie. Nic nie wychodzi z komputera, dopóki go nie wyślesz, a aplikacja nie zapisuje zdjęcia na dysku.

### Gry na Roblox (wersja próbna)

1. Otwórz projekt w Roblox Studio i zapisz go raz ręcznie.
2. W Asystencie wejdź w **... > Manage MCP Servers** i włącz **Enable Studio as MCP server**.
3. Na planecie Roblox kliknij stan połączenia pod tytułem, a potem **Sprawdź**.

Marian buduje, a Gruszlock ogląda i testuje. W ogrodzie gry są przyciski **Rozejrzyj się**, **Przetestuj**, **Przed publikacją** i **Kopia gry**. Gruszki mają zakaz publikowania gry i wydawania Robuxów.

### Modele w Blockbenchu (wersja próbna)

Potrzebny jest [Blockbench](https://www.blockbench.net) i wtyczka [Blockbench MCP](https://github.com/jasonjgardner/blockbench-mcp-plugin). To osobny projekt innego autora, więc dodajesz ją samodzielnie:

1. Na planecie Blockbench kliknij stan połączenia, potem **Jak podłączyć** i **Kopiuj adres wtyczki**.
2. W Blockbenchu wejdź w **File > Plugins > Load Plugin from URL**, wklej adres i zatwierdź.
3. Wróć do aplikacji i kliknij **Sprawdź**.

Modele buduje Pablo. Ogląda bez pytania, a zmiany pokazuje w oknie zgody. Przy Auto-zgodzie nie pyta o nic, także o pliki spoza projektu i adresy internetowe. Uruchamianie dowolnego kodu w Blockbenchu jest zablokowane.

### Paczki grafik

Paczka zmienia wygląd aplikacji, tak jak texture pack w grze. To folder z obrazkami i ustawieniami, bez kodu. Znajdziesz je w **Menu > Ustawienia > Paczki grafik**.

- **Retro look** jest dołączona i przywraca gruszki z pierwszej wersji ogrodu.
- **Nowa z domyślnych** zapisuje obecne grafiki w nowym folderze. Przerób obrazki i wróć do aplikacji, a zmiany same się pokażą. Rozmiary opisuje `CZYTAJ.txt` w tym folderze.
- **Wczytaj folder** dodaje paczkę od kogoś innego.

Poza `pack.json` każdy plik jest opcjonalny. Czego paczka nie ma, to rysuje aplikacja.

## Zgody i bezpieczeństwo

- Gruszki czytają pliki projektu bez pytania. Zmiany i komendy czekają na **Zezwól**.
- **Auto-zgoda** w menu wyłącza wszystkie pytania. Na początku jest wyłączona, a po włączeniu przycisk menu robi się żółty.
- Auto-zgoda obejmuje też GitHuba, publikowanie i kasowanie plików. Duże zadania idą dalej bez przerwy. Zatrzymuje je dopiero dzienny limit kosztu z ustawień.
- Klucz API leży zaszyfrowany przez Windows na Twoim komputerze i trafia tylko do Anthropic. Komendy uruchamiane przez gruszki go nie dostają. Usuniesz go w **Konta**.
- Logowanie do GitHuba, Vercela i Robloxa obsługują oficjalne programy i przeglądarka. Aplikacja nie widzi haseł.
- Rozmowy zapisują się w `%APPDATA%\PearGardenAPI\rozmowy.md`, tylko na tym komputerze.
- Jesion, gruszki i Gruszko BÓG pamiętają rozmowy po ponownym uruchomieniu. Bożek zaczyna od nowa.
- W tych samych danych aplikacji leży krótka notatka o każdym projekcie: ustalenia Jesiona i 6 ostatnich zadań.

## Koszty

- Każda praca gruszek kosztuje. Rachunek wystawia Anthropic, według cennika API.
- **Ustaw limit wydatków w Claude Console.** To jedyna twarda granica. Limity w aplikacji opierają się na szacunku.
- Aplikacja robi przerwę, gdy szacowany koszt dnia dojdzie do 5 $. Zaczęte zadania mogą tę kwotę przekroczyć. Próg zmienisz w **Menu > Ustawienia > Koszty**.
- Przy dużym zadaniu, domyślnie co około 3 $, postać pyta: **Kontynuuj** albo **Zakończ**. Przy Auto-zgodzie pracuje dalej sama, aż do dziennego limitu.
- Jesion i Gruszko BÓG pracują na modelu Sonnet. Opus włącza się tylko przy najtrudniejszych sprawach.
- Drobną prośbę do Jesiona sprawdza najpierw tani model Haiku i przekazuje ją prosto do jednej gruszki.
- Do nowego zadania od Jesiona gruszka zaczyna krótką rozmowę z notatką o projekcie zamiast całej dawnej historii. Sam zrobisz to przyciskiem **Nowy temat? Zacznij nową rozmowę** pod ostatnią wiadomością.
- Gruszko BÓG zleca najwyżej jedną poprawkę, a potem pyta, czy kontynuować.
- Po kliknięciu paska z kosztem zobaczysz, kto ile zużył w ostatnich 7 dniach. „Zużycie (szacunek)” to orientacyjna wartość, a nie rachunek.

## Gdy coś nie działa

| Problem | Rozwiązanie |
|---|---|
| `node` albo `git` nie jest rozpoznawane | Zainstaluj program z listy wyżej i otwórz nowe okno PowerShell |
| „Najpierw dodaj swój klucz API” | Wklej klucz w **Menu > Ustawienia > Konta** |
| Skończyły się środki na koncie API | Doładuj konto albo zmień limit w Claude Console |
| „Blockbench niepodłączony” | Otwórz Blockbencha z wtyczką i kliknij **Sprawdź** |
| Skrót nie działa | Uruchom `npm.cmd run skrot` w folderze aplikacji |

## Pliki projektu

Aplikacja używa Electrona, Reacta, TypeScriptu i Claude Agent SDK. Postacie i sceny rysuje kod na płótnie, bez gotowych obrazków.

```text
src/
├─ main/                  proces główny: tu działają agenci
│  ├─ index.ts            okna i połączenie z ekranem
│  ├─ keeper.ts           ogrody, postacie i ustawienia
│  ├─ agent.ts            jedna postać: rozmowa z SDK, zgody i przerwy
│  ├─ personas.ts         charaktery i instrukcje postaci
│  ├─ tree.ts, heaven.ts  narzędzia Jesiona i Gruszko BOGA
│  ├─ slots.ts            najwyżej dwie pracujące postacie naraz
│  ├─ uploads.ts, photo.ts  załączniki i zdjęcia
│  ├─ memory.ts, journal.ts pamięć i zapis rozmów
│  ├─ studio.ts, roblox.ts  Roblox Studio i konto Roblox
│  ├─ blockbench.ts       co wolno Pablowi w Blockbenchu
│  ├─ office.ts, pal.ts, look.ts  biuro, bożek na pulpicie, zdjęcie ekranu
│  ├─ git.ts, github.ts, vercel.ts  commity, skille z GitHuba, publikacja
│  └─ packs.ts            sprawdzanie paczek grafik
├─ preload/index.ts       jedyne funkcje dostępne dla ekranu
├─ renderer/src/          ekran w Reakcie
│  ├─ App.tsx, Garden.tsx ogród
│  ├─ Trail.tsx           strzałki Wstecz i Dalej
│  ├─ Space.tsx           Układ projektów i Galaktyka skilli
│  ├─ Conversation.tsx, Attachments.tsx  rozmowa i załączniki
│  ├─ Heaven.tsx, Office.tsx, Pal.tsx, Look.tsx  pozostałe ekrany i okna
│  ├─ styles.css          wygląd okienek
│  └─ world/              rysowanie scen i postaci
│     ├─ pixel.ts         pędzle i siatka pikseli
│     ├─ world.ts         ogród, pear.ts: gruszki, rpg.ts: stroje, cart.ts: taczki
│     ├─ space.ts         planety i galaktyka
│     └─ skin.ts, dress.ts  zakładanie paczki grafik
└─ shared/                typy, paleta kolorów, format paczek i teksty
   ├─ i18n.ts            wybór języka
   └─ en.ts              angielskie tłumaczenia
docs/gify/                nagrania do tego pliku
ikona/                    ikona aplikacji
paczki/retro-look/        dołączona paczka grafik
skillbox/                 dołączone skille i ich licencje
skrypty/skrot.ps1         skrót na pulpicie
```

| Komenda | Co robi |
|---|---|
| `npm run dev` | Uruchamia wersję, która odświeża się po zmianach |
| `npm run typecheck` | Sprawdza typy |
| `npm run build` | Buduje aplikację do folderu `out` |

## Licencje i użytek

Kod jest otwarty, na licencji [MIT](LICENSE): możesz go używać, zmieniać i rozdawać, jeśli zostawisz treść licencji z podpisem autora. Dostajesz go bez gwarancji, a autor nie odpowiada za szkody.

**Prośba autora:** nie używaj tego kodu, żeby szkodzić ludziom, autorowi ani Anthropic. Korzystanie z Claude podlega też [zasadom Anthropic](https://www.anthropic.com/legal/aup), a licencja tego kodu ich nie zmienia. Nie podawaj swojej wersji za produkt autora ani Anthropic.

Rozmowa głosowa pobiera program [whisper.cpp](https://github.com/ggml-org/whisper.cpp) i model Whisper, oba na licencji MIT.

Aplikacja działa tylko z własnym kluczem API i nie oferuje logowania claude.ai. To nie jest oficjalny produkt Anthropic, Roblox ani Blockbench.

Dołączone skille pochodzą z publicznych repozytoriów, a ich licencje są w `skillbox/licencje` i w folderach skilli. Licencja czcionki VT323 jest w `src/renderer/src/font`.
