# Maestra Live SDK

A Node.js live SDK for connecting to Maestra's real-time transcription and translation services.

## Installation

```bash
npm install @maestra-ai/live-sdk
```

## Requirements

- **Node.js** `^20.19.0 || ^22.12.0 || >=23`
- **FFmpeg**: bundled via `ffmpeg-static`; set `MAESTRA_FFMPEG_PATH` to use your own binary (required for SRT)
- **SoX** (macOS/Windows, e.g. `brew install sox`) or **alsa-utils** (Linux) for `MicrophoneProcessor`

## 📦 What's Included

**In the npm package:**
- Core SDK library (`lib/` folder)
- Generated API docs (`docs/`)
- README, changelog and license files

**In the [GitHub repository](https://github.com/maestra-suite/maestra-live-sdk) only:**
- **Web Demo** (`demo/`) - Browser interface for all audio sources
- **CLI Examples** (`examples/`) - Command-line client and vMix integration

## Quick Start: Transcribing from the Microphone

This example shows how to connect to the Maestra server and transcribe audio from your computer's microphone.

```javascript
const { MaestraClient, MicrophoneProcessor } = require('@maestra-ai/live-sdk');

// Configuration
const clientConfig = {
  apiKey: 'YOUR_API_KEY', // Replace with your actual API key
  host: 'maestra-live.maestra.ai',
  port: 443,
  secure: true,
  sourceLanguage: 'en',       // Optional: Source language ('en', 'fr', 'es', 'auto', etc.)
  targetLanguage: 'fr',       // Optional: Target language for translation (automatically enables translation)
  saveToDashboard: true,      // Optional: Save transcription to dashboard
  voiceId: 'FrenchFemale8'    // Optional: turns on voiceover with this voice (needs targetLanguage)
};

// 1. Create a Maestra Client
const maestraClient = new MaestraClient(clientConfig);

// 2. Set up event listeners
maestraClient.on('ready', () => {
  console.log('✅ Client is ready. Starting microphone transcription...');
  try {
    const processor = new MicrophoneProcessor();
    maestraClient.transcribe(processor);
  } catch (error) {
    console.error('❌ Failed to start transcription:', error);
  }
});

maestraClient.on('interim-transcription', (segments) => {
  if (segments && Array.isArray(segments) && segments.length > 0) {
    const text = segments.map(s => s.text).join(' ');
    process.stdout.write(`\r👂 INTERIM: ${text}`);
  }
});

maestraClient.on('finalized-transcription', (segment) => {
  process.stdout.clearLine(0);
  process.stdout.cursorTo(0);
  console.log(`✅ FINAL: ${segment.text} [${segment.start}s -> ${segment.end}s]`);
});

maestraClient.on('interim-translation', (segments) => {
  if (segments && Array.isArray(segments) && segments.length > 0) {
    const text = segments.map(s => s.text).join(' ');
    process.stdout.write(`\r🌐 TRANSLATION: ${text}`);
  }
});

maestraClient.on('finalized-translation', (segment) => {
  if (segment && segment.text) {
    process.stdout.clearLine(0);
    process.stdout.cursorTo(0);
    console.log(`✅ TRANSLATED: ${segment.text} [${segment.start}s -> ${segment.end}s]`);
  }
});

maestraClient.on('error', (error) => {
  console.error('\n❌ An error occurred:', error.message);
});

maestraClient.on('disconnect', () => {
  console.log('\n🔌 Client disconnected.');
});

// 3. Connect to the server
maestraClient.connect();

// To stop transcription, use Ctrl+C or call maestraClient.stop()
// Example: Stop after 30 seconds
// setTimeout(() => {
//   console.log('Stopping transcription...');
//   maestraClient.stop();
//   process.exit(0);
// }, 30000);
```

## Stream Examples

### File Transcription

Process local audio or video files:

```javascript
const { MaestraClient, FileProcessor } = require('@maestra-ai/live-sdk');

const clientConfig = {
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'en',
  targetLanguage: 'fr',
  saveToDashboard: true
};

const maestraClient = new MaestraClient(clientConfig);

maestraClient.on('ready', () => {
  console.log('✅ Starting file transcription...');
  const processor = new FileProcessor('./path/to/audio.wav');
  maestraClient.transcribe(processor);
});

// ... same event listeners as above
maestraClient.connect();
```

### HLS Stream Transcription

Transcribe HTTP Live Streaming (HLS) sources:

```javascript
const { MaestraClient, HlsProcessor } = require('@maestra-ai/live-sdk');

const clientConfig = {
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'auto',  // Auto-detect language
  targetLanguage: 'en'     // Translation automatically enabled when targetLanguage is specified
};

const maestraClient = new MaestraClient(clientConfig);

maestraClient.on('ready', () => {
  console.log('✅ Starting HLS stream transcription...');
  const processor = new HlsProcessor('https://example.com/stream.m3u8');
  maestraClient.transcribe(processor);
});

// ... event listeners
maestraClient.connect();
```

### RTSP Stream Transcription

Transcribe Real-Time Streaming Protocol (RTSP) sources:

```javascript
const { MaestraClient, RtspProcessor } = require('@maestra-ai/live-sdk');

const clientConfig = {
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'es',
  targetLanguage: 'en',
  saveToDashboard: true
};

const maestraClient = new MaestraClient(clientConfig);

maestraClient.on('ready', () => {
  console.log('✅ Starting RTSP stream transcription...');
  const processor = new RtspProcessor('rtsp://example.com:554/stream');
  maestraClient.transcribe(processor);
});

// ... event listeners
maestraClient.connect();
```

### RTMP/RTMPS Stream Transcription

Transcribe Real-Time Messaging Protocol streams:

```javascript
const { MaestraClient, RtmpsProcessor } = require('@maestra-ai/live-sdk');

const clientConfig = {
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'auto',
  targetLanguage: 'fr'
};

const maestraClient = new MaestraClient(clientConfig);

maestraClient.on('ready', () => {
  console.log('✅ Starting RTMP stream transcription...');
  const processor = new RtmpsProcessor('rtmp://example.com:1935/live/stream');
  maestraClient.transcribe(processor);
});

// ... event listeners
maestraClient.connect();
```

### SRT Stream Transcription

Transcribe Secure Reliable Transport (SRT) streams:

> The FFmpeg bundled with the SDK (`ffmpeg-static`) is built without SRT support. Install an FFmpeg with libsrt (e.g. `brew install ffmpeg`) and point the SDK at it before starting:
>
> ```bash
> MAESTRA_FFMPEG_PATH=$(which ffmpeg) node your-app.js
> ```

```javascript
const { MaestraClient, SrtProcessor } = require('@maestra-ai/live-sdk');

const clientConfig = {
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'ja',
  targetLanguage: 'en',
  saveToDashboard: true
};

const maestraClient = new MaestraClient(clientConfig);

maestraClient.on('ready', () => {
  console.log('✅ Starting SRT stream transcription...');
  const processor = new SrtProcessor('srt://example.com:9999?mode=caller');
  maestraClient.transcribe(processor);
});

// ... event listeners
maestraClient.connect();
```

### vMix Integration

Integrate real-time captions with vMix for live video production:

```javascript
const { MaestraClient, MicrophoneProcessor, VmixProcessor } = require('@maestra-ai/live-sdk');

// Configuration
const clientConfig = {
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'en',        // Source language for transcription
  targetLanguage: 'fr'         // Optional: Target language for translation
};

const vmixAddress = 'http://127.0.0.1:8088'; // vMix Web Controller URL

// 1. Initialize MaestraClient
const maestraClient = new MaestraClient(clientConfig);

// 2. Initialize Audio Processor (microphone or other source)
const audioProcessor = new MicrophoneProcessor();

// 3. Initialize VmixProcessor
const vmixProcessor = new VmixProcessor({
  vmixAddress: vmixAddress,
  useInterim: true,           // Set to true for faster, "flickering" captions
  useTranslation: false       // Set to true to send translations instead of transcriptions
});

// Initialize vMix connection
maestraClient.on('ready', async () => {
  console.log('✅ MaestraClient is connected and ready.');
  
  try {
    // Initialize the connection to vMix and auto-discover the input
    console.log('Initializing vMix connection...');
    await vmixProcessor.initialize();
    
    // Attach the VmixProcessor to the client
    vmixProcessor.attach(maestraClient);
    console.log('VmixProcessor attached. Starting transcription...');
    
    // Start transcribing
    maestraClient.transcribe(audioProcessor);
  } catch (error) {
    console.error(`❌ Failed to initialize vMix Processor: ${error.message}`);
  }
});

// Event handlers
maestraClient.on('transcription-started', () => {
  console.log('Transcription has started. Listening for audio...');
});

maestraClient.on('finalized-transcription', (segment) => {
  console.log('Finalized:', segment.text);
});

maestraClient.on('interim-transcription', (segments) => {
  if (segments && segments.length > 0) {
    console.log('Interim:', segments.map(s => s.text).join(' '));
  }
});

maestraClient.on('finalized-translation', (segment) => {
  console.log('Translated:', segment.text);
});

maestraClient.on('interim-translation', (segments) => {
  if (segments && segments.length > 0) {
    console.log('Translating:', segments.map(s => s.text).join(' '));
  }
});

// Error handling
vmixProcessor.on('error', (error) => {
  console.error('VmixProcessor Error:', error.message);
  maestraClient.stop();
});

maestraClient.on('error', (error) => {
  console.error('MaestraClient Error:', error);
  vmixProcessor.detach();
});

maestraClient.on('disconnect', () => {
  console.log('MaestraClient disconnected.');
  vmixProcessor.detach();
});

// Connect to the server
maestraClient.connect();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down...');
  maestraClient.stop();
  vmixProcessor.detach();
  process.exit(0);
});
```

**vMix Configuration:**
- Ensure vMix Web Controller is enabled in vMix settings
- The vMix URL typically uses port 8088 (e.g., `http://127.0.0.1:8088`)
- VmixProcessor will auto-discover the appropriate text input in vMix
- Use `useInterim: true` for faster caption updates with some flickering
- Use `useInterim: false` for more stable captions with slight delay




## 🎵 Voiceover Audio Playback

Pass a `voiceId` together with a `targetLanguage` to turn on TTS (Text-to-Speech) voiceover: the server speaks each translated sentence with that voice. Without a `voiceId`, the voiceover settings saved in your Maestra Live account apply. Pick a voice for your target language (see [Voice ID Configuration](#voice-id-configuration)).

Voiceover must be included in your plan. If it is not, the session continues with captions and translation only.

Each voiceover clip arrives as `finalized-segment-audio-url`. In a browser, the SDK also plays it automatically. In Node.js, the SDK does not play audio; it emits `voiceover-url` with the audio URL so you can handle playback yourself.

## 🎭 Automatic Voice Cloning

With `autoVoiceCloning: true`, the server clones the speaker's voice after a few seconds of speech and uses it for voiceover. Cloning needs a `voiceId`, which is used until the clone is ready, and a plan that includes voice cloning; otherwise the `voiceId` voice is used throughout.

### Voice Cloning Setup

```javascript
const maestraClient = new MaestraClient({
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'en',
  targetLanguage: 'es',
  autoVoiceCloning: true,      // Enable automatic voice cloning
  voiceId: 'SpanishFemale2'    // Turns on voiceover; used until the clone is ready
});

// Voice cloning works automatically - no additional setup required
maestraClient.on('ready', () => {
  console.log('✅ Client ready with voice cloning enabled');
});
```

### Basic Setup

```javascript
const maestraClient = new MaestraClient({
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'en',
  targetLanguage: 'es',        // Enable translation
  voiceId: 'SpanishFemale2'    // Turns on voiceover with this voice
});

// Listen for voiceover events (optional)
maestraClient.on('voiceover-play', (data) => {
  console.log('🎵 Playing voiceover:', data.audioUrl);
});

maestraClient.on('voiceover-ended', (data) => {
  console.log('⏹️ Voiceover ended');
});

maestraClient.on('voiceover-autoplay-blocked', (data) => {
  console.log('🚫 Autoplay blocked - user interaction required');
  // You can show a button to the user to enable audio
});
```

### Voice ID Configuration

The `voiceId` decides which TTS voice speaks the translation. Use a voice for your `targetLanguage`; you can get the available voice IDs from the Maestra API (below):

```javascript
// Example voice IDs for different languages:
const voiceIds = {
  'en': 'EnglishFemale1',     // English female voice
  'es': 'SpanishMale2',       // Spanish male voice  
  'fr': 'FrenchFemale8',      // French female voice
  'de': 'GermanMale1',        // German male voice
  'it': 'ItalianFemale3'      // Italian female voice
};

const maestraClient = new MaestraClient({
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'en',
  targetLanguage: 'fr',
  voiceId: voiceIds['fr']     // Use French voice for French translation
});
```

**Getting Available Voice IDs:**

You can retrieve available voices using the Maestra API:

```javascript
// Fetch available voices (example)
fetch('https://companion.maestrasuite.com/api/listVoices?groupByLanguage=true', {
  method: 'GET',
  headers: {
    "apiKey": "YOUR_API_KEY"
  }
}).then(response => response.json())
  .then(voices => {
    console.log('Available voices:', voices);
    // Use the voiceId from the response
  });
```

- Send your API key in the `apiKey` header (or as `Authorization: Bearer <key>`).
- With `groupByLanguage=true`, the response is grouped by lowercase language name (`"italian"`, `"spanish"`, ...). Each voice looks like `{ "voiceId": "Isabella", "name": "Isabella", "sex": "female", "pro": false }`.
- Voices marked `"pro": true` need a plan with pro voices; on other plans a standard voice for the language is used instead.
- The endpoint allows 2 requests per minute, so fetch the list once and cache it.

### Voiceover Events

| Event | Description | Data |
|-------|-------------|------|
| `voiceover-play` | Audio started playing | `{ audioUrl }` |
| `voiceover-ended` | Audio finished playing | `{ audioUrl }` |
| `voiceover-error` | Audio playback error | `{ error, audioUrl }` |
| `voiceover-autoplay-blocked` | Browser blocked autoplay | `{ audioUrl }` |
| `voiceover-url` | Audio URL received (Node.js) | `{ audioUrl }` |

### Browser Autoplay Handling

Modern browsers may block autoplay. Handle this gracefully:

```javascript
maestraClient.on('voiceover-autoplay-blocked', (data) => {
  // Show user a button to enable audio
  const button = document.createElement('button');
  button.textContent = 'Enable Audio';
  button.onclick = () => {
    // User interaction will allow subsequent audio to play
    console.log('Audio enabled by user interaction');
  };
  document.body.appendChild(button);
});
```

## Language Configuration

The SDK supports both transcription and real-time translation with flexible language configuration:

### Source Language Options

```javascript
const client = new MaestraClient({
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'en',     // Specific language code
  // sourceLanguage: 'auto', // Auto-detect language
});
```

Languages you pass always win over your saved Maestra Live settings, which only fill in what you leave out. With neither `sourceLanguage` nor `targetLanguage`, your saved source language is used; with only `targetLanguage`, the source language is auto-detected. Without `targetLanguage` the session is transcription only, even if translation is turned on in your saved settings.

**Language Codes:** `en` (English), `es` (Spanish), `fr` (French), `de` (German), `it` (Italian), `pt` (Portuguese), `ru` (Russian), `ja` (Japanese), `ko` (Korean), `zh` (Chinese), `ar` (Arabic), `hi` (Hindi), `tr` (Turkish), `nl` (Dutch), `pl` (Polish), `af` (Afrikaans), `sq` (Albanian), `am` (Amharic), `hy` (Armenian), `az` (Azerbaijani), `eu` (Basque), `be` (Belarusian), `bn` (Bengali), `bs` (Bosnian), `bg` (Bulgarian), `ca` (Catalan), `hr` (Croatian), `cs` (Czech), `da` (Danish), `et` (Estonian), `fi` (Finnish), `gl` (Galician), `ka` (Georgian), `el` (Greek), `gu` (Gujarati), `he` (Hebrew), `hu` (Hungarian), `is` (Icelandic), `id` (Indonesian), `jv` (Javanese), `kn` (Kannada), `kk` (Kazakh), `km` (Khmer), `lo` (Lao), `la` (Latin), `lv` (Latvian), `lt` (Lithuanian), `mk` (Macedonian), `ms` (Malay), `ml` (Malayalam), `mt` (Maltese), `mr` (Marathi), `mn` (Mongolian), `ne` (Nepali), `no` (Norwegian), `fa` (Persian), `pa` (Punjabi), `ro` (Romanian), `sa` (Sanskrit), `sr` (Serbian), `si` (Sinhala), `sk` (Slovak), `sl` (Slovenian), `so` (Somali), `sw` (Swahili), `sv` (Swedish), `tl` (Tagalog), `ta` (Tamil), `te` (Telugu), `th` (Thai), `uk` (Ukrainian), `ur` (Urdu), `vi` (Vietnamese), `cy` (Welsh), `yo` (Yoruba)




### Translation Configuration

```javascript
const client = new MaestraClient({
  apiKey: 'YOUR_API_KEY',
  sourceLanguage: 'en',         // What language is being spoken
  targetLanguage: 'fr',         // Translate to French (automatically enables translation)
  saveToDashboard: true        // Save session to dashboard
});

// ⚠️ IMPORTANT: When targetLanguage is specified, handle BOTH transcription AND translation events
// Listen for translation events with proper null checks
client.on('interim-translation', (segments) => {
  if (segments && Array.isArray(segments) && segments.length > 0) {
    const text = segments.map(s => s.text).join(' ');
    console.log(`🌐 Translating: ${text}`);
  }
});

client.on('finalized-translation', (segment) => {
  if (segment && segment.text) {
    console.log(`✅ Translated: ${segment.text} [${segment.start}s -> ${segment.end}s]`);
  }
});
```

### Best Practices

#### Always Use Null Checks for Event Handlers

To prevent `Cannot read properties of undefined (reading 'map')` errors, always validate data before processing:

```javascript
// ✅ GOOD - With null checks
client.on('interim-transcription', (segments) => {
  if (segments && Array.isArray(segments) && segments.length > 0) {
    const text = segments.map(s => s.text).join(' ');
    console.log(text);
  }
});

// ❌ BAD - No null checks (can crash)
client.on('interim-transcription', (segments) => {
  const text = segments.map(s => s.text).join(' '); // Error if segments is undefined!
  console.log(text);
});
```

#### Complete Event Handler Setup for Translation

When using `targetLanguage`, set up all four event handlers:

```javascript
const client = new MaestraClient({
  targetLanguage: 'fr'  // Translation automatically enabled when targetLanguage is specified
});

// Handle transcription events
client.on('interim-transcription', (segments) => { /* ... */ });
client.on('finalized-transcription', (segment) => { /* ... */ });

// Handle translation events (required when targetLanguage is specified)
client.on('interim-translation', (segments) => { /* ... */ });
client.on('finalized-translation', (segment) => { /* ... */ });
```

### Backward Compatibility

The SDK maintains backward compatibility with legacy parameters:

```javascript
// ✅ New way (recommended)
const client = new MaestraClient({
  sourceLanguage: 'en',
  targetLanguage: 'fr',
  voiceId: 'FrenchFemale8'  // New voiceId parameter
});

// ✅ Legacy way (still works)
const legacyClient = new MaestraClient({
  language: 'en',           // Will be treated as sourceLanguage
  targetLanguage: 'fr'
});
```

**⚠️ Breaking Change Notice:**
- `voiceOverEnabled: true` has been replaced with `voiceId: 'VoiceIdString'`
- Providing a `voiceId` automatically enables voiceover functionality
- The old `voiceOverEnabled` parameter is no longer supported and is ignored

## API Overview

### `MaestraClient`

The main client for interacting with the Maestra API.

**Constructor Options:**

*   `apiKey` (string): Maestra API key (required)
*   `host` (string): Server hostname (default: 'maestra-live.maestra.ai')
*   `port` (number): Server port (default: 443)
*   `secure` (boolean): Use WSS connection (default: true)
*   `sourceLanguage` (string): Source language code or 'auto' for detection
*   `targetLanguage` (string): Target language for translation (automatically enables translation when specified)
*   `saveToDashboard` (boolean): Save transcription to dashboard after session
*   `voiceId` (string): Turns on TTS voiceover with this voice. Needs `targetLanguage`; without a `voiceId` your saved voiceover settings apply
*   `autoVoiceCloning` (boolean): Clone the speaker's voice for voiceover, together with `voiceId` (default: false)
*   `useVad` (boolean): Use voice activity detection (default: true)
*   `connectionTimeout` (number): Milliseconds to wait for the server to become ready (default: 10000)
*   `roomId` (string): Host a Maestra Live room, e.g. the `roomId` returned by `POST /api/createLiveEvent`. Audience members on the room's join link see the captions; the room's own languages apply
*   `eventMode` (string): For event rooms, `'rehearsal'` or `'event'` (requires `roomId`). The server treats an event room as a rehearsal unless `'event'` is sent
*   `confirmEventStart` (boolean): Required with `eventMode: 'event'`. Starting the event begins its paid 24-hour window per purchased day, which can't be undone (default: false)

**Events:**

*   `ready`: Fired when the client is connected and ready to transcribe.
*   `interim-transcription`: Provides in-progress transcription results.
*   `finalized-transcription`: Provides finalized transcription segments.
*   `interim-translation`: Provides in-progress translation results.
*   `finalized-translation`: Provides finalized translation segments.
*   `language-detected`: Fired when source language is auto-detected.
*   `transcription-started`: Fired when an audio processor starts streaming.
*   `transcription-stopped`: Fired when transcription is stopped.
*   `source-ended`: Fired when the audio source (e.g. a file) finishes.
*   `finalized-segment-audio-url`: Provides the TTS audio URL for a finalized segment (when `voiceId` is set).
*   `voiceover-play`, `voiceover-ended`, `voiceover-error`, `voiceover-autoplay-blocked`, `voiceover-url`: See [Voiceover Events](#voiceover-events).
*   `event-access`: Fired before `ready` when an event room is granted, with `{ eventMode, endsAt, event }`.
*   `error`: Fired when an error occurs. A server refusal keeps the server's reason in `error.message` (e.g. `Connection failed: Channel access denied`) and carries `error.code`, e.g. `event_confirmation_required`, `event_host_required` or `event_session_ended`; a refusal about the plan also carries `error.feature`, e.g. `REALTIME_TRANSLATION`.
*   `disconnect`: Fired when the client disconnects from the server.

### Feeding an event room

Create the event with `POST /api/createLiveEvent`, then host its room with the same API key:

```javascript
const client = new MaestraClient({
  apiKey: 'YOUR_API_KEY',
  roomId: 'ROOM_ID_FROM_CREATE_LIVE_EVENT',
  eventMode: 'rehearsal' // use 'event' with confirmEventStart: true on the day
});

client.on('event-access', ({ eventMode, endsAt }) => console.log(`${eventMode} until ${new Date(endsAt)}`));
client.on('error', (error) => console.error(error.code, error.message));
client.on('ready', () => client.transcribe(new RtmpsProcessor('rtmp://example.com/live/stream')));
client.connect();
```

### Audio Processors

This SDK includes several processors for handling different audio sources:

*   `MicrophoneProcessor`: For real-time audio from a microphone.
*   `FileProcessor`: For transcribing local audio/video files.
*   `HlsProcessor`: For HLS (HTTP Live Streaming) sources.
*   `RtmpsProcessor`: For RTMP/RTMPS (Real-Time Messaging Protocol) sources.
*   `RtspProcessor`: For RTSP (Real-Time Streaming Protocol) sources.
*   `SrtProcessor`: For SRT (Secure Reliable Transport) sources.
*   `VmixProcessor`: For sending live captions to vMix.

## CLI Examples

A command-line client is available in the `examples/` folder of the [GitHub repository](https://github.com/maestra-suite/maestra-live-sdk) (not included in the npm package). Run it from the repository root:

```bash
git clone https://github.com/maestra-suite/maestra-live-sdk.git
cd maestra-live-sdk
npm install

# Microphone transcription
node examples/run_maestra_client.js --apikey YOUR_API_KEY

# File transcription
node examples/run_maestra_client.js --apikey YOUR_API_KEY --file path/to/audio.wav

# Stream transcription
node examples/run_maestra_client.js --apikey YOUR_API_KEY --hls_url http://example.com/stream.m3u8

# With a specific source language
node examples/run_maestra_client.js --apikey YOUR_API_KEY --sourceLanguage en

# Translate English to French (translation is enabled by --targetLanguage)
node examples/run_maestra_client.js --apikey YOUR_API_KEY --sourceLanguage en --targetLanguage fr

# Auto-detect the source language and translate to Spanish, saving to the dashboard
node examples/run_maestra_client.js --apikey YOUR_API_KEY --sourceLanguage auto --targetLanguage es --saveToDashboard
```

See [examples/README.md](examples/README.md) for all options.
