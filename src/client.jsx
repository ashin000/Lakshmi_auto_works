import { hydrateRoot } from 'react-dom/client';
import { App } from './site.jsx';

const root = document.getElementById('app');
hydrateRoot(root, <App page={root.dataset.page}/>);
