// On GitHub Pages the demo lives in a sub-folder with no server-side routing,
// so the app's BrowserRouter becomes a HashRouter (URLs like outbound-demo/#/discover).
export * from 'react-router';
export { HashRouter as BrowserRouter } from 'react-router';
