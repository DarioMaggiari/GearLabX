const requestedLanguage = new URLSearchParams(location.search).get('lang');
const browserUsesItalian = /^it(?:-|$)/i.test(navigator.language || '');

if (requestedLanguage === 'en' || (requestedLanguage !== 'it' && !browserUsesItalian)) {
  location.replace(`en.html${location.hash}`);
}
