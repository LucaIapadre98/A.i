# A.I — Frontend assistente conversazionale

> **Nota:** questa sezione descrive l'applicazione React principale contenuta in `vite-project/`.

## Legenda

| Elemento | Significato |
| --- | --- |
| `src/App.jsx` | Punto di composizione principale dell'applicazione |
| `src/main.jsx` | Bootstrap React, root del DOM e foglio CSS globale |
| `src/pages/main.jsx` | Interfaccia completa della chat e logica delle conversazioni |
| `src/pages/header.jsx` | Componente demo dell'header, non collegato nell'app attiva |
| `src/pages/footer.jsx` | Componente demo del footer, non collegato nell'app attiva |
| `src/assets/css/index.css` | Stili globali, layout responsive e animazioni |
| `VITE_CHAT_API_URL` | URL dell'endpoint backend per inviare i messaggi |
| `POST /api/chat` | Contratto predefinito usato dal frontend per la chat |
| `Nuova chat` | Crea una nuova conversazione in memoria |
| `Riprova` | Reinvia l'ultimo messaggio dopo un errore |

## Panoramica

Questo progetto è un'interfaccia frontend per un assistente AI personale. L'app permette di creare e cambiare conversazioni, inviare messaggi, ricevere risposte da un API esterna e gestire stati di caricamento ed errore.

Non è necessario un router: `App` renderizza direttamente il componente `Main`.

## Funzionalità frontend

- Interfaccia di chat moderna in italiano.
- Creazione di nuove conversazioni.
- Cronologia delle conversazioni mantenuta nello stato React.
- Selezione della conversazione attiva.
- Titolo della chat generato dal primo messaggio.
- Messaggi dell'utente e dell'assistente con autori e avatar distinti.
- Tre suggerimenti iniziali:
  - Scrivi un testo.
  - Impara qualcosa.
  - Trova idee.
- Invio con `Invio`.
- A capo con `Maiusc + Invio`.
- Indicatore animato mentre è in attesa la risposta del server.
- Messaggio di errore con pulsante per ripetere la richiesta.
- Scorrimento automatico verso il messaggio più recente.
- Barra laterale responsiva con sfondo oscurante su schermi piccoli.
- Adattamento mobile del contenuto, delle schede, della barra superiore e del compositore.
- Supporto per il movimento ridotto tramite `prefers-reduced-motion`.
- Stati visivi per hover, focus, pulsanti disabilitati e menu attivo.

## Architettura dei componenti

```text
src/
├── main.jsx                 # Avvia React 19 e importa gli stili
├── App.jsx                  # Espone Main come componente radice
├── assets/
│   └── css/
│       └── index.css        # Stile completo dell'interfaccia
└── pages/
    ├── main.jsx             # Stato, API chat, sidebar e area messaggi
    ├── header.jsx           # Componente demo non attivo
    └── footer.jsx           # Componente demo non attivo
```

### `App.jsx`

Costituisce il punto di ingresso applicativo e restituisce il componente `Main`.

### `main.jsx`

Usa `createRoot` per montare l'applicazione nell'elemento `#root`, circondandola con `StrictMode`. Importa inoltre il foglio CSS globale.

### `main.jsx` nella cartella `pages`

Contiene l'interfaccia completa e gestisce:

- Lista delle conversazioni.
- Identificatore della conversazione attiva.
- Testo del compositore.
- Stato della richiesta in corso.
- Errori associati alla singola conversazione.
- Apertura e chiusura della sidebar mobile.
- Invio dei messaggi e gestione della risposta.
- Risposte suggerite iniziali.

## Comunicazione con il backend

L'URL viene letto dalla variabile d'ambiente `VITE_CHAT_API_URL`. Se non configurato, viene usato:

```text
http://localhost:8080/api/chat
```

Richiesta:

```json
POST /api/chat
Content-Type: application/json

{
  "messages": [
    {
      "role": "user",
      "content": "Testo del messaggio"
    }
  ]
}
```

Risposta attesa:

```json
{
  "reply": "Risposta dell'assistente"
}
```

Il frontend invia l'intera lista dei messaggi della conversazione attiva. Viene considerata valida soltanto una risposta HTTP positiva con un campo `reply` non vuoto.

## Configurazione

Creare un file `.env` nella cartella `vite-project/`:

```env
VITE_CHAT_API_URL=http://localhost:8080/api/chat
```

Ricostruire o riavviare il server Vite dopo aver modificato le variabili d'ambiente.

## Installazione e avvio

Da `vite-project/`:

```bash
npm install
npm run dev
```

In alternativa, dal terminale nella radice del progetto:

```bash
cd vite-project
npm install
npm run dev
```

## Comandi disponibili

| Comando | Descrizione |
| --- | --- |
| `npm run dev` | Avvia il server di sviluppo Vite con HMR |
| `npm run build` | Genera la build di produzione |
| `npm run preview` | Avvia un'anteprima locale della build |
| `npm run lint` | Controlla il codice con ESLint |

## Tecnologie

- React 19
- React DOM 19
- Vite 7
- JavaScript ES Modules
- CSS puro
- SVG inline
- Fetch API
- ESLint 9

## Esempi frontend nella radice del repository

La radice contiene anche due pagine HTML autonome:

- `index.html`: esercizio To-Do List in HTML, CSS e JavaScript vanilla.
- `ai.html`: altra versione della pagina To-Do List con esempi e commenti didattici sui metodi degli array JavaScript.

Queste pagine non fanno parte del bundle Vite di `vite-project/`.

## Struttura responsive

La sidebar è fissa a sinistra sui desktop e diventa un pannello mobile sopra il contenuto. Il breakpoint principale usa una larghezza di 760 px; sotto i 420 px vengono ulteriormente ridotti spaziatura e dimensioni dei testi.
