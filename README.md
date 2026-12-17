# 🛠️ Monorepo for bygger og fyllut

Byggeren lar deg bygge form.io-skjemaer. Publisering av skjema vil bli en ny commit i
[skjemautfylling-formio repoet](https://github.com/navikt/skjemautfylling-formio),
og disse dataene vil så deployes sammen med fyllut.

## 📖 Terminologi

Se [Norwegian-to-English terminology](docs/terminology.md) for foretrukne engelske navn på norske fagtermer i kode.

## Regler for utvikling

- [Backend](docs/backend.md)
- [Frontend](docs/frontend.md)
- [Skjemainteraksjon og validering](docs/form-interaction.md)
- [Testing](docs/testing.md)
- [Systemoversikt](docs/system-overview.md)

## 🚀 Utvikling

## Installere pakker lokalt

For å installere npm-pakker med @navikt-scope må man autentisere seg for registry `npm.pkg.github.com`,
så hvis man får `401 Unauthorized` eller `Couldn't find package "@navikt/<pkgname>" required by "<other-pkgname>"
on the "npm" registry.` ved installering må man kjøre følgende kommando:

    npm login --scope=@navikt --registry=https://npm.pkg.github.com

Logg på med github-brukernavn, og passordet man skal oppgi er et personlig access token (classic) som kan
genereres under [developer settings på GitHub](https://github.com/settings/tokens).
Token trenger kun `read:packages`. Husk å enable SSO for navikt-orgen!

_(Les mer om bruk av Github npm registry i Nav her: https://github.com/navikt/frontend#github-npm-registry)_

## 📦 Kommandoer

| **Kommando**                   | **Beskrivelse**                                                             |
| ------------------------------ | --------------------------------------------------------------------------- |
| `pnpm install`                 | Installerer alle avhengigheter                                              |
| `pnpm start`                   | Starter både Bygger og Fyllut, inkludert backend                            |
| `pnpm start:bygger`            | Starter kun Bygger med backend                                              |
| `pnpm start:fyllut`            | Starter kun Fyllut med backend                                              |
| `pnpm build`                   | Bygger React-appene (ikke nødvendig for lokal utvikling)                    |
| `pnpm preview:bygger`          | Starter Bygger fra bygd kode (`dist`-mappen)                                |
| `pnpm preview:fyllut`          | Starter Fyllut fra bygd kode (`dist`-mappen)                                |
| `pnpm test`                    | Kjører alle tester                                                          |
| `pnpm test:coverage`           | Tester med rapportering av dekningsgrad                                     |
| `pnpm cypress:bygger`          | Kjører Cypress-tester for Bygger                                            |
| `pnpm cypress:fyllut`          | Kjører Cypress-tester for Fyllut                                            |
| `pnpm playwright:fyllut`       | Kjører Playwright-tester for Fyllut med egne servere og mocks               |
| `pnpm playwright:fyllut:built` | Kjører Playwright-tester for Fyllut mot ferdig bygget kode                  |
| `pnpm start:fyllut:mocks`      | Starter Fyllut med mocks på ledige porter og skriver Cypress runtime config |
| `pnpm start:bygger:mocks`      | Starter Bygger på ledige porter og skriver Cypress runtime config           |
| `pnpm mocks:fyllut`            | Starter bare Mocks Server for Fyllut ved manuell feilsøking                 |
| `pnpm check-types`             | Sjekker TypeScript-typer                                                    |
| `pnpm clean`                   | Sletter `node_modules`, `dist`, `build`, `coverage` for alle pakker         |
| `pnpm lint`                    | Sjekker kodekvalitet                                                        |
| `pnpm get-tokens`              | Henter tokens for lokal kjøring (`bygger` er standard, `fyllut`, `all`)     |

## 🔒 cplt-sandbox (for agenter og lokal kjøring)

Vi kjører Copilot/AI-agenter i [cplt](https://github.com/navikt/cplt), en sandbox som lar agenter skrive kode,
men hindrer dem i å lese hemmeligheter, pushe til main eller eksfiltrere data. Repoet har en committet policy i
`.cplt.toml` som gjelder hele teamet.

### Kom i gang med cplt

Se instruksjoner for installering i [cplt repoet](https://github.com/navikt/cplt#install).

```bash
cplt trust accept --all        # godkjenn repoets .cplt.toml (kjøres i repo-roten)
cplt                           # kjør `copilot` i sandbox
```

NB! `.cplt.toml` leses fra git HEAD, så agenten kan ikke endre sin egen policy underveis.

### Personlig config for Cypress

Noen tillatelser som Cypress trenger er maskinspesifikke, og cplt tillater dem derfor **ikke** i den committede
`.cplt.toml`. Disse må hver enkelt legge i sin egen `~/.config/cplt/config.toml`, kjør `cplt --init-config` for å
opprette denne filen hvis den ikke finnes. Legg til følgende under `[sandbox]`-seksjonen:

```toml
[sandbox]
# Lar Cypress kjøre sin egen Chrome/Electron-binær som pakkes ut i ~/.cache (exec
# derfra er blokkert som standard). Gjelder også `pnpm dlx`. `copilot/pkg` er bare nødvendig på Linux pga. at copilot
# sin npm-pakke bare er en wrapper som kjører `copilot` fra cache.
allow_cache_exec = ["Cypress", "pnpm/dlx", "copilot/pkg"]

# cplt fjerner DISPLAY ved env-sanering. Uten DISPLAY tror Cypress at det
# ikke finnes en X-server og prøver å starte sin egen Xvfb. Ved å sende
# DISPLAY videre bruker Cypress vertens X-server (som ved kjøring uten sandbox).
pass_env = ["DISPLAY"]
```

Cypress-konfigurasjonen i repoet starter i tillegg Chromium/Electron med `--no-sandbox`, fordi cplt sin seccomp-filter
blokkerer den nøstede Chromium-sandboxen. cplt sin Landlock + seccomp er fortsatt sikkerhetsgrensen.

## ⚙️ Lokal konfigurasjon med dotenv

Vi bruker hovedsaklig [dotenv](https://www.npmjs.com/package/dotenv) for å konfigurere applikasjonene ved kjøring
lokalt, og det er to steder det kan være interessant å opprette .env-filer:

| Filnavn                                     | Beskrivelse                                                                                                                                                                                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <nobr>`packages/bygger-backend/.env`</nobr> | Byggeren kan startes lokalt uten å sette noen miljøvariabler, men i .env-filen kan man overstyre ulike miljøvariablerf.eks. hvis man ønsker å kjøre mot lokal Fyllut (`FYLLUT_BASE_URL`), egen Pusher-instans eller man vil endre loglevel. |
| <nobr>`packages/fyllut-backend/.env`</nobr> | FyllUt kan startes lokalt uten å sette noen miljøvariabler, men for at alle funksjoner skal fungere så må man leggeinn konfigurasjon i denne filen.                                                                                         |

### 📝 Frontend logger

Både bygger og fyllut har støtte for å logge feil som skjer i frontend. Begge backends har et endepunkt
`/api/log/(info|error)` som tar feilmeldinger fra frontend og logger de.

I fyllut er det for øvrig mulig å konfigurere frontend logger til å kun logge i nettleserens konsoll, noe som kan være
nyttig under debugging lokalt. Dette gjøres ved sette `{"browserOnly":true}` i miljøvariabel:

    FYLLUT_FRONTEND_LOGCONFIG={"enabled":true,"logLevel":"trace","browserOnly":true}
    BYGGER_FRONTEND_LOGCONFIG={"enabled":true,"logLevel":"debug","browserOnly":true}

### 🧪 Kjøre Fyllut lokalt med integrasjon mot eksterne tjenester

Kjør `pnpm get-tokens fyllut` for å hente access tokens til tjenestene Fyllut kaller i dev:

| Miljøvariabel                          | Brukes til                                                   |
| -------------------------------------- | ------------------------------------------------------------ |
| `INNSENDING_API_M2M_ACCESS_TOKEN`      | Digital innsending uten innlogging og sammenslåing av pdf-er |
| `INNSENDING_API_OBO_ACCESS_TOKEN`      | Digital innsending med innlogging                            |
| `FAMILIE_PDF_M2M_ACCESS_TOKEN`         | Generering av søknads-pdf                                    |
| `SKJEMABYGGING_PROXY_M2M_ACCESS_TOKEN` | Generering av førsteside                                     |

Skriptet legger tokens i `.env`-fila til fyllut-backend. Tokens varer i omtrent én time. Start backend på nytt etter at
du har hentet nye tokens. Med `MOCKS_ENABLED=true` bruker backend mock-serveren i stedet, og ignorerer disse tokens.

Du kan kjøre en lokal instans av `innsending-api`, men pdf-generering trenger fortsatt token. Se
[innsending-api](https://github.com/navikt/innsending-api) for instrukser om hvordan innsending-api kjøres opp lokalt.
Legg til url til den lokale instansen av innsending-api i miljøvariabelen `SEND_INN_HOST` i fyllut sin .env-fil slik:

    SEND_INN_HOST=http://127.0.0.1:9064

### 🧩 Kjøre Bygger lokalt med integrasjon mot forms-api

[Forms API](https://github.com/navikt/forms-api) er vårt API som tilbyr vedlikehold av skjemadefinisjoner og
oversettelser.

Ved kjøring av Byggeren lokalt er det best å bruke `pnpm get-tokens` for å hente access token ved hjelp av
[azure-token-generator](https://azure-token-generator.intern.dev.nav.no/api/obo?aud=dev-gcp:fyllut-sendinn:forms-api)
(krever trygdeetaten-bruker). Dette skriptet putter et token med begrenset gyldighetsperiode (ca. 1 time) i .env-filen
til byggeren.

    FORMS_API_ACCESS_TOKEN=<access-token> // Access token settes ved kjøring av pnpm get-tokens

Alternativt kan man kjøre [Forms API](https://github.com/navikt/forms-api) lokalt.
Sett miljøvariabelen `FORMS_API_URL` i byggeren sin `.env`-fil til riktig port på localhost. F.eks:

    FORMS_API_URL=http://localhost:8082

### 🧪 Teste publisering av skjema på lokal maskin

Byggeren er konfigurert med default-verdier lokalt som sørger for at eventuelle publiseringer blir gjort mot en
test-branch i repo'et [skjemaufylling-formio](https://github.com/navikt/skjemautfylling-formio). Hvilken branch som
benyttes defineres av `PUBLISH_REPO_BASE`, og default-verdi kan overstyres i `packages/bygger-backend/.env`,
men ikke test mot `master` siden det starter en deploy til produksjon :nerd_face:

For å autentisere deg er det anbefalt å bruke en personlig access token. Det vil gjøre det enklere å spore endringene i
skjemautfylling-formio, siden committene vil ha eieren av tokenet som author. I prod og dev autentiserer byggeren seg
med en app installation token, som genereres av
en [GitHub app](https://github.com/apps/nav-team-fyllut-sendinn-workflows). For å teste publisering lokalt med app
installation token finner du de nødvendige miljøvariablene i secreten `github-app-installation` i Google Cloud Console.

I `packages/bygger-backend/.env` kan man legge inn følgende miljøvariabler:

| Miljøvariabel                        | Beskrivelse                                                                                                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GITHUB_ACCESS_TOKEN                  | GitHub personal access token (se framgangsmåte i neste avsnitt). Anbefalt måte å autentisere seg lokalt.                                                           |
| GITHUB*CLIENT*...<br/>GITHUB*APP*... | Alternativ autentisering med GitHub app installation token i stedet for personal access token. Se `github-app-installation` i Google Cloud Console Secret Manager. |
| GIT_SHA                              | Gyldig monorepo commit id (skjemabygging-formio), f.eks. `git rev-parse origin/main`                                                                               |
| PUBLISH_REPO_BASE                    | Denne blir satt til test-publishing hvis ikke satt for lokalt utviklingsmiljø                                                                                      |

#### Hvordan opprette et personal access token på GitHub

Se [GitHub docs](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token).

Velg `repo` under `scopes`, og _authorize_ dette token for organisasjon `navikt` etter opprettelsen (_Configure SSO_).

### 🚩 Feature toggles

Vi forsøker å unngå bruk av feature toggles, men det er mulighet for i både fyllut og bygger å legge inn feature toggles
ved hjelp av en miljøvariabel (`ENABLED_FEATURES`). Den må inneholde en kommaseparert liste med navn på features,
eventuelt etterfulgt av likhetstegn og `true` (default) eller `false`.

Dette gjør det mulig å enable features i et enkelt miljø ved å sette denne miljøvariabelen i miljøets nais-config.
Lokalt kan man overstyre default feature toggles ved å legge inn miljøvariabelen i en `.env`-fil under `fyllut-backend`
eller `bygger-backend`.

    // Eksempel på hvordan miljøvariabelen kan se ut
    ENABLED_FEATURES="translations,digitalInnsending,autoComplete=true,diff=false"

Eksempelet over ville ført til et featureToggles-objekt som ser slik ut:

    {
      enableTranslations: true,
      enableDigitalInnsending: true,
      enableAutoComplete: true,
      enableDiff: false
    }

## 🧪 Cypress-tester

### Kjøre mot bygd kode

På GitHub går cypress-testene mot fyllut og bygger kjørende med bygd kode. Lokalt kjører man da først `pnpm build`,
og så `pnpm preview:bygger` eller `pnpm preview:fyllut` (starter app fra dist-mappen). For 'fyllut må man i tillegg
kjøre opp Mocks Server med `pnpm mocks:fyllut`. Deretter starter man cypress-testene med `pnpm cypress:bygger`
eller `pnpm cypress:fyllut`.

### Kjøre mot utviklingsmiljø

Standardoppsettet lokalt er å bruke startskriptene som velger ledige porter automatisk og skriver runtime config for
Cypress:

    pnpm start:bygger:mocks
    pnpm cypress:bygger

    pnpm start:fyllut:mocks
    pnpm cypress:fyllut

For agenter eller annen automatisering som ikke skal opprette eller slette `.runtime/cypress.mocks.json`, bruk:

    pnpm start:bygger:mocks -- --no-runtime-config
    pnpm start:fyllut:mocks -- --no-runtime-config

`pnpm preview:*` og manuell oppstart av `pnpm mocks:fyllut` er ikke lenger anbefalt for Cypress-kjøring.

Ved kjøring mot lokalt utviklingsmiljø får man ikke testet eventuell logikk som skjer ved lasting av index.html siden
det ikke er den faktiske backenden som håndterer det under lokal utvikling, så hvis noen av testene har sjekker på
koden som kjøres da vil de feile ved kjøring på denne måten, med mindre de kaller `cy.skipIfNoIncludeDistTests()` i
starten av testen (da skippes de).

## 🏢 Fagsystemsonen

Vi kommuniserer med fagsystemsonen (fss) for å generere førsteside, og det skjer ved kall
via [skjemabygging-proxy](https://github.com/navikt/skjemabygging-proxy) som kjører i fss.

For å få til dette lokalt trenger du å kjøre naisdevice. Fyllut-backend bruker tokenet fra `pnpm get-tokens fyllut`
(se [Kjøre Fyllut lokalt](#-kjøre-fyllut-lokalt-med-integrasjon-mot-eksterne-tjenester)).

Bygger-backend kaller ikke skjemabygging-proxy selv. Den videresender `/fyllut`-kall til Fyllut-instansen i
`FYLLUT_BASE_URL` (som standard skjemadelingslenke i dev), og den instansen lager førstesiden. Lokal Bygger trenger
derfor ikke eget token eller client secret for å lage førsteside. Setter du `FYLLUT_BASE_URL` til en lokal Fyllut,
bruker den tokenet fra `pnpm get-tokens fyllut`.

## 👤 Brukeradministrasjon

### 🛠️ Bygger

I byggeren logger vi inn med [Azure AD](https://doc.nais.io/security/auth/azure-ad/sidecar/). Lokalt må man
kjøre `pnpm get-tokens` for å hente et token (trygdeetaten-bruker) som skriptet legger inn i `.env`-filen til
byggeren. Dette tokenet brukes for å autentisere mot Forms API som kjører i dev-gcp.

I Azure AD er det opprettet grupper for tilgangsstyring til ulike funksjoner i applikasjonen. Gruppene har prefiks
"Skjemabygging", og kan søkes fram på Microsofts
[Access Panel Groups](https://account.activedirectory.windowsazure.com/r#/groups).
_Eierene_ av gruppene kan legge til nye medlemmer.

En oversikt over gruppenes id'er vil dessuten ligge i nais-config for bygger såfremt de faktisk er i bruk (se
`ad_groups`):

- [prod.yaml](https://github.com/navikt/skjemabygging-formio/blob/main/.nais/bygger/prod.yaml)
- [preprod.yaml](https://github.com/navikt/skjemabygging-formio/blob/main/.nais/bygger/preprod.yaml)

### 📝 Fyllut

Fyllut støtter uinnlogget utfylling av skjemaer, men har også mulighet for innlogging med
[ID-porten](https://doc.nais.io/security/auth/idporten/sidecar/) for å kunne benytte digital innsending.

## 🐳 Docker

Dersom man trenger å teste produksjonsbygg av applikasjonene lokalt kan man bygge docker image lokalt, men først må man
bygge applikasjonen og generere deploy-artifaktene som Dockerfilene bruker.

    pnpm install && pnpm build && pnpm deploy:docker

Docker-image bygges og startes lokalt på følgende måte:

    # image: bygger
    docker build --tag bygger -f ./docker/Dockerfile.bygger --build-arg git_sha=local ./packages
    <TODO docker run command>

    # image: fyllut-base
    docker build --tag fyllut-base -f ./docker/Dockerfile.fyllut-base --build-arg git_sha=local ./packages
    docker run \
       -e FORMS_SOURCE=formsapi-staging \
       -e FORMS_API_URL=https://forms-api.intern.dev.nav.no \
       -e NAIS_CLUSTER_NAME=dev-gcp \
       -p 8080:8080 fyllut-base

## 📢 Pusher.com

Pusher brukes til å varsle innloggede brukere i byggeren når det har blitt deployet en ny versjon av FyllUt,
f.eks. når en skjemadefinisjon har blitt publisert.

Kontoen på [pusher.com](https://pusher.com/) er opprettet med skjemadigitalisering@nav.no (gruppe), og passordet for å
logge på ligger i Google Secret Manager (secret `team-pwd` -> `pusher_password`).

Inne på kontoen kan man finne verdiene til de ulike pusher-miljøvariablene. Hvis man ønsker å teste pusher lokalt
kan man enten opprette sin egen Pusher-applikasjon, eller man kan bruke verdiene for `skjemabyggeren-dev`-kanalen.

# ❓ Henvendelser

Spørsmål knyttet til koden eller prosjektet kan stilles som issues her på GitHub.

## 👥 For Nav-ansatte

Interne henvendelser kan sendes via Slack i kanalen #team-fyllut-sendinn

## 🤖 Kode generert av GitHub Copilot

Dette repoet bruker GitHub Copilot til å generere kode.
