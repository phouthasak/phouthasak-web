import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AddressRequest from './components/AddressRequest';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
// Minimal path-based routing: /address-request is a standalone page,
// everything else renders the home page.
const path = window.location.pathname.replace(/\/+$/, '');
const Page = path === '/address-request' ? AddressRequest : App;

root.render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
