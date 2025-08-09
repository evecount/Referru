# **App Name**: TextBook Ace

## Core Features:

- PDF Upload: Users can upload a PDF of their textbook directly into the app.
- Text Highlighting: Users can highlight or select specific sections of text within the uploaded PDF.
- Flashcard and Quiz Generation: After a user listens to a section of text read aloud, the app generates flashcards from that section using AI as a tool. It will decide whether it has sufficient information from a block of text to create a flashcard. Flashcards consist of a question and an answer, which are related to the text. The app also allows users to ask questions about the section.
- Flashcard Review: Users can review and study the generated flashcards within the app. Provides options for spaced repetition.
- Flashcard Export: Allows the flashcards to be easily exported into standard formats
- Client Side Only: Uses local storage, and is entirely client-side
- PDF Loading (Local File): Allow me to upload a PDF file directly from my computer into the browser (using standard HTML file input). The PDF will be processed locally.
- PDF Loading (Google Drive Link/URL): Provide an input field where I can paste a public Google Drive link to a PDF, or any direct URL to a PDF. The app will fetch and process this PDF directly in the browser.
- Client-Side Text Extraction (Verbatim): Utilize a client-side JavaScript library (e.g., `pdf.js`) to extract text content verbatim from the loaded PDF. The extracted text should be displayed in a readable format within the app, preserving sectioning as much as possible.
- Browser-Native Text-to-Speech (TTS) Playback: Leverage the browser's built-in Web Speech API (SpeechSynthesis) for Text-to-Speech playback of the extracted text. Provide simple play/pause controls.

## Style Guidelines:

- Primary color: Deep indigo (#4B0082), representing knowledge and focus.
- Background color: Light lavender (#E6E6FA), provides a soft, non-distracting backdrop.
- Accent color: Golden yellow (#FFD700), to highlight important terms and navigation elements, suggesting achievement.
- Font pairing: 'Space Grotesk' (sans-serif) for headers and 'Inter' (sans-serif) for body text.
- Simple, clear icons for navigation. Use book and study related metaphors.
- Clean, single-column layout to avoid distractions. Use ample white space.
- Subtle transitions for flashcard flips and section reveals to enhance the user experience.